import { z } from "zod";
import { CitacaoSchema, DivergenciaSchema } from "../comum";
import {
  AMBITOS,
  InterpSchema,
  NaturezaSchema,
  SustentacaoSchema,
  TemaSemanticoSchema,
  TipoPerguntaSchema,
} from "./base";

const ListaInterp = z.array(InterpSchema).default([]);

/**
 * Traços semânticos usados pelo motor (não exibidos como texto). Origem própria declarada:
 * em regra "sistema" até que o manual/fonte confirme.
 */
export const SemanticaCartaSchema = z
  .object({
    temas: z.array(TemaSemanticoSchema).min(1),
    /** -2 muito desafiadora … +2 muito favorável (predominante, fora de contexto). */
    polaridade: z.number().int().min(-2).max(2),
    /** Ajustes por família de âmbito, quando a carta muda de sinal conforme o assunto. */
    polaridade_por_ambito: z.record(z.string(), z.number().int().min(-2).max(2)).default({}),
    papeis: z.array(z.enum(["personagem", "ambiente", "tempo", "acontecimento", "comportamento", "objeto", "conselho"])).min(1),
    personagem: z
      .object({
        genero: z.enum(["feminino", "masculino", "indefinido"]),
        /** Funções simbólicas POSSÍVEIS (nunca uma identidade fixa). */
        funcoes_possiveis: z.array(z.string().min(1)).min(1),
        /** Se pode representar o/a consulente conforme o gênero informado. */
        consulente: z.enum(["feminino", "masculino"]).optional(),
      })
      .strict()
      .optional(),
    ambiente: z.enum(["casa", "rua", "trabalho", "espiritual", "intimo", "social"]).optional(),
    tempo: z.enum(["passado", "presente", "futuro", "ciclico", "lento", "rapido"]).optional(),
    /** Como influencia as cartas vizinhas. */
    modificador: z
      .object({
        efeito: z.enum(["intensifica", "suaviza", "inverte", "qualifica", "temporaliza", "externaliza", "internaliza", "oculta", "revela", "bloqueia", "abre"]),
        descricao: z.string().min(1),
      })
      .strict()
      .optional(),
    /** Evidência para o veredito: +2 sustenta fortemente o sentido afirmativo da pergunta … -2 contraria fortemente. */
    indicadores: z.partialRecord(TipoPerguntaSchema, z.number().int().min(-2).max(2)).default({}),
    natureza: NaturezaSchema,
    sustentacao: SustentacaoSchema,
    base_em: z.string().min(1),
    /** Fontes dos sentidos em que a calibragem se apoia. */
    fontes: z.array(CitacaoSchema).default([]),
  })
  .strict();
export type SemanticaCarta = z.infer<typeof SemanticaCartaSchema>;

const ambitosShape = Object.fromEntries(AMBITOS.map((a) => [a, ListaInterp])) as Record<
  (typeof AMBITOS)[number],
  typeof ListaInterp
>;

export const CartaMPSchema = z
  .object({
    id: z.string().regex(/^mp-(0[1-9]|[12][0-9]|3[0-6])$/),
    numero: z.number().int().min(1).max(36),
    /** Nome conforme a lista da usuária (confirmado pelo manual quando importado). */
    nome: z.string().min(1),
    nome_alternativo: ListaInterp,
    /** Descrição da arte: só de fonte/fotos; nunca deduzida do nome. */
    descricao_visual: ListaInterp,
    simbologia_central: ListaInterp,
    significados_complementares: ListaInterp,
    origem_simbolica: ListaInterp,
    polaridade: z
      .object({
        predominante: z.enum(["favoravel", "desafiadora", "neutra", "ambivalente"]),
        texto: InterpSchema,
      })
      .strict()
      .optional(),
    aspectos: z
      .object({
        positivo: ListaInterp,
        negativo: ListaInterp,
        neutro: ListaInterp,
        sombra: ListaInterp,
        construtivo: ListaInterp,
      })
      .strict(),
    funcoes: z
      .object({
        personagem: ListaInterp,
        acontecimento: ListaInterp,
        ambiente: ListaInterp,
        comportamento: ListaInterp,
        obstaculo: ListaInterp,
        conselho: ListaInterp,
        modificador: ListaInterp,
      })
      .strict(),
    temporal: ListaInterp,
    limitacoes: ListaInterp,
    erros_comuns: ListaInterp,
    exemplos: z
      .array(z.object({ pergunta: z.string().min(1), leitura: InterpSchema }).strict())
      .default([]),
    /** 30 âmbitos — interpretação desenvolvida (não palavras-chave). */
    ambitos: z.object(ambitosShape).strict(),
    /** A carta em cada uma das 9 posições do método contextual avançado (base; o âmbito contextualiza). */
    posicoes: z
      .object(Object.fromEntries(["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((p) => [p, ListaInterp])) as Record<string, typeof ListaInterp>)
      .strict(),
    semantica: SemanticaCartaSchema,
    divergencias: z.array(DivergenciaSchema).default([]),
    lacunas: z.array(z.string().min(1)).default([]),
  })
  .strict()
  .superRefine((c, ctx) => {
    if (c.id !== `mp-${String(c.numero).padStart(2, "0")}`) {
      ctx.addIssue({ code: "custom", message: "id não corresponde ao número", path: ["id"] });
    }
  });
export type CartaMP = z.infer<typeof CartaMPSchema>;
