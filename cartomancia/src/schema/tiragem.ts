import { z } from "zod";
import { DeckIdSchema, FontesSchema, TextoCitadoSchema } from "./comum";

/**
 * Regras estruturais que o motor sabe extrair de um layout.
 * Cada regra usada por uma tiragem precisa de fonte (a menos que a tiragem seja da usuária).
 */
export const RegraLeituraSchema = z.enum([
  "frase-linear", // ler da esquerda para a direita como frase
  "pares-adjacentes", // 1+2, 2+3, …
  "centro", // carta central como foco
  "espelho", // pares espelhados em torno do centro (1↔5, 2↔4) ou na grade
  "linhas",
  "colunas",
  "diagonais",
  "cantos",
  "casas", // posição n = casa da carta n (Mesa Real)
  "perto-longe", // distância ao significador
  "cavalo", // salto do cavalo do xadrez a partir do significador
  "cartas-destino", // 4 cartas finais do layout 4×8+4
  "carta-tema", // carta que representa o tema da pergunta (ex.: Coração = amor) e suas vizinhas
  "posicional", // cada posição tem um significado próprio
]);
export type RegraLeitura = z.infer<typeof RegraLeituraSchema>;

export const PosicaoSchema = z
  .object({
    /** 1-based, na ordem em que as cartas são dispostas. */
    indice: z.number().int().min(1),
    rotulo: z.string().min(1),
    significado: z.array(TextoCitadoSchema).default([]),
    /** Coordenadas na grade (0-based), quando a tiragem tem forma geométrica. */
    linha: z.number().int().min(0).optional(),
    coluna: z.number().int().min(0).optional(),
    /** Agrupamento declarado pela fonte, ex.: "destino" (4 cartas finais da Mesa Real 4×8+4), "passado". */
    grupo: z.string().min(1).optional(),
  })
  .strict();
export type Posicao = z.infer<typeof PosicaoSchema>;

export const TiragemSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    nome: z.string().min(1),
    /** Baralhos para os quais a tiragem é documentada. */
    baralhos: z.array(DeckIdSchema).min(1),
    origem: z.enum(["fonte", "usuario"]),
    descricao: z.array(TextoCitadoSchema).default([]),
    total_cartas: z.number().int().min(1),
    grade: z.object({ linhas: z.number().int().min(1), colunas: z.number().int().min(1) }).optional(),
    posicoes: z.array(PosicaoSchema).min(1),
    regras: z
      .array(z.object({ regra: RegraLeituraSchema, fontes: FontesSchema.optional(), nota: z.string().optional() }))
      .default([]),
  })
  .strict()
  .superRefine((t, ctx) => {
    if (t.posicoes.length !== t.total_cartas) {
      ctx.addIssue({ code: "custom", message: "posicoes.length ≠ total_cartas", path: ["posicoes"] });
    }
    const indices = t.posicoes.map((p) => p.indice).sort((a, b) => a - b);
    indices.forEach((v, i) => {
      if (v !== i + 1) ctx.addIssue({ code: "custom", message: "índices devem ser 1..N sem buracos", path: ["posicoes"] });
    });
    if (t.grade) {
      const vistos = new Set<string>();
      for (const p of t.posicoes) {
        if (p.linha === undefined || p.coluna === undefined) {
          ctx.addIssue({ code: "custom", message: `posição ${p.indice} sem coordenadas numa tiragem com grade`, path: ["posicoes"] });
          continue;
        }
        if (p.linha >= t.grade.linhas || p.coluna >= t.grade.colunas) {
          ctx.addIssue({ code: "custom", message: `posição ${p.indice} fora da grade`, path: ["posicoes"] });
        }
        const k = `${p.linha},${p.coluna}`;
        if (vistos.has(k)) ctx.addIssue({ code: "custom", message: `coordenada repetida ${k}`, path: ["posicoes"] });
        vistos.add(k);
      }
    }
    if (t.origem === "fonte") {
      if (t.descricao.length === 0) {
        ctx.addIssue({ code: "custom", message: "tiragem de origem 'fonte' precisa de descricao citada", path: ["descricao"] });
      }
      t.regras.forEach((r, i) => {
        if (!r.fontes) ctx.addIssue({ code: "custom", message: `regra '${r.regra}' sem fonte`, path: ["regras", i] });
      });
    }
  });

export type Tiragem = z.infer<typeof TiragemSchema>;
