import { z } from "zod";
import { CitacaoSchema } from "../comum";
import {
  AmbitoSchema,
  InterpSchema,
  NaturezaSchema,
  SustentacaoSchema,
  TemaSemanticoSchema,
  TipoPerguntaSchema,
} from "./base";

const ListaInterp = z.array(InterpSchema).default([]);
const IdCarta = z.string().regex(/^mp-(0[1-9]|[12][0-9]|3[0-6])$/);
const Pos = z.enum(["1", "2", "3", "4", "5", "6", "7", "8", "9"]);

/** Âmbito: metadados, léxico para classificação e família. kb/mp/ambitos.json */
export const AmbitoInfoSchema = z
  .object({
    id: AmbitoSchema,
    nome: z.string().min(1),
    familia: z.enum(["amor", "relacoes", "trabalho", "material", "espiritual", "pessoal", "pratico", "geral"]),
    descricao: z.string().min(1),
    /** termos normalizados (sem acento), radical com "*" */
    termos: z.array(z.string().min(2)).min(1),
    /** Tipos de pergunta mais comuns neste âmbito (ajuda a classificação). */
    tipos_frequentes: z.array(TipoPerguntaSchema).default([]),
  })
  .strict();
export type AmbitoInfo = z.infer<typeof AmbitoInfoSchema>;

/** Método de leitura de 9 cartas. kb/mp/metodos/<id>.json */
export const MetodoSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    nome: z.string().min(1),
    /** documentado (fonte de Maria Padilha) · adaptacao (de outro oráculo, declarada) · complementar (metodologia do app) · manual */
    estatuto: z.enum(["documentado", "adaptacao", "complementar", "manual"]),
    descricao: z.array(InterpSchema).min(1),
    posicoes: z
      .array(
        z
          .object({
            posicao: Pos,
            rotulo: z.string().min(1),
            funcao: InterpSchema,
            /** Peso da posição no veredito (heurística declarada). */
            peso: z.number().min(0).max(3).default(1),
          })
          .strict(),
      )
      .length(9),
    /** Adaptação da função de cada posição ao âmbito (ex.: casamento ≠ carreira). */
    adaptacoes: z
      .partialRecord(AmbitoSchema, z.partialRecord(Pos, z.object({ rotulo: z.string().min(1), funcao: z.string().min(1) }).strict()))
      .default({}),
    /** Análises espaciais que o método prevê. */
    analises: z.array(
      z.enum(["posicoes", "linhas", "colunas", "diagonais", "espelhos-centrais", "espelhos-laterais", "cantos", "cruz", "adjacencias", "centro", "personagens", "sintese"]),
    ),
    /** Significado de linhas/colunas no método (ex.: linha 1 = plano mental). */
    leitura_linhas: z.record(z.string(), z.string()).default({}),
    leitura_colunas: z.record(z.string(), z.string()).default({}),
    natureza: NaturezaSchema,
    sustentacao: SustentacaoSchema,
    fontes: z.array(CitacaoSchema).default([]),
  })
  .strict();
export type Metodo = z.infer<typeof MetodoSchema>;

/** Par de cartas (não ordenado + leituras direcionais). kb/mp/pares/mp-NN.json (NN = menor número do par) */
export const ParSchema = z
  .object({
    cartas: z.tuple([IdCarta, IdCarta]),
    principal: InterpSchema,
    alternativo: ListaInterp,
    favoravel: ListaInterp,
    desafiador: ListaInterp,
    /** influência de cartas[0] sobre cartas[1] e vice-versa */
    influencia_1_sobre_2: ListaInterp,
    influencia_2_sobre_1: ListaInterp,
    /** Quando a ordem muda a leitura: chaves "a>b" (cartas[0] antes) e "b>a". */
    direcional: z.object({ "a>b": InterpSchema.optional(), "b>a": InterpSchema.optional() }).strict().optional(),
    condicoes: ListaInterp,
    ambitos: z.array(AmbitoSchema).default([]),
    exemplos: z.array(z.object({ pergunta: z.string().min(1), leitura: z.string().min(1) }).strict()).default([]),
    indicadores: z.partialRecord(TipoPerguntaSchema, z.number().int().min(-2).max(2)).default({}),
    efeito: z.enum(["reforco", "contradicao", "suavizacao", "intensificacao", "polaridade", "personagem", "ambiente", "temporal", "neutro"]).optional(),
  })
  .strict()
  .superRefine((p, ctx) => {
    if (p.cartas[0] >= p.cartas[1]) ctx.addIssue({ code: "custom", message: "par deve estar em ordem crescente e sem repetição", path: ["cartas"] });
  });
export type Par = z.infer<typeof ParSchema>;

/** Regra de tríade/padrão (aplicada a qualquer trio alinhado ou à mesa). kb/mp/regras/triades.json */
export const RegraTriadeSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    descricao: z.string().min(1),
    /** Condições (todas): cartas específicas e/ou contagem mínima de um tema entre as três. */
    quando: z
      .object({
        cartas: z.array(IdCarta).default([]),
        temas: z.array(z.object({ tema: TemaSemanticoSchema, minimo: z.number().int().min(1).max(3) })).default([]),
        ordem_importa: z.boolean().default(false),
      })
      .strict(),
    efeito: z.enum(["reforco", "contradicao", "suavizacao", "intensificacao", "polaridade", "personagem", "ambiente", "temporal", "padrao"]),
    leitura: InterpSchema,
    indicadores: z.partialRecord(TipoPerguntaSchema, z.number().int().min(-2).max(2)).default({}),
  })
  .strict();
export type RegraTriade = z.infer<typeof RegraTriadeSchema>;
