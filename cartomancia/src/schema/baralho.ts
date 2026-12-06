import { z } from "zod";
import {
  DeckIdSchema,
  DivergenciaSchema,
  FontesSchema,
  LacunasSchema,
  TextoCitadoSchema,
} from "./comum";

/** kb/decks/<id>/deck.json */
export const BaralhoSchema = z
  .object({
    id: DeckIdSchema,
    nome: z.string().min(1),
    nomes_alternativos: z.array(z.object({ texto: z.string().min(1), fontes: FontesSchema })).default([]),
    /** Edição física de referência (Maria Padilha: Os Mistérios). */
    edicao: z
      .object({ editora: z.string().min(1), descricao: z.string().optional(), fontes: FontesSchema })
      .optional(),
    total_cartas: z.number().int().positive(),
    /** Qual gramática do motor interpreta este baralho. */
    gramatica: DeckIdSchema,
    descricao: z.array(TextoCitadoSchema).default([]),
    historia: z.array(TextoCitadoSchema).default([]),
    metodo_de_leitura: z.array(TextoCitadoSchema).default([]),
    invertidas: z
      .object({ usar: z.boolean(), fontes: FontesSchema, nota: z.string().optional() })
      .optional(),
    /** Observações de contexto cultural/religioso que a UI deve exibir. */
    notas_de_contexto: z.array(TextoCitadoSchema).default([]),
    divergencias: z.array(DivergenciaSchema).default([]),
    lacunas: LacunasSchema,
  })
  .strict();

export type Baralho = z.infer<typeof BaralhoSchema>;
