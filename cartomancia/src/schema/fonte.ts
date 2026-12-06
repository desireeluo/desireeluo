import { z } from "zod";
import { SourceIdSchema } from "./comum";

/**
 * Registro de fonte. Um arquivo por prefixo em kb/sources/<PREFIXO>.json.
 *
 * `acesso` registra com honestidade COMO a fonte foi consultada: uma informação vista só no
 * trecho de um resultado de busca não tem o mesmo peso de um texto lido por inteiro.
 */
export const SourceSchema = z
  .object({
    id: SourceIdSchema,
    tipo: z.enum([
      "livro",
      "capitulo",
      "artigo",
      "tese",
      "site",
      "enciclopedia",
      "folheto-historico",
      "baralho",
      "manual-de-baralho",
      "manuscrito",
      "imagem",
      "outro",
    ]),
    titulo: z.string().min(1),
    autores: z.array(z.string().min(1)).default([]),
    /** Ano ou faixa ("c.1799", "1888", "2013"). */
    ano: z.string().optional(),
    editora: z.string().optional(),
    /** Obra maior (livro do capítulo, periódico do artigo, site da página). */
    em: z.string().optional(),
    url: z.url().optional(),
    isbn: z.string().optional(),
    idioma: z.string().min(2),
    /** A = primária/histórica ou acadêmica revisada; B = livro/estudo publicado; C = site de praticante, comercial, blog. */
    confiabilidade: z.enum(["A", "B", "C"]),
    licenca: z.enum(["dominio-publico", "protegido", "livre-cc", "desconhecida"]),
    acesso: z.enum([
      "lido-integral",
      "lido-parcial",
      "apenas-trecho-de-busca",
      "referencia-indireta",
    ]),
    /** AAAA-MM-DD */
    acessado_em: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    temas: z.array(z.string().min(1)).min(1),
    notas: z.string().optional(),
  })
  .strict();

export type Source = z.infer<typeof SourceSchema>;

export const SourceFileSchema = z.array(SourceSchema);
