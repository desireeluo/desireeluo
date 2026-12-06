import { z } from "zod";
import { InterpSchema } from "./base";

/** kb/mp/baralho.json — identidade do baralho e lista oficial das 36 cartas do app. */
export const BaralhoMPSchema = z
  .object({
    formato: z.literal("arcana/baralho-mp"),
    nome: z.string().min(1),
    total_cartas: z.literal(36),
    /** De onde vem a lista: lista da usuária, a conferir com as fotos do manual. */
    lista_origem: z.string().min(1),
    lista_conferida_com_manual: z.boolean(),
    cartas: z
      .array(
        z
          .object({
            id: z.string().regex(/^mp-(0[1-9]|[12][0-9]|3[0-6])$/),
            numero: z.number().int().min(1).max(36),
            nome: z.string().min(1),
            /** Nome curto para a interface e para a entrada rápida (busca). */
            curto: z.string().min(1),
            /** Sinônimos aceitos na busca por nome. */
            busca: z.array(z.string().min(1)).default([]),
          })
          .strict(),
      )
      .length(36),
    descricao: z.array(InterpSchema).default([]),
    historia: z.array(InterpSchema).default([]),
    notas_de_contexto: z.array(InterpSchema).default([]),
    lacunas: z.array(z.string()).default([]),
  })
  .strict()
  .superRefine((b, ctx) => {
    b.cartas.forEach((c, i) => {
      if (c.numero !== i + 1) ctx.addIssue({ code: "custom", message: `carta na posição ${i + 1} tem número ${c.numero}`, path: ["cartas", i] });
      if (c.id !== `mp-${String(c.numero).padStart(2, "0")}`) ctx.addIssue({ code: "custom", message: "id ≠ número", path: ["cartas", i] });
    });
  });
export type BaralhoMP = z.infer<typeof BaralhoMPSchema>;
