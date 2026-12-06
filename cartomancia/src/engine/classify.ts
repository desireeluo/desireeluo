import type { Ambito, Sensivel, TipoPergunta } from "../schema/mp/base";
import type { AmbitoInfo } from "../schema/mp/regras";
import type { LexicoPerguntas } from "../kb/tipos";

/** minúsculas, sem acentos, só letras/números/espaços. */
export function normalizar(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Natureza da pergunta (seção 7 do briefing). */
export type NaturezaPergunta = "previsao" | "orientacao" | "sentimentos" | "intencoes" | "decisao";

export interface Classificacao {
  pergunta: string;
  ambito: Ambito;
  ambitoSecundario: Ambito | null;
  tipo: TipoPergunta;
  natureza: NaturezaPergunta;
  /** Pessoa de referência ("parceiro", "ex", "chefe"…), se a pergunta indicar. */
  pessoa: string | null;
  periodo: string | null;
  sensiveis: Sensivel[];
  alertaCrise: boolean;
  /** Termos encontrados — a classificação é auditável e corrigível na tela. */
  evidencias: { ambitos: Partial<Record<Ambito, string[]>>; tipos: Partial<Record<string, string[]>>; pessoa: string[]; periodo: string[] };
  /** true quando nenhum termo de âmbito foi encontrado (caiu em orientação geral). */
  ambitoIncerto: boolean;
}

/**
 * Casa um padrão do léxico com o texto normalizado.
 *  - "palavra"       → token exato
 *  - "radic*"        → token que começa com o radical
 *  - "duas palavras" → expressão por palavras inteiras (a última pode ter "*")
 */
export function casaPadrao(padrao: string, texto: string, tokens: string[]): boolean {
  const radical = padrao.endsWith("*");
  const p = normalizar(radical ? padrao.slice(0, -1) : padrao);
  if (!p) return false;
  if (p.includes(" ")) {
    const re = new RegExp(`(^| )${p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}${radical ? "" : "( |$)"}`);
    return re.test(texto);
  }
  return radical ? tokens.some((t) => t.startsWith(p)) : tokens.includes(p);
}

const achados = (padroes: string[], texto: string, tokens: string[]) => padroes.filter((p) => casaPadrao(p, texto, tokens));

const NATUREZA_POR_TIPO: Record<TipoPergunta, NaturezaPergunta> = {
  traicao: "previsao", sentimento: "sentimentos", desejo: "sentimentos", retorno: "previsao", intencao: "intencoes",
  falsidade: "intencoes", inveja: "intencoes", "interesse-financeiro": "intencoes", "interferencia-espiritual": "previsao",
  termino: "previsao", conquista: "previsao", decisao: "decisao", prosperidade: "previsao", orientacao: "orientacao",
  causa: "orientacao", caminho: "orientacao", tempo: "previsao",
};

/** Âmbitos que, quando o tipo é este, são o âmbito natural se nenhum termo de âmbito aparecer. */
const AMBITO_POR_TIPO: Partial<Record<TipoPergunta, Ambito>> = {
  traicao: "fidelidade", sentimento: "sentimentos", desejo: "desejo", retorno: "reconciliacao", intencao: "intencoes",
  "interferencia-espiritual": "espiritualidade", termino: "separacao", prosperidade: "dinheiro", decisao: "decisoes",
  "interesse-financeiro": "intencoes",
};

/**
 * Entende a pergunta com o léxico local (sem IA, sem rede). Transparente: as evidências voltam no resultado e a
 * cartomante corrige âmbito/tipo na tela antes de revelar a leitura.
 */
export function classificarPergunta(
  pergunta: string,
  lexico: LexicoPerguntas,
  ambitos: Iterable<AmbitoInfo>,
): Classificacao {
  const texto = normalizar(pergunta);
  const tokens = texto.split(" ").filter(Boolean);

  // Âmbitos: pontua por nº de termos; desempate pela ordem do arquivo (mais específico primeiro).
  const evAmb: Partial<Record<Ambito, string[]>> = {};
  const pontos: { id: Ambito; n: number; ordem: number }[] = [];
  let ordem = 0;
  for (const a of ambitos) {
    const t = achados(a.termos, texto, tokens);
    if (t.length) {
      evAmb[a.id] = t;
      pontos.push({ id: a.id, n: t.reduce((s, x) => s + (x.includes(" ") ? 2 : 1), 0), ordem });
    }
    ordem++;
  }
  pontos.sort((x, y) => y.n - x.n || x.ordem - y.ordem);

  // Tipo de pergunta: o primeiro do léxico com mais termos (o léxico lista os tipos mais específicos antes).
  const evTipos: Partial<Record<string, string[]>> = {};
  let tipo: TipoPergunta = "orientacao";
  let melhor = 0;
  for (const { tipo: t, padroes } of lexico.tipos) {
    const a = achados(padroes, texto, tokens);
    if (!a.length) continue;
    evTipos[t] = a;
    const n = a.reduce((s, x) => s + (x.includes(" ") ? 2 : 1), 0);
    if (n > melhor) {
      melhor = n;
      tipo = t as TipoPergunta;
    }
  }

  let ambito: Ambito = pontos[0]?.id ?? AMBITO_POR_TIPO[tipo] ?? "orientacao-geral";
  const ambitoIncerto = pontos.length === 0 && !AMBITO_POR_TIPO[tipo];
  const ambitoSecundario = pontos.find((p) => p.id !== ambito)?.id ?? null;
  // Pergunta de traição dentro de casamento/amor: o âmbito continua sendo o da relação; fidelidade vira secundário.
  if (tipo === "traicao" && pontos.length && ambito !== "fidelidade") {
    return montar(ambito, ambitoSecundario ?? "fidelidade");
  }
  return montar(ambito, ambitoSecundario);

  function montar(amb: Ambito, sec: Ambito | null): Classificacao {
    let pessoa: string | null = null;
    let evPessoa: string[] = [];
    for (const p of lexico.pessoas) {
      const a = achados(p.padroes, texto, tokens);
      if (a.length) {
        pessoa = p.referencia;
        evPessoa = a;
        break;
      }
    }
    let periodo: string | null = null;
    let evPeriodo: string[] = [];
    for (const p of lexico.periodos) {
      const a = achados(p.padroes, texto, tokens);
      if (a.length) {
        periodo = p.periodo;
        evPeriodo = a;
        break;
      }
    }
    const sensiveis = lexico.sensiveis.filter((s) => achados(s.padroes, texto, tokens).length > 0).map((s) => s.assunto as Sensivel);
    if (tipo === "traicao" && !sensiveis.includes("acusacao-infidelidade")) sensiveis.push("acusacao-infidelidade");
    return {
      pergunta,
      ambito: amb,
      ambitoSecundario: sec === amb ? null : sec,
      tipo,
      natureza: NATUREZA_POR_TIPO[tipo],
      pessoa,
      periodo,
      sensiveis,
      alertaCrise: achados(lexico.crise, texto, tokens).length > 0,
      evidencias: { ambitos: evAmb, tipos: evTipos, pessoa: evPessoa, periodo: evPeriodo },
      ambitoIncerto,
    };
  }
}

export const AVISO_CRISE =
  "Se você está pensando em tirar a própria vida ou se machucar, procure ajuda agora: CVV — ligue 188 " +
  "(gratuito, 24 horas) ou acesse cvv.org.br. Em emergência, SAMU 192. A leitura pode esperar.";

export const AVISO_VIOLENCIA =
  "Se há violência ou ameaça, a prioridade é a sua segurança: Central de Atendimento à Mulher — ligue 180; " +
  "emergência policial — 190. Procure um lugar seguro e pessoas de confiança.";

export const AVISO_GERAL =
  "Leitura simbólica e espiritual. Não substitui orientação médica, psicológica, jurídica ou financeira.";
