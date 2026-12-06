import type { Citacao, Tema } from "../schema/comum";
import { normalizarCitacao } from "../schema/comum";
import type { RegraLeitura, Tiragem } from "../schema/tiragem";
import type { BaseDeConhecimento } from "../kb/tipos";
import { idsCanonicos, resolverCarta } from "./baralhos";
import { AVISO_CRISE, AVISO_GERAL, classificarPergunta } from "./classify";
import {
  campoLenormand,
  nomeDaCarta,
  palavrasChave,
  rotuloComChaves,
  significadoDaCarta,
  type Contexto,
} from "./conteudo";
import {
  cantos,
  centro,
  colunas,
  diagonaisDe,
  diagonaisPrincipais,
  distancia,
  espelhos,
  grupo,
  linhas,
  montarLayout,
  paresAdjacentes,
  saltosDeCavalo,
  vizinhas,
  type Celula,
  type Layout,
} from "./layout";
import { embaralhar, novaSemente, rngComSemente } from "./rng";
import { VERSAO_MOTOR, type CartaNaLeitura, type Frase, type Leitura, type PedidoLeitura, type Ref, type Secao } from "./tipos";

/**
 * Ponto de entrada do motor. Puro e determinístico dado (pedido, base): roda no navegador e no Node.
 * Lança Error com mensagem em português para entradas inválidas (a UI mostra a mensagem).
 */
export function interpretar(pedido: PedidoLeitura, base: BaseDeConhecimento): Leitura {
  const baralho = base.baralhos.get(pedido.baralho);
  if (!baralho) throw new Error(`baralho desconhecido: ${pedido.baralho}`);
  const avisos: string[] = [];
  const tiragem = resolverTiragem(pedido, base, avisos);

  // Tema
  const lexico = base.lexico;
  const classif = pedido.pergunta && lexico ? classificarPergunta(pedido.pergunta, lexico) : null;
  const tema: Tema = pedido.tema ?? classif?.tema ?? "geral";
  const temaOrigem = pedido.tema ? "manual" : classif && classif.tema !== "geral" ? "pergunta" : "padrao";
  const alertaCrise = classif?.alertaCrise ?? false;

  // Cartas: físico (informadas) ou digital (sorteio)
  let modo: Leitura["modo"];
  let semente: string | undefined;
  let cartas: { id: string; invertida: boolean }[];
  const invertidasPermitidas = baralho.invertidas?.usar === true;
  if (pedido.usarInvertidas && !invertidasPermitidas) {
    avisos.push(`O baralho ${baralho.nome} não tem uso de cartas invertidas documentado na base; a leitura usa todas na posição normal.`);
  }
  if (pedido.cartas && pedido.cartas.length) {
    modo = "fisico";
    cartas = pedido.cartas.map((entrada, i) => {
      const valor = typeof entrada === "object" ? entrada.carta : entrada;
      const inv = typeof entrada === "object" ? entrada.invertida === true : false;
      const r = resolverCarta(valor, pedido.baralho, base, pedido.camada);
      if (!r.id) {
        const sugestao = r.candidatos.length ? ` Possíveis: ${r.candidatos.map((c) => nomeDaCartaSimples(base, c)).join(", ")}.` : "";
        throw new Error(`Posição ${i + 1}: não reconheci a carta "${valor}".${sugestao}`);
      }
      return { id: r.id, invertida: inv && invertidasPermitidas };
    });
  } else {
    modo = "digital";
    semente = pedido.semente ?? novaSemente();
    const rng = rngComSemente(semente);
    const sorteadas = embaralhar(idsCanonicos(pedido.baralho), rng).slice(0, tiragem.total_cartas);
    cartas = sorteadas.map((id) => ({
      id,
      invertida: pedido.usarInvertidas === true && invertidasPermitidas && rng.inteiro(2) === 1,
    }));
  }

  const layout = montarLayout(tiragem, cartas);
  const ctx: Contexto = { base, baralho: pedido.baralho, camada: pedido.camada, tema, lacunas: new Set() };

  // Significador
  let significador: string | undefined;
  if (pedido.significador !== undefined) {
    const r = resolverCarta(pedido.significador, pedido.baralho, base, pedido.camada);
    if (!r.id) throw new Error(`Significador não reconhecido: "${pedido.significador}".`);
    significador = r.id;
  }

  const secoes: Secao[] = [];
  secoes.push(secaoContexto(ctx, tiragem, tema, temaOrigem, classif?.evidencias ?? {}, pedido));
  secoes.push(secaoCartas(ctx, layout));
  const comb = secaoCombinacoes(ctx, layout);
  if (comb.frases.length) secoes.push(comb);
  const estr = secaoEstrutura(ctx, layout, significador);
  if (estr.frases.length) secoes.push(estr);
  const mesa = secaoMesaReal(ctx, layout, significador);
  if (mesa.frases.length) secoes.push(mesa);

  if (pedido.baralho === "maria-padilha" && !(pedido.camada?.baralho === "maria-padilha" && pedido.camada.significados.length)) {
    avisos.push(
      'Baralho de Maria Padilha: cadastre os significados do seu livreto em "Meus significados". ' +
        "Sem eles, a leitura mostra apenas o que é público e citado — o resto aparece como lacuna.",
    );
  }
  avisos.push(AVISO_GERAL);
  if (alertaCrise) avisos.unshift(AVISO_CRISE);

  const lacunas = [...ctx.lacunas];
  if (lacunas.length) {
    secoes.push({
      id: "lacunas",
      titulo: "O que a base ainda não sabe",
      frases: lacunas.map((l) => ({ texto: l, origem: "estrutura" as const, refs: [] })),
    });
  }

  const cartasNaLeitura: CartaNaLeitura[] = layout.celulas.map((c) => ({
    indice: c.indice,
    rotulo: c.posicao.rotulo,
    grupo: c.posicao.grupo,
    linha: c.posicao.linha,
    coluna: c.posicao.coluna,
    carta: c.carta,
    nome: nomeDaCarta(ctx, c.carta),
    invertida: c.invertida,
  }));

  return {
    versaoMotor: VERSAO_MOTOR,
    baralho: pedido.baralho,
    tiragem: { id: tiragem.id, nome: tiragem.nome, origem: tiragem.origem },
    modo,
    semente,
    pergunta: pedido.pergunta,
    tema,
    temaOrigem,
    evidenciasTema: classif?.evidencias ?? {},
    alertaCrise,
    significador,
    cartas: cartasNaLeitura,
    secoes,
    avisos,
    lacunas,
  };
}

