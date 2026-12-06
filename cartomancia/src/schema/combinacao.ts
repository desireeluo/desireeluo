import { z } from "zod";
import { DeckIdSchema, DivergenciaSchema, TemasCitadosSchema, TextoCitadoSchema } from "./comum";

/** Combinação atestada em fonte (não gerada). kb/decks/<id>/combinations.json */
export const CombinacaoSchema = z
  .object({
    baralho: DeckIdSchema,
    cartas: z.tuple([z.string().min(1), z.string().min(1)]),
    /** true: "A seguida de B" tem sentido próprio; false: vale em qualquer ordem. */
    ordem_importa: z.boolean(),
    significado: z.array(TextoCitadoSchema).min(1),
    temas: TemasCitadosSchema.default({}),
    divergencias: z.array(DivergenciaSchema).default([]),
  })
  .strict()
  .refine((c) => c.cartas[0] !== c.cartas[1], { message: "combinação de uma carta com ela mesma" });

export type Combinacao = z.infer<typeof CombinacaoSchema>;

/** Técnica de leitura (Mesa Real, perto/longe, cavalo…). kb/decks/<id>/techniques.json */
export const TecnicaSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    nome: z.string().min(1),
    baralhos: z.array(DeckIdSchema).min(1),
    descricao: z.array(TextoCitadoSchema).min(1),
    /** Parâmetros numéricos usados pelo motor, cada um com fonte (ex.: raio de "perto"). */
    parametros: z
      .array(
        z.object({
          nome: z.string().min(1),
          valor: z.union([z.number(), z.string(), z.boolean()]),
          fontes: TextoCitadoSchema.shape.fontes,
          nota: z.string().optional(),
        }),
      )
      .default([]),
    divergencias: z.array(DivergenciaSchema).default([]),
  })
  .strict();

export type Tecnica = z.infer<typeof TecnicaSchema>;
