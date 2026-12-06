import { z } from "zod";

/**
 * Blocos comuns da base de conhecimento.
 *
 * Regra central do projeto: todo texto afirmativo carrega `fontes` (ids de kb/sources/*.json).
 * Campo sem fonte não existe — o caminho do campo vai para `lacunas`.
 */

/** Prefixos de fonte: um por frente de pesquisa, para agentes em paralelo não colidirem. */
export const PREFIXOS_FONTE = ["GER", "MP", "LEN", "MAR", "ESP"] as const;

/** Ex.: "LEN-001", "MP-012". Opcionalmente com localizador: "MAR-003@p.45". */
export const SourceIdSchema = z
  .string()
  .regex(/^(GER|MP|LEN|MAR|ESP)-\d{3}$/, "id de fonte inválido (use PREFIXO-000)");
export type SourceId = z.infer<typeof SourceIdSchema>;

/** Citação: id da fonte + localizador opcional (página, seção, URL âncora). */
export const CitacaoSchema = z.union([
  SourceIdSchema,
  z.object({
    fonte: SourceIdSchema,
    local: z.string().min(1).optional(),
  }),
]);
export type Citacao = z.infer<typeof CitacaoSchema>;

export const FontesSchema = z.array(CitacaoSchema).min(1, "afirmação sem fonte");

/** Um trecho de texto (paráfrase do projeto ou citação curta) sustentado por fontes. */
export const TextoCitadoSchema = z.object({
  texto: z.string().min(1),
  fontes: FontesSchema,
  /** "parafrase" (padrão) ou "citacao" literal — citação literal de obra protegida deve ser curta. */
  modo: z.enum(["parafrase", "citacao"]).default("parafrase"),
  nota: z.string().optional(),
});
export type TextoCitado = z.infer<typeof TextoCitadoSchema>;

/** Termo curto (palavra-chave) com fontes. */
export const TermoCitadoSchema = z.object({
  termo: z.string().min(1),
  fontes: FontesSchema,
});
export type TermoCitado = z.infer<typeof TermoCitadoSchema>;

/** Quando fontes discordam: registrar as posições, nunca fundir em silêncio. */
export const DivergenciaSchema = z.object({
  assunto: z.string().min(1),
  posicoes: z.array(TextoCitadoSchema).min(2),
});
export type Divergencia = z.infer<typeof DivergenciaSchema>;

export const DeckIdSchema = z.enum(["maria-padilha", "lenormand", "marselha"]);
export type DeckId = z.infer<typeof DeckIdSchema>;

export const TemaSchema = z.enum([
  "geral",
  "amor",
  "trabalho",
  "dinheiro",
  "saude",
  "espiritual",
  "familia",
]);
export type Tema = z.infer<typeof TemaSchema>;

/** Significados por tema; cada tema é opcional (ausente = lacuna). */
export const TemasCitadosSchema = z
  .object({
    amor: z.array(TextoCitadoSchema).optional(),
    trabalho: z.array(TextoCitadoSchema).optional(),
    dinheiro: z.array(TextoCitadoSchema).optional(),
    saude: z.array(TextoCitadoSchema).optional(),
    espiritual: z.array(TextoCitadoSchema).optional(),
    familia: z.array(TextoCitadoSchema).optional(),
  })
  .strict();

/** Caminhos de campos sem fonte encontrada, ex.: "temas.saude", "invertida". */
export const LacunasSchema = z.array(z.string().min(1)).default([]);

/** Normaliza uma citação para { fonte, local? }. */
export function normalizarCitacao(c: Citacao): { fonte: SourceId; local?: string } {
  return typeof c === "string" ? { fonte: c } : c;
}