function nomeDaCartaSimples(base: BaseDeConhecimento, id: string): string {
  return base.cartas.get(id)?.nomes.principal.texto ?? id;
}

function resolverTiragem(pedido: PedidoLeitura, base: BaseDeConhecimento, avisos: string[]): Tiragem {
  let t: Tiragem | undefined;
  if (typeof pedido.tiragem === "string") {
    t = base.tiragens.get(pedido.tiragem) ?? pedido.camada?.tiragens.find((x) => x.id === pedido.tiragem);
    if (!t) throw new Error(`tiragem desconhecida: ${pedido.tiragem}`);
  } else {
    t = pedido.tiragem;
  }
  if (t.origem === "fonte" && !t.baralhos.includes(pedido.baralho)) {
    avisos.push(`A tiragem "${t.nome}" é documentada para ${t.baralhos.join(", ")}; aqui está sendo usada com outro baralho, a critério da cartomante.`);
  }
  return t;
}

// ───────────────────────── regras declaradas ─────────────────────────

function regra(t: Tiragem, nome: RegraLeitura): { fontes: Citacao[]; ref: Ref } | null {
  const r = t.regras.find((x) => x.regra === nome);
  if (!r) return null;
  if (t.origem === "fonte" && !r.fontes) return null; // validador já impede; defesa extra
  const fontes = r.fontes ?? [];
  return { fontes, ref: { tipo: "tiragem", id: t.id, campo: `regra:${nome}`, fontes } };
}

function tecnica(ctx: Contexto, id: string) {
  return ctx.base.tecnicas.find((t) => t.id === id && t.baralhos.includes(ctx.baralho));
}

function parametroNumerico(ctx: Contexto, tecnicaId: string, nome: string): { valor: number; ref: Ref } | null {
  const t = tecnica(ctx, tecnicaId);
  const p = t?.parametros.find((x) => x.nome === nome);
  if (!t || !p || typeof p.valor !== "number") return null;
  return { valor: p.valor, ref: { tipo: "tecnica", id: t.id, campo: `parametro:${nome}`, fontes: p.fontes } };
}

function refTecnica(ctx: Contexto, id: string): Ref[] {
  const t = tecnica(ctx, id);
  return t ? [{ tipo: "tecnica", id: t.id, fontes: t.descricao.flatMap((d) => d.fontes) }] : [];
}

function listaComChaves(ctx: Contexto, celulas: Celula[]): { texto: string; refs: Ref[] } {
  const partes = celulas.map((c) => rotuloComChaves(ctx, c.carta));
  return { texto: partes.map((p) => p.texto).join(" · "), refs: partes.flatMap((p) => p.refs) };
}

