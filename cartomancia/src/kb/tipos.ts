import type { EntradaEspiritual } from "../schema/espiritual";
import type { Source } from "../schema/fonte";
import type { Ambito } from "../schema/mp/base";
import type { BaralhoMP } from "../schema/mp/baralho";
import type { CartaMP } from "../schema/mp/carta";
import type { ModeloFrase, Oracao, Pratica } from "../schema/mp/devocional";
import type { AmbitoInfo, Metodo, Par, RegraTriade } from "../schema/mp/regras";

/** Conteúdo bruto lido dos arquivos (antes da validação). Chave = caminho relativo a kb/. */
export type ArquivosBrutos = Record<string, unknown>;

export interface BaseMP {
  fontes: Map<string, Source>;
  baralho: BaralhoMP | null;
  cartas: Map<string, CartaMP>;
  ambitos: Map<Ambito, AmbitoInfo>;
  metodos: Map<string, Metodo>;
  /** chave "mp-AA|mp-BB" com AA < BB */
  pares: Map<string, Par>;
  triades: RegraTriade[];
  oracoes: Oracao[];
  praticas: Pratica[];
  frases: ModeloFrase[];
  espiritual: EntradaEspiritual[];
  lexico: LexicoPerguntas | null;
}

/** kb/mp/lexico-perguntas.json — ferramenta de software para entender a pergunta (sem fonte). */
export interface LexicoPerguntas {
  versao: 1;
  tipos: { tipo: string; padroes: string[] }[];
  pessoas: { referencia: string; padroes: string[] }[];
  periodos: { periodo: string; padroes: string[] }[];
  sensiveis: { assunto: string; padroes: string[] }[];
  crise: string[];
}

export interface Problema {
  nivel: "erro" | "aviso";
  arquivo: string;
  mensagem: string;
}

export interface RelatorioValidacao {
  ok: boolean;
  problemas: Problema[];
  base: BaseMP;
}

export const chavePar = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);
