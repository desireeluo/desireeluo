import { z } from "zod";
import {
  DeckIdSchema,
  DivergenciaSchema,
  FontesSchema,
  LacunasSchema,
  TemasCitadosSchema,
  TermoCitadoSchema,
  TextoCitadoSchema,
} from "./comum";

const NomeCitadoSchema = z.object({
  texto: z.string().min(1),
  fontes: FontesSchema,
  /** Região/uso: "brasil", "portugal", "alemanha", "edicao-os-misterios"… */
  uso: z.string().optional(),
});

const NomeOriginalSchema = z.object({
  idioma: z.string().min(2),
  texto: z.string().min(1),
  fontes: FontesSchema,
});

/** Texto histórico em domínio público: original + tradução feita pelo projeto. */
const TextoHistoricoSchema = z.object({
  original: z.string().min(1),
  idioma: z.string().min(2),
  traducao_pt: z.string().min(1),
  traducao_por: z.enum(["projeto", "fonte"]),
  fontes: FontesSchema,
});

const NaipeSchema = z.enum(["copas", "ouros", "espadas", "paus"]);
const ValorBaralhoComumSchema = z.enum([
  "as",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "10",
  "valete",
  "dama",
  "rei",
]);

export const CartaSchema = z
  .object({
    /** "mp-01", "lenormand-24", "marselha-maior-00", "marselha-copas-07", "marselha-espadas-rei" */
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)+$/),
    baralho: DeckIdSchema,
    /** Posição canônica na ordem do baralho (1..N), usada na UI e na entrada rápida. */
    ordem: z.number().int().min(1),
    /** Número impresso na carta, quando existe (O Louco de Marselha não tem número → null). */
    numero: z.number().int().min(0).nullable(),
    nomes: z
      .object({
        principal: NomeCitadoSchema,
        variantes: z.array(NomeCitadoSchema).default([]),
        originais: z.array(NomeOriginalSchema).default([]),
      })
      .strict(),

    /** Marselha */
    arcano: z.enum(["maior", "menor"]).optional(),
    naipe_tarot: z.enum(["copas", "ouros", "espadas", "paus"]).optional(),
    posto: z
      .enum(["as", "2", "3", "4", "5", "6", "7", "8", "9", "10", "valete", "cavaleiro", "rainha", "rei"])
      .optional(),

    /** Lenormand: carta de baralho comum impressa no canto. */
    carta_de_jogar: z
      .object({ naipe: NaipeSchema, valor: ValorBaralhoComumSchema, fontes: FontesSchema })
      .optional(),

    descricao_imagem: z.array(TextoCitadoSchema).default([]),
    palavras_chave: z.array(TermoCitadoSchema).default([]),
    significado_geral: z.array(TextoCitadoSchema).default([]),
    temas: TemasCitadosSchema.default({}),
    conselho: z.array(TextoCitadoSchema).default([]),
    polaridade: z
      .object({
        valor: z.enum(["positiva", "negativa", "neutra", "variavel"]),
        fontes: FontesSchema,
        nota: z.string().optional(),
      })
      .optional(),
    /** Só quando a fonte trata explicitamente de carta invertida. */
    invertida: z.array(TextoCitadoSchema).default([]),

    /** Lenormand: papéis gramaticais na leitura em pares e na Mesa Real. */
    lenormand: z
      .object({
        como_nucleo: z.array(TextoCitadoSchema).default([]),
        como_modificador: z.array(TextoCitadoSchema).default([]),
        como_casa: z.array(TextoCitadoSchema).default([]),
        tempo: z.array(TextoCitadoSchema).default([]),
        /** Carta usada como carta-tema/significador (ex.: Coração para amor). */
        carta_tema_de: z.array(z.object({ tema: z.string().min(1), fontes: FontesSchema })).default([]),
      })
      .strict()
      .optional(),

    historico: z.array(TextoHistoricoSchema).default([]),
    divergencias: z.array(DivergenciaSchema).default([]),
    lacunas: LacunasSchema,
  })
  .strict()
  .superRefine((c, ctx) => {
    if (c.baralho === "marselha" && !c.arcano) {
      ctx.addIssue({ code: "custom", message: "carta de Marselha precisa de 'arcano'", path: ["arcano"] });
    }
    if (c.baralho === "marselha" && c.arcano === "menor" && (!c.naipe_tarot || !c.posto)) {
      ctx.addIssue({ code: "custom", message: "arcano menor precisa de naipe_tarot e posto", path: ["naipe_tarot"] });
    }
    if (c.baralho !== "lenormand" && c.lenormand) {
      ctx.addIssue({ code: "custom", message: "campo 'lenormand' só vale para o baralho lenormand", path: ["lenormand"] });
    }
    if (!c.id.startsWith(prefixoId(c.baralho))) {
      ctx.addIssue({ code: "custom", message: `id deve começar com '${prefixoId(c.baralho)}'`, path: ["id"] });
    }
  });

export type Carta = z.infer<typeof CartaSchema>;

export function prefixoId(baralho: z.infer<typeof DeckIdSchema>): string {
  return baralho === "maria-padilha" ? "mp-" : `${baralho}-`;
}

export const CartaFileSchema = z.array(CartaSchema);
