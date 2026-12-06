import type { z } from "zod";
import { BaralhoSchema } from "../schema/baralho";
import { CartaFileSchema, type Carta } from "../schema/carta";
import { CombinacaoSchema, TecnicaSchema } from "../schema/combinacao";
import { normalizarCitacao, type Citacao, type DeckId } from "../schema/comum";
import { EspiritualFileSchema } from "../schema/espiritual";
import { SourceFileSchema } from "../schema/fonte";
import { LexicoTemasSchema } from "../schema/lexico";
import { TiragemSchema } from "../schema/tiragem";
import type { ArquivosBrutos, BaseDeConhecimento, Problema, RelatorioValidacao } from "./tipos";

/**
 * Valida a base inteira a partir dos arquivos brutos (mapa caminho → JSON).
 * Funciona igual no Node (scripts/testes) e no navegador.
 *
 * Layout esperado (caminhos relativos a kb/):
 *   sources/<PREFIXO>.json            Source[]
 *   decks/<deck>/deck.json            Baralho
 *   decks/<deck>/cards.json           Carta[]
 *   decks/<deck>/combinations.json    Combinacao[]
 *   decks/<deck>/techniques.json      Tecnica[]
 *   spreads/<id>.json                 Tiragem
 *   espiritual/<arquivo>.json         EntradaEspiritual[]
 *   lexico/temas.json                 LexicoTemas
 *
 * strict = true: lacunas de completude também viram erro (baralho com menos cartas que o total,
 * fonte sem data de acesso, fonte nunca citada).
 */
