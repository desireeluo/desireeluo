import { z } from "zod";
import { DeckIdSchema, FontesSchema, TextoCitadoSchema } from "./comum";

/**
 * Orações, rituais e tradições. Texto integral só entra quando é domínio público ou
 * tradicional/anônimo COM fonte que o registre; obra autoral entra apenas como referência.
 */
export const EntradaEspiritualSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    tipo: z.enum(["oracao", "ritual", "pratica", "tradicao", "entidade", "historia", "ponto-cantado", "glossario"]),
    titulo: z.string().min(1),
    tradicoes: z
      .array(
        z.enum([
          "umbanda",
          "quimbanda",
          "candomble",
          "catolicismo-popular",
          "espiritismo",
          "romani",
          "esoterismo-europeu",
          "cartomancia-brasileira",
          "outra",
        ]),
      )
      .min(1),
    resumo: z.array(TextoCitadoSchema).min(1),
    texto_integral: z
      .object({
        texto: z.string().min(1),
        situacao: z.enum(["dominio-publico", "tradicional-anonimo"]),
        idioma: z.string().min(2),
        fontes: FontesSchema,
      })
      .optional(),
    /** Para obras protegidas: onde a usuária pode ler o texto. */
    referencias: z.array(TextoCitadoSchema).default([]),
    avisos: z.array(z.string().min(1)).default([]),
    relacionado: z
      .object({
        baralhos: z.array(DeckIdSchema).default([]),
        cartas: z.array(z.string()).default([]),
      })
      .default({ baralhos: [], cartas: [] }),
  })
  .strict();

export type EntradaEspiritual = z.infer<typeof EntradaEspiritualSchema>;
export const EspiritualFileSchema = z.array(EntradaEspiritualSchema);
