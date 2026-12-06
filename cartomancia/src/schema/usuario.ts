import { z } from "zod";
import { DeckIdSchema } from "./comum";
import { TiragemSchema } from "./tiragem";

/**
 * Camada pessoal da cartomante ("Meus significados" e "Minhas tiragens").
 * Não precisa de fonte: a autoridade é a própria usuária (livreto que ela possui, prática).
 * Fica no navegador (IndexedDB) e em backups em private/ — nunca no repositório.
 */
export const SignificadoUsuarioSchema = z
  .object({
    carta: z.string().min(1),
    /** Corrige/define o nome impresso na carta da edição da usuária. */
    nome: z.string().min(1).optional(),
    geral: z.string().optional(),
    amor: z.string().optional(),
    trabalho: z.string().optional(),
    dinheiro: z.string().optional(),
    saude: z.string().optional(),
    espiritual: z.string().optional(),
    familia: z.string().optional(),
    conselho: z.string().optional(),
    invertida: z.string().optional(),
    palavras_chave: z.array(z.string().min(1)).default([]),
    origem: z.enum(["livreto", "pratica", "outro"]).default("pratica"),
    /** Ex.: "livreto p. 7" */
    referencia: z.string().optional(),
    atualizado_em: z.string().optional(),
  })
  .strict();
export type SignificadoUsuario = z.infer<typeof SignificadoUsuarioSchema>;

export const CamadaUsuarioSchema = z
  .object({
    formato: z.literal("cartomancia/camada-usuario"),
    versao: z.literal(1),
    baralho: DeckIdSchema,
    edicao: z.string().optional(),
    significados: z.array(SignificadoUsuarioSchema).default([]),
    tiragens: z.array(TiragemSchema).default([]),
  })
  .strict()
  .superRefine((c, ctx) => {
    c.tiragens.forEach((t, i) => {
      if (t.origem !== "usuario") {
        ctx.addIssue({ code: "custom", message: "tiragens da camada pessoal têm origem 'usuario'", path: ["tiragens", i] });
      }
    });
  });
export type CamadaUsuario = z.infer<typeof CamadaUsuarioSchema>;
