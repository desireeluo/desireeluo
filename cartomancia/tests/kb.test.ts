import { describe, expect, it } from "vitest";
import { lerArquivosDaBase } from "../src/kb/disco";
import { validarBase } from "../src/kb/validar";
import { CartaMPSchema } from "../src/schema/mp/carta";
import { InterpSchema } from "../src/schema/mp/base";
import { PraticaSchema } from "../src/schema/mp/devocional";

const arquivos = lerArquivosDaBase();

describe("base real (kb/)", () => {
  it("valida sem erros", () => {
    const r = validarBase(arquivos);
    expect(r.problemas.filter((p) => p.nivel === "erro")).toEqual([]);
  });
  it("lista oficial: 36 cartas na ordem da usuária", () => {
    const { base } = validarBase(arquivos);
    expect(base.baralho?.cartas).toHaveLength(36);
    expect(base.baralho?.cartas[30]).toMatchObject({ id: "mp-31", nome: "Malandro" });
    expect(base.baralho?.cartas[25]).toMatchObject({ id: "mp-26", nome: "Perfil de uma Mulher" });
    expect(base.ambitos.size).toBe(30);
  });
});

describe("regras de proveniência", () => {
  it("expansão do sistema exige base_em e sustentação sem-documentacao", () => {
    expect(InterpSchema.safeParse({ texto: "x", natureza: "sistema", sustentacao: "forte" }).success).toBe(false);
    expect(InterpSchema.safeParse({ texto: "x", natureza: "sistema", sustentacao: "sem-documentacao" }).success).toBe(false);
    expect(InterpSchema.safeParse({ texto: "x", natureza: "sistema", sustentacao: "sem-documentacao", base_em: "símbolo" }).success).toBe(true);
  });
  it("fonte/tradição exigem fontes; tradição exige escola", () => {
    expect(InterpSchema.safeParse({ texto: "x", natureza: "fonte", sustentacao: "fraca" }).success).toBe(false);
    expect(InterpSchema.safeParse({ texto: "x", natureza: "tradicao", sustentacao: "fraca", fontes: ["MP-001"] }).success).toBe(false);
  });
  it("conteúdo do manual no repositório público é erro", () => {
    const r = validarBase({
      ...arquivos,
      "mp/regras/triades.json": [
        { id: "t", descricao: "d", quando: { cartas: ["mp-01"] }, efeito: "padrao", leitura: { texto: "x", natureza: "manual", sustentacao: "manual" } },
      ],
    });
    expect(r.ok).toBe(false);
    expect(r.problemas.some((p) => p.mensagem.includes('natureza "manual"'))).toBe(true);
  });
  it("nome de carta diferente da lista oficial é erro; fonte inexistente é erro", () => {
    const ficha = (nome: string, fonte?: string) => ({
      id: "mp-01", numero: 1, nome,
      aspectos: {}, funcoes: {}, ambitos: {}, posicoes: {},
      simbologia_central: fonte ? [{ texto: "x", natureza: "fonte", sustentacao: "fraca", fontes: [fonte] }] : [],
      semantica: { temas: ["clareza"], polaridade: 1, papeis: ["objeto"], natureza: "sistema", sustentacao: "sem-documentacao", base_em: "teste" },
    });
    const parsed = CartaMPSchema.safeParse(ficha("Cristais"));
    expect(parsed.success, JSON.stringify(parsed.error?.issues)).toBe(true);
    const r1 = validarBase({ ...arquivos, "mp/cartas/mp-01.json": ficha("Cristal") });
    expect(r1.problemas.some((p) => p.nivel === "erro" && p.mensagem.includes("lista oficial"))).toBe(true);
    const r2 = validarBase({ ...arquivos, "mp/cartas/mp-01.json": ficha("Cristais", "MP-999") });
    expect(r2.problemas.some((p) => p.nivel === "erro" && p.mensagem.includes("MP-999"))).toBe(true);
  });
  it("prática com fogo exige alternativa sem fogo", () => {
    const p = {
      id: "p", nome: "n", categoria: "gratidao", natureza: "autoral", objetivo: "o", relacao_simbolica: "r", temas: ["fe"],
      materiais: ["m"], preparacao: ["p"], passos: ["a", "b"], duracao: "5 min", seguranca: ["s"], usa_fogo: true, usa_fumaca: false,
    };
    expect(PraticaSchema.safeParse(p).success).toBe(false);
    expect(PraticaSchema.safeParse({ ...p, alternativa_sem_fogo: "luz elétrica" }).success).toBe(true);
  });
});
