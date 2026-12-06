import { describe, expect, it } from "vitest";
import { CartaSchema } from "../src/schema/carta";
import { SourceSchema } from "../src/schema/fonte";
import { TiragemSchema } from "../src/schema/tiragem";
import { CamadaUsuarioSchema } from "../src/schema/usuario";
import { validarBase } from "../src/kb/validar";

const fonte = {
  id: "LEN-001",
  tipo: "folheto-historico",
  titulo: "Folheto de teste",
  idioma: "de",
  confiabilidade: "A",
  licenca: "dominio-publico",
  acesso: "lido-integral",
  temas: ["lenormand"],
};

const cartaOk = {
  id: "lenormand-01",
  baralho: "lenormand",
  ordem: 1,
  numero: 1,
  nomes: { principal: { texto: "O Cavaleiro", fontes: ["LEN-001"] } },
  significado_geral: [{ texto: "Texto de teste.", fontes: [{ fonte: "LEN-001", local: "p. 1" }] }],
};

describe("esquemas", () => {
  it("aceita fonte válida e rejeita id fora do padrão", () => {
    expect(SourceSchema.safeParse(fonte).success).toBe(true);
    expect(SourceSchema.safeParse({ ...fonte, id: "X-1" }).success).toBe(false);
  });

  it("exige fonte em todo texto afirmativo", () => {
    expect(CartaSchema.safeParse(cartaOk).success).toBe(true);
    const semFonte = { ...cartaOk, significado_geral: [{ texto: "Sem fonte.", fontes: [] }] };
    expect(CartaSchema.safeParse(semFonte).success).toBe(false);
  });

  it("rejeita campos desconhecidos (evita dado fora do contrato)", () => {
    expect(CartaSchema.safeParse({ ...cartaOk, significado_inventado: "x" }).success).toBe(false);
  });

  it("exige arcano/naipe/posto nas cartas de Marselha", () => {
    const base = { ...cartaOk, id: "marselha-copas-07", baralho: "marselha" };
    expect(CartaSchema.safeParse(base).success).toBe(false);
    expect(CartaSchema.safeParse({ ...base, arcano: "menor", naipe_tarot: "copas", posto: "7" }).success).toBe(true);
  });

  it("valida geometria da tiragem", () => {
    const t = {
      id: "linha-3",
      nome: "Linha de 3",
      baralhos: ["lenormand"],
      origem: "usuario",
      total_cartas: 3,
      grade: { linhas: 1, colunas: 3 },
      posicoes: [
        { indice: 1, rotulo: "1", linha: 0, coluna: 0 },
        { indice: 2, rotulo: "2", linha: 0, coluna: 1 },
        { indice: 3, rotulo: "3", linha: 0, coluna: 2 },
      ],
    };
    expect(TiragemSchema.safeParse(t).success).toBe(true);
    const repetida = { ...t, posicoes: t.posicoes.map((p) => ({ ...p, coluna: 0 })) };
    expect(TiragemSchema.safeParse(repetida).success).toBe(false);
    expect(TiragemSchema.safeParse({ ...t, origem: "fonte" }).success).toBe(false); // fonte exige descrição citada
  });

  it("aceita camada pessoal sem fontes", () => {
    const camada = {
      formato: "cartomancia/camada-usuario",
      versao: 1,
      baralho: "maria-padilha",
      edicao: "Os Mistérios",
      significados: [{ carta: "mp-01", nome: "Nome da carta", geral: "Do livreto", origem: "livreto", referencia: "p. 3" }],
    };
    expect(CamadaUsuarioSchema.safeParse(camada).success).toBe(true);
  });
});

describe("validarBase (referências cruzadas)", () => {
  const deck = { id: "lenormand", nome: "Lenormand", total_cartas: 36, gramatica: "lenormand" };

  it("acusa fonte citada que não está cadastrada", () => {
    const r = validarBase({
      "sources/LEN.json": [],
      "decks/lenormand/deck.json": deck,
      "decks/lenormand/cards.json": [cartaOk],
    });
    expect(r.ok).toBe(false);
    expect(r.problemas.some((p) => p.mensagem.includes("não cadastrada: LEN-001"))).toBe(true);
  });

  it("passa com fonte cadastrada; modo estrito cobra as 36 cartas", () => {
    const arquivos = {
      "sources/LEN.json": [fonte],
      "decks/lenormand/deck.json": deck,
      "decks/lenormand/cards.json": [cartaOk],
    };
    expect(validarBase(arquivos).ok).toBe(true);
    expect(validarBase(arquivos, { strict: true }).ok).toBe(false);
  });

  it("acusa fonte no arquivo de prefixo errado e cartas duplicadas", () => {
    const r = validarBase({
      "sources/MAR.json": [fonte],
      "decks/lenormand/deck.json": deck,
      "decks/lenormand/cards.json": [cartaOk, cartaOk],
    });
    expect(r.problemas.some((p) => p.mensagem.includes("prefixo MAR"))).toBe(true);
    expect(r.problemas.some((p) => p.mensagem.includes("carta duplicada"))).toBe(true);
  });

  it("bloqueia citação literal longa de obra protegida", () => {
    const protegida = { ...fonte, id: "LEN-002", licenca: "protegido", confiabilidade: "B", tipo: "livro" };
    const longa = Array.from({ length: 45 }, (_, i) => `palavra${i}`).join(" ");
    const r = validarBase({
      "sources/LEN.json": [fonte, protegida],
      "decks/lenormand/deck.json": deck,
      "decks/lenormand/cards.json": [
        { ...cartaOk, significado_geral: [{ texto: longa, fontes: ["LEN-002"], modo: "citacao" }] },
      ],
    });
    expect(r.problemas.some((p) => p.mensagem.includes("citação literal de obra protegida"))).toBe(true);
  });
});
