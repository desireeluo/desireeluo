import { z } from "zod";
import { normalizarCitacao, type Citacao } from "../schema/comum";
import { EspiritualFileSchema } from "../schema/espiritual";
import { SourceFileSchema } from "../schema/fonte";
import { AmbitoSchema, AMBITOS } from "../schema/mp/base";
import { BaralhoMPSchema } from "../schema/mp/baralho";
import { CartaMPSchema } from "../schema/mp/carta";
import { ModeloFraseSchema, OracaoSchema, PraticaSchema } from "../schema/mp/devocional";
import { AmbitoInfoSchema, MetodoSchema, ParSchema, RegraTriadeSchema } from "../schema/mp/regras";
import { chavePar, type ArquivosBrutos, type BaseMP, type LexicoPerguntas, type Problema, type RelatorioValidacao } from "./tipos";

const LexicoSchema = z
  .object({
    versao: z.literal(1),
    tipos: z.array(z.object({ tipo: z.string(), padroes: z.array(z.string().min(2)).min(1) })),
    pessoas: z.array(z.object({ referencia: z.string(), padroes: z.array(z.string().min(2)).min(1) })),
    periodos: z.array(z.object({ periodo: z.string(), padroes: z.array(z.string().min(2)).min(1) })),
    sensiveis: z.array(z.object({ assunto: z.string(), padroes: z.array(z.string().min(2)).min(1) })),
    crise: z.array(z.string().min(2)).min(1),
  })
  .strict();

/**
 * Valida a base do Baralho de Maria Padilha (Node e navegador).
 *
 * Layout (relativo a kb/):
 *   sources/<P>.json · mp/baralho.json · mp/cartas/mp-NN.json · mp/ambitos.json · mp/lexico-perguntas.json
 *   mp/metodos/<id>.json · mp/pares/mp-NN.json (pares cujo menor número é NN) · mp/regras/triades.json
 *   mp/oracoes/*.json · mp/praticas/*.json · mp/frases/*.json · espiritual/*.json
 *
 * strict: completude também vira erro (36 cartas, 30 âmbitos em cada carta…).
 */