// ───────────────────────── seções ─────────────────────────

function secaoContexto(
  ctx: Contexto,
  t: Tiragem,
  tema: Tema,
  temaOrigem: Leitura["temaOrigem"],
  evid: Partial<Record<Tema, string[]>>,
  pedido: PedidoLeitura,
): Secao {
  const frases: Frase[] = [];
  const nomeBaralho = ctx.base.baralhos.get(ctx.baralho)!.nome;
  frases.push({
    texto: `${nomeBaralho} · tiragem "${t.nome}" (${t.total_cartas} carta${t.total_cartas > 1 ? "s" : ""}).`,
    origem: "estrutura",
    refs: t.descricao.length ? [{ tipo: "tiragem", id: t.id, campo: "descricao", fontes: t.descricao.flatMap((d) => d.fontes) }] : [],
  });
  if (pedido.pergunta) frases.push({ texto: `Pergunta: "${pedido.pergunta}"`, origem: "estrutura", refs: [] });
  const motivo =
    temaOrigem === "manual"
      ? "escolhido pela cartomante"
      : temaOrigem === "pergunta"
        ? `identificado na pergunta (${(evid[tema] ?? []).join(", ")})`
        : "geral (nenhum tema específico identificado)";
  frases.push({ texto: `Tema da leitura: ${tema} — ${motivo}.`, origem: "estrutura", refs: [] });
  return { id: "contexto", titulo: "Contexto", frases };
}

function secaoCartas(ctx: Contexto, l: Layout): Secao {
  const frases: Frase[] = [];
  for (const c of l.celulas) {
    const nome = nomeDaCarta(ctx, c.carta);
    const pos = c.posicao.significado[0];
    const cabeca = `${c.indice}. ${c.posicao.rotulo} — ${nome}${c.invertida ? " (invertida)" : ""}`;
    if (pos) {
      frases.push({
        texto: `${cabeca}. Posição: ${pos.texto}`,
        origem: "base",
        refs: [{ tipo: "posicao", id: `${l.tiragem.id}#${c.indice}`, campo: "significado", fontes: pos.fontes }],
      });
    }
    const s = significadoDaCarta(ctx, c.carta, c.invertida);
    if (s) frases.push({ ...s, texto: pos ? `${nome}: ${s.texto}` : `${cabeca}: ${s.texto}` });
    else frases.push({ texto: `${cabeca}: sem significado cadastrado (ver "O que a base ainda não sabe").`, origem: "estrutura", refs: [] });
  }
  return { id: "cartas", titulo: "Cartas e posições", frases };
}

/** Lenormand: leitura em pares (combinação atestada > núcleo+modificador por regra documentada). */
function secaoCombinacoes(ctx: Contexto, l: Layout): Secao {
  const frases: Frase[] = [];
  if (ctx.baralho !== "lenormand") return { id: "combinacoes", titulo: "Combinações", frases };
  const r = regra(l.tiragem, "pares-adjacentes") ?? regra(l.tiragem, "frase-linear");
  if (!r) return { id: "combinacoes", titulo: "Combinações", frases };
  // Mesa Real tem pares demais; a leitura de pares fica para linhas curtas.
  if (l.celulas.length > 9) return { id: "combinacoes", titulo: "Combinações", frases };

  for (const [a, b] of paresAdjacentes(l)) {
    const nomeA = nomeDaCarta(ctx, a.carta), nomeB = nomeDaCarta(ctx, b.carta);
    const atestada = ctx.base.combinacoes.find(
      (x) =>
        x.baralho === ctx.baralho &&
        ((x.cartas[0] === a.carta && x.cartas[1] === b.carta) ||
          (!x.ordem_importa && x.cartas[0] === b.carta && x.cartas[1] === a.carta)),
    );
    if (atestada) {
      const porTema = ctx.tema !== "geral" ? atestada.temas[ctx.tema as Exclude<Tema, "geral">]?.[0] : undefined;
      const t = porTema ?? atestada.significado[0]!;
      frases.push({
        texto: `${nomeA} + ${nomeB}: ${t.texto}`,
        origem: "base",
        refs: [{ tipo: "combinacao", id: `${atestada.cartas[0]}+${atestada.cartas[1]}`, fontes: t.fontes }, r.ref],
      });
      continue;
    }
    const nucleo = campoLenormand(ctx, a.carta, "como_nucleo");
    const mod = campoLenormand(ctx, b.carta, "como_modificador");
    const regraPares = tecnica(ctx, "pares");
    if (nucleo && mod && regraPares) {
      frases.push({
        texto: `${nomeA} + ${nomeB} — núcleo: ${nucleo.texto}; qualidade: ${mod.texto}.`,
        origem: "regra",
        refs: [nucleo.ref, mod.ref, ...refTecnica(ctx, "pares"), r.ref],
      });
    } else {
      const falta = [!nucleo && `núcleo de ${nomeA}`, !mod && `modificador de ${nomeB}`, !regraPares && "técnica 'pares'"]
        .filter(Boolean)
        .join(", ");
      ctx.lacunas.add(`Par ${nomeA} + ${nomeB}: sem combinação atestada e sem ${falta} com fonte`);
    }
  }
  return { id: "combinacoes", titulo: "Combinações (pares)", frases };
}

