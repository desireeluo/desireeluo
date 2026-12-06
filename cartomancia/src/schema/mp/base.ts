import { z } from "zod";
import { CitacaoSchema } from "../comum";

/**
 * ARCANA — Os Segredos de Padilha: blocos comuns da base do Baralho de Maria Padilha.
 *
 * Toda interpretação declara a sua NATUREZA (as seis categorias exigidas pela usuária + anotação pessoal)
 * e o GRAU DE SUSTENTAÇÃO DOCUMENTAL — que mede quanto a interpretação está documentada,
 * nunca a probabilidade de uma previsão acontecer.
 */
export const NaturezaSchema = z.enum([
  "manual", //       1. significado documentado no manual original (SÓ na camada privada importada; nunca no repositório)
  "fonte", //        2. significado encontrado em fonte complementar (com fonte)
  "tradicao", //     3. interpretação tradicional de uma escola (com fonte e escola)
  "sistema", //      4. expansão simbólica desenvolvida pelo sistema (autoral, versionada)
  "pessoal", //      anotação da própria cartomante (exibida ao lado, nunca substitui em silêncio)
]);
export type Natureza = z.infer<typeof NaturezaSchema>;

export const SustentacaoSchema = z.enum([
  "manual", //                 está no manual da edição
  "forte", //                  2+ fontes concordantes de confiabilidade A/B
  "moderada", //               1 fonte A/B, ou 2+ fontes C concordantes
  "fraca", //                  1 fonte C ou só trecho de busca
  "sem-documentacao", //       expansão do sistema: nenhuma fonte documental
]);
export type Sustentacao = z.infer<typeof SustentacaoSchema>;

export const VERSAO_BASE_MP = "1.0.0";

/** Uma interpretação com origem rastreável. */
export const InterpSchema = z
  .object({
    texto: z.string().min(1),
    natureza: NaturezaSchema,
    sustentacao: SustentacaoSchema,
    fontes: z.array(CitacaoSchema).default([]),
    /** Escola/tradição interpretativa (obrigatório para natureza "tradicao"). */
    escola: z.string().optional(),
    /** Para "sistema": em que a expansão se apoia (símbolo da carta, significados documentados, regra). */
    base_em: z.string().optional(),
    versao: z.string().default(VERSAO_BASE_MP),
    nota: z.string().optional(),
  })
  .strict()
  .superRefine((i, ctx) => {
    if ((i.natureza === "fonte" || i.natureza === "tradicao") && i.fontes.length === 0) {
      ctx.addIssue({ code: "custom", message: `natureza "${i.natureza}" exige fontes`, path: ["fontes"] });
    }
    if (i.natureza === "tradicao" && !i.escola) {
      ctx.addIssue({ code: "custom", message: 'natureza "tradicao" exige escola', path: ["escola"] });
    }
    if (i.natureza === "sistema" && i.sustentacao !== "sem-documentacao" && i.fontes.length === 0) {
      ctx.addIssue({ code: "custom", message: "expansão do sistema sem fontes deve ter sustentação 'sem-documentacao'", path: ["sustentacao"] });
    }
    if (i.natureza === "sistema" && !i.base_em) {
      ctx.addIssue({ code: "custom", message: "expansão do sistema precisa de 'base_em'", path: ["base_em"] });
    }
    if (i.natureza === "manual" && i.sustentacao !== "manual") {
      ctx.addIssue({ code: "custom", message: "conteúdo do manual tem sustentação 'manual'", path: ["sustentacao"] });
    }
  });
export type Interp = z.infer<typeof InterpSchema>;

/** Os 30 âmbitos de pergunta (seção 4 do briefing). */
export const AMBITOS = [
  "amor",
  "casamento",
  "relacionamento-recente",
  "reconciliacao",
  "separacao",
  "fidelidade",
  "sentimentos",
  "intencoes",
  "desejo",
  "comunicacao",
  "ex",
  "amizades",
  "familia",
  "trabalho",
  "carreira",
  "negocios",
  "empreendedorismo",
  "dinheiro",
  "patrimonio",
  "estudos",
  "juridico",
  "mudanca-residencia",
  "viagens",
  "espiritualidade",
  "protecao",
  "autoconhecimento",
  "desenvolvimento-pessoal",
  "decisoes",
  "conflitos",
  "orientacao-geral",
] as const;
export const AmbitoSchema = z.enum(AMBITOS);
export type Ambito = z.infer<typeof AmbitoSchema>;

