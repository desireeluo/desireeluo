import { z } from "zod";
import { CitacaoSchema } from "../comum";
import { EstiloSchema, TemaSemanticoSchema, VereditoSchema } from "./base";

/** Categorias de oração (seção 13). */
export const CategoriaOracaoSchema = z.enum([
  "protecao", "discernimento", "abertura-de-caminhos", "prosperidade", "fortalecimento-pessoal", "amor-proprio",
  "superacao-de-terminos", "libertacao-emocional", "harmonia-familiar", "clareza-nas-decisoes", "justica",
  "gratidao", "equilibrio", "coragem", "encerramento-de-ciclos", "reconstrucao-emocional",
]);

/**
 * Oração. Natureza:
 *  - tradicional: texto com fonte que o registra (sem autor identificável ou em domínio público)
 *  - autoral: escrita pelo sistema, inspirada na simbologia (NUNCA apresentada como mensagem de Maria Padilha)
 *  - neutra: autoral sem invocação religiosa específica
 * Texto pode conter lacunas {tema}, {recurso}, {carta_central}… preenchidas pelo motor ("oração personalizada").
 */
export const OracaoSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    titulo: z.string().min(1),
    categoria: CategoriaOracaoSchema,
    natureza: z.enum(["tradicional", "autoral", "neutra"]),
    tradicao: z.string().optional(),
    finalidade: z.string().min(1),
    texto: z.string().min(1),
    orientacao_uso: z.string().min(1),
    /** Temas da mesa que tornam esta oração adequada (seleção pelo motor). */
    temas: z.array(TemaSemanticoSchema).default([]),
    fontes: z.array(CitacaoSchema).default([]),
  })
  .strict()
  .superRefine((o, ctx) => {
    if (o.natureza === "tradicional" && o.fontes.length === 0) {
      ctx.addIssue({ code: "custom", message: "oração tradicional exige fonte", path: ["fontes"] });
    }
    if (o.natureza === "tradicional" && !o.tradicao) {
      ctx.addIssue({ code: "custom", message: "oração tradicional exige tradição identificada", path: ["tradicao"] });
    }
  });
export type Oracao = z.infer<typeof OracaoSchema>;

export const CategoriaPraticaSchema = z.enum([
  "abertura-de-caminhos", "protecao-simbolica", "autoconfianca", "prosperidade", "gratidao", "desapego",
  "encerramento-de-ciclos", "clareza-mental", "fortalecimento-emocional", "amor-proprio", "reflexao", "harmonia",
]);

/** Prática espiritual / ritual simbólico (seção 14). Segurança obrigatória. */
export const PraticaSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    nome: z.string().min(1),
    categoria: CategoriaPraticaSchema,
    natureza: z.enum(["tradicional", "autoral"]),
    tradicao: z.string().optional(),
    /** Práticas de fundamento religioso que exigem orientação de liderança (terreiro/zelador). */
    exige_lideranca_religiosa: z.boolean().default(false),
    objetivo: z.string().min(1),
    relacao_simbolica: z.string().min(1),
    temas: z.array(TemaSemanticoSchema).min(1),
    /** Cartas que tornam a prática especialmente pertinente. */
    cartas: z.array(z.string().regex(/^mp-\d{2}$/)).default([]),
    materiais: z.array(z.string().min(1)).min(1),
    preparacao: z.array(z.string().min(1)).min(1),
    passos: z.array(z.string().min(1)).min(2),
    oracao_opcional: z.string().optional(),
    duracao: z.string().min(1),
    seguranca: z.array(z.string().min(1)).min(1),
    usa_fogo: z.boolean(),
    usa_fumaca: z.boolean(),
    alternativa_sem_fogo: z.string().optional(),
    fontes: z.array(CitacaoSchema).default([]),
  })
  .strict()
  .superRefine((p, ctx) => {
    if ((p.usa_fogo || p.usa_fumaca) && !p.alternativa_sem_fogo) {
      ctx.addIssue({ code: "custom", message: "prática com fogo/fumaça precisa de alternativa sem fogo", path: ["alternativa_sem_fogo"] });
    }
    if (p.natureza === "tradicional" && p.fontes.length === 0) {
      ctx.addIssue({ code: "custom", message: "prática tradicional exige fonte", path: ["fontes"] });
    }
  });
export type Pratica = z.infer<typeof PraticaSchema>;

/** Frases para falar ao vivo (seção 12). Modelos com lacunas preenchidas pela leitura. */
export const CategoriaFraseSchema = z.enum([
  "abertura", "alerta", "reflexao", "amor", "confianca", "mudancas", "encerramentos", "prosperidade",
  "autoestima", "discernimento", "autonomia", "espiritualidade", "encerramento",
]);
export const ModeloFraseSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    categoria: CategoriaFraseSchema,
    estilo: EstiloSchema,
    /** Lacunas permitidas: {tema}, {tema2}, {carta_central}, {recurso}, {dificuldade}, {consulente} */
    modelo: z.string().min(1),
    temas: z.array(TemaSemanticoSchema).default([]),
    vereditos: z.array(VereditoSchema).default([]),
  })
  .strict();
export type ModeloFrase = z.infer<typeof ModeloFraseSchema>;