function secaoEstrutura(ctx: Contexto, l: Layout, significador?: string): Secao {
  const frases: Frase[] = [];
  const add = (nome: RegraLeitura, montar: (ref: Ref) => Frase[]) => {
    const r = regra(l.tiragem, nome);
    if (r) frases.push(...montar(r.ref));
  };
  const ehMesaReal = l.celulas.length > 9;

  add("centro", (ref) => {
    const c = centro(l);
    if (!c) return [];
    const { texto, refs } = rotuloComChaves(ctx, c.carta);
    return [{ texto: `Carta central (foco da questão): ${texto}.`, origem: "estrutura", refs: [ref, ...refs] }];
  });
  add("espelho", (ref) =>
    espelhos(l).map(([a, b]) => {
      const x = rotuloComChaves(ctx, a.carta), y = rotuloComChaves(ctx, b.carta);
      return { texto: `Espelho (posições ${a.indice} ↔ ${b.indice}): ${x.texto} ↔ ${y.texto}.`, origem: "estrutura", refs: [ref, ...x.refs, ...y.refs] };
    }),
  );
  if (!ehMesaReal) {
    add("linhas", (ref) =>
      linhas(l).map((cs, i) => {
        const { texto, refs } = listaComChaves(ctx, cs);
        return { texto: `Linha ${i + 1}: ${texto}.`, origem: "estrutura", refs: [ref, ...refs] };
      }),
    );
    add("colunas", (ref) =>
      colunas(l).map((cs, i) => {
        const { texto, refs } = listaComChaves(ctx, cs);
        return { texto: `Coluna ${i + 1}: ${texto}.`, origem: "estrutura", refs: [ref, ...refs] };
      }),
    );
    if (!significador) {
      add("diagonais", (ref) =>
        diagonaisPrincipais(l).map((cs, i) => {
          const { texto, refs } = listaComChaves(ctx, cs);
          return { texto: `Diagonal ${i + 1}: ${texto}.`, origem: "estrutura", refs: [ref, ...refs] };
        }),
      );
    }
  }
  add("cantos", (ref) => {
    const cs = cantos(l);
    if (!cs.length) return [];
    const { texto, refs } = listaComChaves(ctx, cs);
    return [{ texto: `Cantos (moldura da situação): ${texto}.`, origem: "estrutura", refs: [ref, ...refs] }];
  });
  return { id: "estrutura", titulo: "Estrutura da tiragem", frases };
}

