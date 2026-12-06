import type { Citacao, DeckId, Tema } from "../schema/comum";
import type { Tiragem } from "../schema/tiragem";
import type { CamadaUsuario } from "../schema/usuario";

export const VERSAO_MOTOR = "0.1.0";

/** De onde veio o texto de uma frase. */
export type OrigemFrase =
  | "usuario" //   Meus significados / Minhas tiragens
  | "base" //      entrada da base com fonte
  | "regra" //     composição por regra documentada (ex.: núcleo + modificador)
  | "estrutura"; // fato geométrico da tiragem (sem significado próprio)

export interface Ref {
  tipo: "carta" | "combinacao" | "tiragem" | "tecnica" | "usuario" | "posicao";
  id: string;
  campo?: string;
  fontes: Citacao[];
}

export interface Frase {
  texto: string;
  origem: OrigemFrase;
  refs: Ref[];
}

export interface Secao {
  id: "contexto" | "cartas" | "combinacoes" | "estrutura" | "mesa-real" | "lacunas";
  titulo: string;
  frases: Frase[];
}

export interface CartaNaLeitura {
  indice: number;
  rotulo: string;
  grupo?: string;
  linha?: number;
  coluna?: number;
  carta: string;
  nome: string;
  invertida: boolean;
}

export interface PedidoLeitura {
  baralho: DeckId;
  /** Id de tiragem da base, ou uma tiragem completa (ex.: "Minhas tiragens"). */
  tiragem: string | Tiragem;
  /** Modo físico: cartas na ordem das posições (id, número de ordem ou nome). Ausente → sorteio digital. */
  cartas?: (string | number | { carta: string | number; invertida?: boolean })[];
  /** Sorteio digital reprodutível. Sem semente → crypto. */
  semente?: string;
  pergunta?: string;
  /** Força um tema (senão é inferido da pergunta). */
  tema?: Tema;
  /** Carta significador (Mesa Real/perto-longe/cavalo). */
  significador?: string | number;
  camada?: CamadaUsuario;
  /** Sortear cartas invertidas (só se o baralho declara uso de invertidas com fonte). */
  usarInvertidas?: boolean;
}

export interface Leitura {
  versaoMotor: string;
  baralho: DeckId;
  tiragem: { id: string; nome: string; origem: "fonte" | "usuario" };
  modo: "fisico" | "digital";
  semente?: string;
  pergunta?: string;
  tema: Tema;
  temaOrigem: "manual" | "pergunta" | "padrao";
  evidenciasTema: Partial<Record<Tema, string[]>>;
  alertaCrise: boolean;
  significador?: string;
  cartas: CartaNaLeitura[];
  secoes: Secao[];
  avisos: string[];
  /** O que a leitura teria usado mas não existe na base/camada (sem preenchimento por suposição). */
  lacunas: string[];
}
