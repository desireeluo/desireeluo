import type { Baralho } from "../schema/baralho";
import type { Carta } from "../schema/carta";
import type { Combinacao, Tecnica } from "../schema/combinacao";
import type { DeckId } from "../schema/comum";
import type { EntradaEspiritual } from "../schema/espiritual";
import type { Source } from "../schema/fonte";
import type { LexicoTemas } from "../schema/lexico";
import type { Tiragem } from "../schema/tiragem";

/** Conteúdo bruto lido dos arquivos (antes da validação). Chave = caminho relativo a kb/. */
export type ArquivosBrutos = Record<string, unknown>;

export interface BaseDeConhecimento {
  fontes: Map<string, Source>;
  baralhos: Map<DeckId, Baralho>;
  cartas: Map<string, Carta>;
  cartasPorBaralho: Map<DeckId, Carta[]>;
  combinacoes: Combinacao[];
  tecnicas: Tecnica[];
  tiragens: Map<string, Tiragem>;
  espiritual: EntradaEspiritual[];
  lexico: LexicoTemas | null;
}

export interface Problema {
  nivel: "erro" | "aviso";
  arquivo: string;
  mensagem: string;
}

export interface RelatorioValidacao {
  ok: boolean;
  problemas: Problema[];
  base: BaseDeConhecimento;
  estatisticas: {
    fontes: number;
    cartas: Record<string, number>;
    tiragens: number;
    combinacoes: number;
    tecnicas: number;
    espiritual: number;
    citacoes: number;
  };
}