/** Assuntos que exigem tratamento especial (não são âmbitos de leitura comum). */
export const SensivelSchema = z.enum([
  "saude",
  "gravidez",
  "morte",
  "crime",
  "diagnostico",
  "resultado-judicial",
  "acusacao-infidelidade",
  "violencia",
  "risco-de-vida",
]);
export type Sensivel = z.infer<typeof SensivelSchema>;

/**
 * Tipos de pergunta que admitem veredito oracular (sim/não dentro da linguagem do oráculo).
 * O "sentido afirmativo" é o que a pergunta afirma: em "está me traindo?", afirmativo = traição indicada.
 */
export const TipoPerguntaSchema = z.enum([
  "traicao", //               existe traição / outra pessoa?
  "sentimento", //            ainda me ama? sente algo?
  "desejo", //                sente desejo por mim?
  "retorno", //               vai voltar? reconciliação?
  "intencao", //              quais as intenções? (boa intenção = afirmativo)
  "falsidade", //             existe falsidade / mentira?
  "inveja", //                tem inveja de mim?
  "interesse-financeiro", //  existe interesse financeiro?
  "interferencia-espiritual", // há indicação de interferência espiritual (na linguagem da tradição)?
  "termino", //               vai terminar / separar?
  "conquista", //             vou conseguir (emprego, objetivo)?
  "decisao", //               devo aceitar / fazer?
  "prosperidade", //          vai prosperar?
  "orientacao", //            o que preciso saber? (sem veredito)
  "causa", //                 por que…? (sem veredito)
  "caminho", //               qual o meu caminho? (sem veredito)
  "tempo", //                 quando…? (sem veredito; leitura temporal simbólica)
]);
export type TipoPergunta = z.infer<typeof TipoPerguntaSchema>;

export const TIPOS_COM_VEREDITO: TipoPergunta[] = [
  "traicao", "sentimento", "desejo", "retorno", "intencao", "falsidade", "inveja",
  "interesse-financeiro", "interferencia-espiritual", "termino", "conquista", "decisao", "prosperidade",
];

export const VereditoSchema = z.enum([
  "afirmativa", //           simbolicamente afirmativa
  "tendencia-afirmativa",
  "negativa", //             simbolicamente negativa
  "tendencia-negativa",
  "condicional",
  "contraditoria",
  "inconclusiva",
]);
export type Veredito = z.infer<typeof VereditoSchema>;

export const EstiloSchema = z.enum(["direto", "mistico", "profundo"]);
export type Estilo = z.infer<typeof EstiloSchema>;

/** Vocabulário controlado de temas semânticos (para reforço, repetição e contradição). */
export const TEMAS_SEMANTICOS = [
  "amor", "paixao", "desejo", "compromisso", "uniao", "fidelidade", "traicao", "segredo", "mentira", "falsidade",
  "inveja", "rivalidade", "ciume", "seducao", "amizade", "lealdade", "alianca", "familia", "lar", "rua", "externo",
  "passado", "lembranca", "futuro", "renovacao", "transformacao", "ciclo", "repeticao", "vicio", "desgaste", "malicia",
  "engano", "perda", "rompimento", "fim", "separacao", "obstaculo", "atraso", "estagnacao", "conflito", "agressao",
  "corte", "decisao", "justica", "equilibrio", "dinheiro", "prosperidade", "luxo", "material", "trabalho", "comunicacao",
  "mensagem", "documento", "estudo", "intuicao", "emocao", "oculto", "revelacao", "clareza", "luz", "espiritualidade",
  "protecao", "fe", "magia", "feiticaria", "sorte", "caminho", "oportunidade", "abertura", "fechamento", "viagem",
  "mudanca", "estabilidade", "seguranca", "alegria", "beleza", "feminino", "masculino", "poder", "sexualidade",
  "consulente", "terceiro", "solidao", "tristeza", "cura", "esperanca", "liberdade", "aprisionamento",
  "vitoria", "perigo", "ausencia", "surpresa", "confirmacao", "noticia", "intermediario", "doenca-simbolica",
] as const;
export const TemaSemanticoSchema = z.enum(TEMAS_SEMANTICOS);
export type TemaSemantico = z.infer<typeof TemaSemanticoSchema>;
