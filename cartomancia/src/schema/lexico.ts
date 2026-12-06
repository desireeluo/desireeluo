import { z } from "zod";
import { TemaSchema } from "./comum";

/**
 * Léxico local pergunta → tema. É uma ferramenta de software (não afirmação sobre cartas),
 * por isso não exige fonte. kb/lexico/temas.json
 */
export const LexicoTemasSchema = z
  .object({
    versao: z.literal(1),
    temas: z.array(
      z.object({
        tema: TemaSchema,
        /** Termos em minúsculas, sem acento; aceitam radical com "*" no fim (ex.: "namor*"). */
        termos: z.array(z.string().min(2)).min(1),
      }),
    ),
    /** Termos que indicam risco (autolesão, suicídio): a UI mostra o CVV 188 antes de qualquer leitura. */
    alerta_crise: z.array(z.string().min(2)).min(1),
  })
  .strict();
export type LexicoTemas = z.infer<typeof LexicoTemasSchema>;
