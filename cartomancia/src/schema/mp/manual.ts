import { z } from "zod";
import { AmbitoSchema } from "./base";

/**
 * Camada PRIVADA do manual da edição da usuária (obra protegida).
 * Gerada a partir das fotos do manual, guardada em private/ (fora do git — o repositório é público)
 * e importada uma única vez no aparelho (IndexedDB). Nunca entra em kb/ nem no app publicado.
 */
const Pos = z.enum(["1", "2", "3", "4", "5", "6", "7", "8", "9"]);

export const ManualMPSchema = z
  .object({
    formato: z.literal("arcana/manual-mp"),
    versao: z.literal(1),
    edicao: z
      .object({
        titulo: z.string().optional(),
        autoria: z.string().optional(),
        editora: z.string().optional(),
        ano: z.string().optional(),
        observacoes: z.string().optional(),
      })
      .strict(),
    cartas: z
      .array(
        z
          .object({
            id: z.string().regex(/^mp-\d{2}$/),
            numero: z.number().int().min(1).max(36),
            nome_impresso: z.string().min(1),
            significado: z.string().min(1),
            palavras_chave: z.array(z.string().min(1)).default([]),
            ambitos: z.partialRecord(AmbitoSchema, z.string().min(1)).default({}),
            /** Outros campos que o manual tiver (ex.: "conselho", "tempo", "personagem"). */
            outros: z.record(z.string(), z.string()).default({}),
            pagina: z.string().optional(),
          })
          .strict(),
      )
      .default([]),
    metodos: z
      .array(
        z
          .object({
            id: z.string().min(1),
            nome: z.string().min(1),
            descricao: z.string().min(1),
            posicoes: z.array(z.object({ posicao: Pos, rotulo: z.string().min(1), funcao: z.string().min(1) }).strict()).default([]),
            pagina: z.string().optional(),
          })
          .strict(),
      )
      .default([]),
    combinacoes: z
      .array(
        z
          .object({
            cartas: z.array(z.string().regex(/^mp-\d{2}$/)).min(2).max(3),
            texto: z.string().min(1),
            pagina: z.string().optional(),
          })
          .strict(),
      )
      .default([]),
  })
  .strict();
export type ManualMP = z.infer<typeof ManualMPSchema>;

/** Anotação pessoal da cartomante — exibida ao lado do conteúdo documentado, sem substituí-lo. */
export const NotaPessoalSchema = z
  .object({
    id: z.string().min(1),
    alvo: z
      .object({
        tipo: z.enum(["carta", "par", "posicao", "metodo", "geral"]),
        ref: z.string().min(1),
        ambito: AmbitoSchema.optional(),
      })
      .strict(),
    texto: z.string().min(1),
    criada_em: z.string(),
    atualizada_em: z.string(),
  })
  .strict();
export type NotaPessoal = z.infer<typeof NotaPessoalSchema>;