function secaoMesaReal(ctx: Contexto, l: Layout, significador?: string): Secao {
  const frases: Frase[] = [];
  const t = l.tiragem;
  const sig = significador ? l.porCarta.get(significador) : undefined;
  const precisaSig = (["perto-longe", "cavalo", "diagonais"] as RegraLeitura[]).some((r) => regra(t, r)) && l.celulas.length > 9;
  if (precisaSig && !significador) ctx.lacunas.add("Mesa Real: escolha um significador para ler perto/longe, cavalo e diagonais");
  if (significador && !sig) ctx.lacunas.add(`O significador (${nomeDaCarta(ctx, significador)}) não saiu nesta tiragem`);

  if (sig) {
    frases.push({
      texto: `Significador: ${nomeDaCarta(ctx, sig.carta)} na posição ${sig.indice}.`,
      origem: "estrutura",
      refs: [],
    });
  }

  // Casas: a posição n é a casa da carta n.
  const rCasas = regra(t, "casas");
  if (rCasas) {
    const ids = idsCanonicos(ctx.baralho);
    for (const c of l.celulas) {
      const casaId = ids[c.indice - 1];
      if (!casaId) continue;
      const nomeCasa = nomeDaCarta(ctx, casaId);
      const tema = campoLenormand(ctx, casaId, "como_casa");
      const quem = rotuloComChaves(ctx, c.carta);
      const refs = [rCasas.ref, ...refTecnica(ctx, "casas"), ...quem.refs, ...(tema ? [tema.ref] : [])];
      const sufixo = tema ? ` — assunto da casa: ${tema.texto}` : "";
      if (!tema) ctx.lacunas.add(`Casa ${c.indice} (${nomeCasa}): assunto da casa sem fonte`);
      frases.push({ texto: `Casa ${c.indice} (${nomeCasa}): ${quem.texto}${sufixo}.`, origem: tema ? "base" : "estrutura", refs });
    }
  }

  if (sig) {
    const rPerto = regra(t, "perto-longe");
    if (rPerto) {
      const raio = parametroNumerico(ctx, "perto-longe", "raio_perto");
      if (!raio) ctx.lacunas.add("Perto/longe: a técnica não tem 'raio_perto' com fonte na base");
      else {
        const perto = l.celulas.filter((c) => c !== sig && (distancia(c, sig) ?? Infinity) <= raio.valor);
        const longe = l.celulas.filter((c) => c !== sig && (distancia(c, sig) ?? -1) > raio.valor);
        const p = listaComChaves(ctx, perto);
        frases.push({ texto: `Perto do significador (até ${raio.valor} casa${raio.valor > 1 ? "s" : ""}): ${p.texto || "nenhuma"}.`, origem: "estrutura", refs: [rPerto.ref, raio.ref, ...p.refs] });
        frases.push({ texto: `Longe do significador: ${longe.length} cartas.`, origem: "estrutura", refs: [rPerto.ref, raio.ref] });
      }
    }
    const rCavalo = regra(t, "cavalo");
    if (rCavalo) {
      const cs = saltosDeCavalo(l, sig);
      const { texto, refs } = listaComChaves(ctx, cs);
      frases.push({ texto: `Salto do cavalo a partir do significador: ${texto || "nenhuma"}.`, origem: "estrutura", refs: [rCavalo.ref, ...refTecnica(ctx, "cavalo"), ...refs] });
    }
    const rDiag = regra(t, "diagonais");
    if (rDiag && l.celulas.length > 9) {
      for (const d of diagonaisDe(l, sig)) {
        const { texto, refs } = listaComChaves(ctx, d.celulas);
        frases.push({ texto: `${d.nome[0]!.toUpperCase()}${d.nome.slice(1)} do significador: ${texto}.`, origem: "estrutura", refs: [rDiag.ref, ...refs] });
      }
    }
  }

  const rDestino = regra(t, "cartas-destino");
  if (rDestino) {
    const cs = grupo(l, "destino");
    if (cs.length) {
      const { texto, refs } = listaComChaves(ctx, cs);
      frases.push({ texto: `Cartas do destino: ${texto}.`, origem: "estrutura", refs: [rDestino.ref, ...refTecnica(ctx, "cartas-destino"), ...refs] });
    }
  }

  const rTema = regra(t, "carta-tema");
  if (rTema && ctx.tema !== "geral") {
    const cartaTema = (ctx.base.cartasPorBaralho.get(ctx.baralho) ?? []).find((c) =>
      c.lenormand?.carta_tema_de.some((x) => normalizarTema(x.tema) === ctx.tema),
    );
    if (!cartaTema) ctx.lacunas.add(`Carta-tema para "${ctx.tema}" sem fonte na base`);
    else {
      const cel = l.porCarta.get(cartaTema.id);
      if (cel) {
        const fontesTema = cartaTema.lenormand!.carta_tema_de.filter((x) => normalizarTema(x.tema) === ctx.tema).flatMap((x) => x.fontes);
        const viz = vizinhas(l, cel);
        const { texto, refs } = listaComChaves(ctx, viz);
        frases.push({
          texto: `Carta-tema de ${ctx.tema}: ${nomeDaCarta(ctx, cartaTema.id)} (posição ${cel.indice}); ao redor: ${texto || "nenhuma"}.`,
          origem: "base",
          refs: [rTema.ref, { tipo: "carta", id: cartaTema.id, campo: "lenormand.carta_tema_de", fontes: fontesTema }, ...refs],
        });
      }
    }
  }
  return { id: "mesa-real", titulo: "Mesa Real", frases };
}

function normalizarTema(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}

/** Todos os ids de fonte usados numa leitura (para a lista de fontes da UI). */
export function fontesDaLeitura(l: Leitura): string[] {
  const ids = new Set<string>();
  for (const s of l.secoes) for (const f of s.frases) for (const r of f.refs) for (const c of r.fontes) ids.add(normalizarCitacao(c).fonte);
  return [...ids].sort();
}

export { palavrasChave };