export function validarBase(arquivos: ArquivosBrutos, opcoes: { strict?: boolean } = {}): RelatorioValidacao {
  const strict = opcoes.strict ?? false;
  const problemas: Problema[] = [];
  const erro = (arquivo: string, mensagem: string) => problemas.push({ nivel: "erro", arquivo, mensagem });
  const completude = (arquivo: string, mensagem: string) => problemas.push({ nivel: strict ? "erro" : "aviso", arquivo, mensagem });

  const base: BaseMP = {
    fontes: new Map(), baralho: null, cartas: new Map(), ambitos: new Map(), metodos: new Map(), pares: new Map(),
    triades: [], oracoes: [], praticas: [], frases: [], espiritual: [], lexico: null,
  };

  function parse<S extends z.ZodType>(schema: S, arquivo: string, dado: unknown): z.infer<S> | null {
    const r = schema.safeParse(dado);
    if (!r.success) {
      for (const issue of r.error.issues.slice(0, 15)) erro(arquivo, `${issue.path.join(".") || "(raiz)"}: ${issue.message}`);
      if (r.error.issues.length > 15) erro(arquivo, `… e mais ${r.error.issues.length - 15} problemas`);
      return null;
    }
    return r.data;
  }
  function lista<S extends z.ZodType>(schema: S, arquivo: string, dado: unknown): z.infer<S>[] {
    if (!Array.isArray(dado)) {
      erro(arquivo, "deve ser uma lista");
      return [];
    }
    return dado.map((item, i) => parse(schema, `${arquivo}[${i}]`, item)).filter((x): x is z.infer<S> => x !== null);
  }

  const caminhos = Object.keys(arquivos).sort();
  const de = (prefixo: string) => caminhos.filter((c) => c.startsWith(prefixo));

  // Repositório público: conteúdo do manual (obra protegida) nunca pode estar em kb/.
  for (const c of caminhos) {
    if (c.startsWith("sources/")) continue;
    if (JSON.stringify(arquivos[c]).includes('"natureza":"manual"')) {
      erro(c, 'conteúdo com natureza "manual" no repositório — o manual só pode existir na camada privada importada');
    }
  }

  // Fontes
  for (const c of de("sources/")) {
    const prefixo = c.replace(/^sources\//, "").replace(/\.json$/, "");
    for (const f of parse(SourceFileSchema, c, arquivos[c]) ?? []) {
      if (!f.id.startsWith(`${prefixo}-`)) erro(c, `fonte ${f.id} no arquivo do prefixo ${prefixo}`);
      if (base.fontes.has(f.id)) erro(c, `fonte duplicada: ${f.id}`);
      if (f.tipo === "site" && !f.url) erro(c, `fonte ${f.id} é site mas não tem url`);
      if (f.url && !f.acessado_em) completude(c, `fonte ${f.id} sem acessado_em`);
      base.fontes.set(f.id, f);
    }
  }

  // Baralho
  if (arquivos["mp/baralho.json"] !== undefined) base.baralho = parse(BaralhoMPSchema, "mp/baralho.json", arquivos["mp/baralho.json"]);
  else erro("mp/baralho.json", "arquivo obrigatório ausente");
  const nomes = new Map(base.baralho?.cartas.map((c) => [c.id, c.nome]) ?? []);

  // Cartas
  for (const c of de("mp/cartas/")) {
    const carta = parse(CartaMPSchema, c, arquivos[c]);
    if (!carta) continue;
    if (c !== `mp/cartas/${carta.id}.json`) erro(c, `arquivo deve se chamar ${carta.id}.json`);
    if (nomes.get(carta.id) !== carta.nome) erro(c, `nome "${carta.nome}" difere da lista oficial ("${nomes.get(carta.id)}")`);
    for (const a of AMBITOS) if (carta.ambitos[a].length === 0) completude(c, `âmbito "${a}" vazio`);
    for (const p of ["1", "2", "3", "4", "5", "6", "7", "8", "9"]) if ((carta.posicoes[p] ?? []).length === 0) completude(c, `posição ${p} vazia`);
    base.cartas.set(carta.id, carta);
  }
  if (base.cartas.size !== 36) completude("mp/cartas/", `${base.cartas.size} de 36 fichas`);

  // Âmbitos e léxico
  if (arquivos["mp/ambitos.json"] !== undefined) {
    for (const a of lista(AmbitoInfoSchema, "mp/ambitos.json", arquivos["mp/ambitos.json"])) {
      if (base.ambitos.has(a.id)) erro("mp/ambitos.json", `âmbito duplicado: ${a.id}`);
      base.ambitos.set(a.id, a);
    }
    for (const a of AmbitoSchema.options) if (!base.ambitos.has(a)) completude("mp/ambitos.json", `âmbito ausente: ${a}`);
  } else completude("mp/ambitos.json", "arquivo ausente");
  if (arquivos["mp/lexico-perguntas.json"] !== undefined) {
    base.lexico = parse(LexicoSchema, "mp/lexico-perguntas.json", arquivos["mp/lexico-perguntas.json"]) as LexicoPerguntas | null;
  } else completude("mp/lexico-perguntas.json", "arquivo ausente");

  // Métodos
  for (const c of de("mp/metodos/")) {
    const m = parse(MetodoSchema, c, arquivos[c]);
    if (!m) continue;
    if (c !== `mp/metodos/${m.id}.json`) erro(c, `arquivo deve se chamar ${m.id}.json`);
    const pos = new Set(m.posicoes.map((p) => p.posicao));
    if (pos.size !== 9) erro(c, "posições devem ser 1..9 sem repetição");
    if ((m.estatuto === "documentado" || m.estatuto === "adaptacao") && m.fontes.length === 0) erro(c, `método "${m.estatuto}" exige fontes`);
    base.metodos.set(m.id, m);
  }

  // Pares
  for (const c of de("mp/pares/")) {
    const dono = c.replace(/^mp\/pares\//, "").replace(/\.json$/, "");
    for (const p of lista(ParSchema, c, arquivos[c])) {
      if (p.cartas[0] !== dono) erro(c, `par ${p.cartas.join("+")} está no arquivo de ${dono}`);
      const k = chavePar(p.cartas[0], p.cartas[1]);
      if (base.pares.has(k)) erro(c, `par duplicado: ${k}`);
      base.pares.set(k, p);
    }
  }

  // Regras, devocional, frases, espiritual
  if (arquivos["mp/regras/triades.json"] !== undefined) base.triades = lista(RegraTriadeSchema, "mp/regras/triades.json", arquivos["mp/regras/triades.json"]);
  for (const c of de("mp/oracoes/")) base.oracoes.push(...lista(OracaoSchema, c, arquivos[c]));
  for (const c of de("mp/praticas/")) base.praticas.push(...lista(PraticaSchema, c, arquivos[c]));
  for (const c of de("mp/frases/")) base.frases.push(...lista(ModeloFraseSchema, c, arquivos[c]));
  for (const c of de("espiritual/")) base.espiritual.push(...(parse(EspiritualFileSchema, c, arquivos[c]) ?? []));
  idsUnicos(base.oracoes, "mp/oracoes/", erro);
  idsUnicos(base.praticas, "mp/praticas/", erro);
  idsUnicos(base.frases, "mp/frases/", erro);
  idsUnicos(base.espiritual, "espiritual/", erro);
  for (const p of base.praticas) {
    if (p.oracao_opcional && !base.oracoes.some((o) => o.id === p.oracao_opcional)) erro("mp/praticas/", `${p.id}: oração inexistente ${p.oracao_opcional}`);
  }

  // Referências de fonte em todo o conteúdo
  for (const c of caminhos) {
    if (c.startsWith("sources/")) continue;
    for (const cit of coletarCitacoes(arquivos[c])) {
      const id = normalizarCitacao(cit).fonte;
      if (!base.fontes.has(id)) erro(c, `fonte citada não cadastrada: ${id}`);
    }
  }
  // Texto integral de oração/entrada espiritual apoiado em fonte protegida
  for (const o of base.oracoes) {
    if (o.natureza === "tradicional" && o.fontes.some((f) => base.fontes.get(normalizarCitacao(f).fonte)?.licenca === "protegido")) {
      completude("mp/oracoes/", `${o.id}: oração tradicional transcrita de fonte protegida — confirmar que o texto é tradicional/anônimo`);
    }
  }
  for (const e of base.espiritual) {
    if (e.texto_integral?.fontes.some((f) => base.fontes.get(normalizarCitacao(f).fonte)?.licenca === "protegido")) {
      erro("espiritual/", `${e.id}: texto integral apoiado em fonte protegida (use 'referencias')`);
    }
  }

  return { ok: !problemas.some((p) => p.nivel === "erro"), problemas, base };
}

function idsUnicos(itens: { id: string }[], arquivo: string, erro: (a: string, m: string) => void) {
  const vistos = new Set<string>();
  for (const i of itens) {
    if (vistos.has(i.id)) erro(arquivo, `id duplicado: ${i.id}`);
    vistos.add(i.id);
  }
}

/** Todas as citações (valores de chaves `fontes`) de um objeto. */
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