export function validarBase(arquivos: ArquivosBrutos, opcoes: { strict?: boolean } = {}): RelatorioValidacao {
  const strict = opcoes.strict ?? false;
  const problemas: Problema[] = [];
  const erro = (arquivo: string, mensagem: string) => problemas.push({ nivel: "erro", arquivo, mensagem });
  const aviso = (arquivo: string, mensagem: string) =>
    problemas.push({ nivel: strict ? "erro" : "aviso", arquivo, mensagem });

  const base: BaseDeConhecimento = {
    fontes: new Map(),
    baralhos: new Map(),
    cartas: new Map(),
    cartasPorBaralho: new Map(),
    combinacoes: [],
    tecnicas: [],
    tiragens: new Map(),
    espiritual: [],
    lexico: null,
  };

  function parse<S extends z.ZodType>(schema: S, arquivo: string, dado: unknown): z.infer<S> | null {
    const r = schema.safeParse(dado);
    if (!r.success) {
      for (const issue of r.error.issues.slice(0, 20)) {
        erro(arquivo, `${issue.path.join(".") || "(raiz)"}: ${issue.message}`);
      }
      if (r.error.issues.length > 20) erro(arquivo, `… e mais ${r.error.issues.length - 20} problemas`);
      return null;
    }
    return r.data;
  }

  const caminhos = Object.keys(arquivos).sort();
  const citacoesPorArquivo = new Map<string, Citacao[]>();

  // 1) Fontes
  for (const caminho of caminhos.filter((c) => c.startsWith("sources/"))) {
    const prefixo = caminho.replace(/^sources\//, "").replace(/\.json$/, "");
    const lista = parse(SourceFileSchema, caminho, arquivos[caminho]);
    if (!lista) continue;
    for (const f of lista) {
      if (!f.id.startsWith(`${prefixo}-`)) erro(caminho, `fonte ${f.id} está no arquivo do prefixo ${prefixo}`);
      if (base.fontes.has(f.id)) erro(caminho, `fonte duplicada: ${f.id}`);
      if (f.tipo === "site" && !f.url) erro(caminho, `fonte ${f.id} é site mas não tem url`);
      if (f.url && !f.acessado_em) aviso(caminho, `fonte ${f.id} tem url mas não tem acessado_em`);
      base.fontes.set(f.id, f);
    }
  }
  // URLs repetidas entre fontes (provável cadastro duplicado por agentes em paralelo)
  const porUrl = new Map<string, string[]>();
  for (const f of base.fontes.values()) {
    if (!f.url) continue;
    const k = f.url.replace(/\/$/, "").toLowerCase();
    porUrl.set(k, [...(porUrl.get(k) ?? []), f.id]);
  }
  for (const [url, ids] of porUrl) if (ids.length > 1) aviso("sources/", `mesma url em ${ids.join(", ")}: ${url}`);

  // 2) Baralhos e cartas
  for (const caminho of caminhos.filter((c) => /^decks\/[^/]+\/deck\.json$/.test(c))) {
    const b = parse(BaralhoSchema, caminho, arquivos[caminho]);
    if (!b) continue;
    const pasta = caminho.split("/")[1];
    if (pasta !== b.id) erro(caminho, `id '${b.id}' diferente da pasta '${pasta}'`);
    base.baralhos.set(b.id, b);
    citacoesPorArquivo.set(caminho, coletarCitacoes(b));
  }
  for (const caminho of caminhos.filter((c) => /^decks\/[^/]+\/cards\.json$/.test(c))) {
    const pasta = caminho.split("/")[1] as DeckId;
    const cartas = parse(CartaFileSchema, caminho, arquivos[caminho]);
    if (!cartas) continue;
    const baralho = base.baralhos.get(pasta);
    if (!baralho) erro(caminho, `cartas sem deck.json correspondente em decks/${pasta}/`);
    const ordens = new Set<number>();
    for (const c of cartas) {
      if (c.baralho !== pasta) erro(caminho, `carta ${c.id} declara baralho '${c.baralho}' na pasta '${pasta}'`);
      if (base.cartas.has(c.id)) erro(caminho, `carta duplicada: ${c.id}`);
      if (ordens.has(c.ordem)) erro(caminho, `ordem repetida: ${c.ordem} (${c.id})`);
      if (baralho && c.ordem > baralho.total_cartas) erro(caminho, `ordem ${c.ordem} > total_cartas ${baralho.total_cartas}`);
      ordens.add(c.ordem);
      base.cartas.set(c.id, c);
    }
    const ordenadas = [...cartas].sort((a, b) => a.ordem - b.ordem);
    base.cartasPorBaralho.set(pasta, ordenadas);
    if (baralho && cartas.length !== baralho.total_cartas) {
      aviso(caminho, `${cartas.length} de ${baralho.total_cartas} cartas cadastradas`);
    }
    citacoesPorArquivo.set(caminho, coletarCitacoes(cartas));
  }

  // 3) Combinações e técnicas
  for (const caminho of caminhos.filter((c) => /^decks\/[^/]+\/combinations\.json$/.test(c))) {
    const lista = arquivos[caminho];
    if (!Array.isArray(lista)) {
      erro(caminho, "deve ser uma lista");
      continue;
    }
    lista.forEach((item, i) => {
      const comb = parse(CombinacaoSchema, `${caminho}[${i}]`, item);
      if (!comb) return;
      for (const id of comb.cartas) {
        const carta = base.cartas.get(id);
        if (!carta) erro(`${caminho}[${i}]`, `carta inexistente: ${id}`);
        else if (carta.baralho !== comb.baralho) erro(`${caminho}[${i}]`, `carta ${id} não é do baralho ${comb.baralho}`);
      }
      base.combinacoes.push(comb);
    });
    citacoesPorArquivo.set(caminho, coletarCitacoes(lista));
  }
  for (const caminho of caminhos.filter((c) => /^decks\/[^/]+\/techniques\.json$/.test(c))) {
    const lista = arquivos[caminho];
    if (!Array.isArray(lista)) {
      erro(caminho, "deve ser uma lista");
      continue;
    }
    lista.forEach((item, i) => {
      const t = parse(TecnicaSchema, `${caminho}[${i}]`, item);
      if (t) base.tecnicas.push(t);
    });
    citacoesPorArquivo.set(caminho, coletarCitacoes(lista));
  }

  // 4) Tiragens
  for (const caminho of caminhos.filter((c) => c.startsWith("spreads/"))) {
    const t = parse(TiragemSchema, caminho, arquivos[caminho]);
    if (!t) continue;
    if (base.tiragens.has(t.id)) erro(caminho, `tiragem duplicada: ${t.id}`);
    const nomeArquivo = caminho.replace(/^spreads\//, "").replace(/\.json$/, "");
    if (nomeArquivo !== t.id) erro(caminho, `id '${t.id}' diferente do nome do arquivo`);
    if (t.origem !== "fonte") erro(caminho, "tiragens da base têm origem 'fonte' (as da usuária ficam na camada pessoal)");
    base.tiragens.set(t.id, t);
    citacoesPorArquivo.set(caminho, coletarCitacoes(t));
  }

  // 5) Espiritual
  for (const caminho of caminhos.filter((c) => c.startsWith("espiritual/"))) {
    const lista = parse(EspiritualFileSchema, caminho, arquivos[caminho]);
    if (!lista) continue;
    for (const e of lista) {
      if (base.espiritual.some((x) => x.id === e.id)) erro(caminho, `entrada duplicada: ${e.id}`);
      for (const id of e.relacionado.cartas) if (!base.cartas.has(id)) erro(caminho, `${e.id}: carta inexistente ${id}`);
      if (e.texto_integral) {
        for (const c of e.texto_integral.fontes) {
          const f = base.fontes.get(normalizarCitacao(c).fonte);
          if (f && f.licenca === "protegido") {
            erro(caminho, `${e.id}: texto integral apoiado em fonte protegida (${f.id}); use 'referencias'`);
          }
        }
      }
      base.espiritual.push(e);
    }
    citacoesPorArquivo.set(caminho, coletarCitacoes(lista));
  }

  // 6) Léxico
  if ("lexico/temas.json" in arquivos) {
    base.lexico = parse(LexicoTemasSchema, "lexico/temas.json", arquivos["lexico/temas.json"]);
  }

  // 7) Referências de fonte
  const citadas = new Set<string>();
  let totalCitacoes = 0;
  for (const [arquivo, citacoes] of citacoesPorArquivo) {
    for (const c of citacoes) {
      totalCitacoes++;
      const { fonte } = normalizarCitacao(c);
      citadas.add(fonte);
      if (!base.fontes.has(fonte)) erro(arquivo, `fonte citada não cadastrada: ${fonte}`);
    }
  }
  for (const id of base.fontes.keys()) {
    if (!citadas.has(id) && citacoesPorArquivo.size > 0) {
      problemas.push({ nivel: "aviso", arquivo: "sources/", mensagem: `fonte nunca citada na base: ${id}` });
    }
  }

  // 8) Citação literal longa de obra protegida
  for (const [arquivo, trechos] of trechosLiterais(arquivos)) {
    for (const t of trechos) {
      const protegida = t.fontes.some((c) => base.fontes.get(normalizarCitacao(c).fonte)?.licenca === "protegido");
      if (protegida && contarPalavras(t.texto) > 40) {
        erro(arquivo, `citação literal de obra protegida com ${contarPalavras(t.texto)} palavras (máx. 40): "${t.texto.slice(0, 60)}…"`);
      }
    }
  }

  const estatisticas = {
    fontes: base.fontes.size,
    cartas: Object.fromEntries([...base.cartasPorBaralho].map(([k, v]) => [k, v.length])),
    tiragens: base.tiragens.size,
    combinacoes: base.combinacoes.length,
    tecnicas: base.tecnicas.length,
    espiritual: base.espiritual.length,
    citacoes: totalCitacoes,
  };

  return { ok: !problemas.some((p) => p.nivel === "erro"), problemas, base, estatisticas };
}

/** Percorre qualquer objeto e devolve todas as citações (valores de chaves `fontes`). */
export function coletarCitacoes(obj: unknown): Citacao[] {
  const out: Citacao[] = [];
  const visitar = (v: unknown) => {
    if (Array.isArray(v)) v.forEach(visitar);
    else if (v && typeof v === "object") {
      for (const [k, x] of Object.entries(v)) {
        if (k === "fontes" && Array.isArray(x)) out.push(...(x as Citacao[]));
        else visitar(x);
      }
    }
  };
  visitar(obj);
  return out;
}

function trechosLiterais(arquivos: ArquivosBrutos): Map<string, { texto: string; fontes: Citacao[] }[]> {
  const out = new Map<string, { texto: string; fontes: Citacao[] }[]>();
  for (const [arquivo, dado] of Object.entries(arquivos)) {
    const lista: { texto: string; fontes: Citacao[] }[] = [];
    const visitar = (v: unknown) => {
      if (Array.isArray(v)) v.forEach(visitar);
      else if (v && typeof v === "object") {
        const o = v as Record<string, unknown>;
        if (o.modo === "citacao" && typeof o.texto === "string" && Array.isArray(o.fontes)) {
          lista.push({ texto: o.texto, fontes: o.fontes as Citacao[] });
        }
        Object.values(o).forEach(visitar);
      }
    };
    visitar(dado);
    if (lista.length) out.set(arquivo, lista);
  }
  return out;
}

function contarPalavras(s: string): number {
  return s.trim().split(/\s+/).filter(Boolean).length;
}

/** Campos de completude esperados por carta → usados no relatório de lacunas. */
export function lacunasDaCarta(c: Carta): string[] {
  const faltando: string[] = [];
  if (c.significado_geral.length === 0) faltando.push("significado_geral");
  if (c.palavras_chave.length === 0) faltando.push("palavras_chave");
  for (const tema of ["amor", "trabalho", "dinheiro", "saude", "espiritual"] as const) {
    if (!c.temas[tema]?.length) faltando.push(`temas.${tema}`);
  }
  if (c.baralho === "lenormand") {
    if (!c.carta_de_jogar) faltando.push("carta_de_jogar");
    if (!c.lenormand?.como_nucleo.length) faltando.push("lenormand.como_nucleo");
    if (!c.lenormand?.como_modificador.length) faltando.push("lenormand.como_modificador");
    if (!c.lenormand?.como_casa.length) faltando.push("lenormand.como_casa");
  }
  if (c.descricao_imagem.length === 0) faltando.push("descricao_imagem");
  return [...new Set([...faltando, ...c.lacunas])];
}
