/**
 * Base FICTÍCIA para testar o motor. Textos marcados "[teste]" — nada aqui é conteúdo real.
 * Fonte fictícia GER-999 só existe neste fixture.
 */
import { validarBase } from "../../src/kb/validar";
import type { BaseDeConhecimento } from "../../src/kb/tipos";

const F = ["GER-999"];
const fonte = {
  id: "GER-999", tipo: "outro", titulo: "Fonte fictícia de teste", idioma: "pt",
  confiabilidade: "C", licenca: "desconhecida", acesso: "lido-integral", temas: ["teste"],
};
const tc = (texto: string) => [{ texto: `[teste] ${texto}`, fontes: F }];

function cartaLenormand(n: number, nome: string, extra: Record<string, unknown> = {}) {
  const id = `lenormand-${String(n).padStart(2, "0")}`;
  return {
    id, baralho: "lenormand", ordem: n, numero: n,
    nomes: { principal: { texto: nome, fontes: F }, variantes: [] },
    palavras_chave: [{ termo: `chave-${n}a`, fontes: F }, { termo: `chave-${n}b`, fontes: F }],
    significado_geral: tc(`geral ${nome}`),
    lenormand: {
      como_nucleo: tc(`núcleo ${nome}`), como_modificador: tc(`modificador ${nome}`),
      como_casa: tc(`casa ${nome}`), tempo: [], carta_tema_de: n === 24 ? [{ tema: "amor", fontes: F }] : [],
    },
    ...extra,
  };
}

const nomes: Record<number, string> = { 1: "O Cavaleiro", 2: "O Trevo", 24: "O Coração", 25: "O Anel", 28: "O Cigano", 29: "A Cigana" };
const cartasLen = Array.from({ length: 36 }, (_, i) => cartaLenormand(i + 1, nomes[i + 1] ?? `Carta Teste ${i + 1}`,
  i + 1 === 24 ? { temas: { amor: tc("amor no Coração") } } : {}));

function grade(id: string, linhas: number, colunas: number, regras: string[], total = linhas * colunas, extra: (i: number) => Record<string, unknown> = () => ({})) {
  const posicoes = Array.from({ length: total }, (_, i) => ({
    indice: i + 1, rotulo: `Posição ${i + 1}`, linha: Math.floor(i / colunas), coluna: i % colunas, ...extra(i),
  }));
  return { id, nome: id, baralhos: ["lenormand", "marselha", "maria-padilha"], origem: "fonte", descricao: tc(id), total_cartas: total, grade: { linhas, colunas }, posicoes, regras: regras.map((r) => ({ regra: r, fontes: F })) };
}

const linha3 = {
  ...grade("teste-linha-3", 1, 3, ["pares-adjacentes", "centro", "posicional"]),
  posicoes: [1, 2, 3].map((i) => ({ indice: i, rotulo: ["Passado", "Presente", "Futuro"][i - 1], linha: 0, coluna: i - 1, significado: tc(`posição ${i}`) })),
};
const linha5 = grade("teste-linha-5", 1, 5, ["pares-adjacentes", "centro", "espelho"]);
const quadrado = grade("teste-3x3", 3, 3, ["centro", "linhas", "colunas", "diagonais", "cantos", "espelho"]);
const mesa = grade("teste-mesa-4x9", 4, 9, ["casas", "perto-longe", "cavalo", "diagonais", "carta-tema", "cantos"]);
// 4×8+4: 32 cartas em 4 linhas de 8 + 4 "destino" na 5ª linha (colunas 2..5)
const mesa848 = {
  ...grade("teste-mesa-4x8-4", 5, 8, ["casas", "cartas-destino"], 36),
  posicoes: Array.from({ length: 36 }, (_, i) => i < 32
    ? { indice: i + 1, rotulo: `Posição ${i + 1}`, linha: Math.floor(i / 8), coluna: i % 8 }
    : { indice: i + 1, rotulo: `Destino ${i - 31}`, linha: 4, coluna: 2 + (i - 32), grupo: "destino" }),
};

export const arquivosDeTeste = {
  "sources/GER.json": [fonte],
  "decks/lenormand/deck.json": { id: "lenormand", nome: "Lenormand (teste)", total_cartas: 36, gramatica: "lenormand" },
  "decks/lenormand/cards.json": cartasLen,
  "decks/lenormand/combinations.json": [
    { baralho: "lenormand", cartas: ["lenormand-24", "lenormand-25"], ordem_importa: false, significado: tc("combinação atestada Coração+Anel") },
  ],
  "decks/lenormand/techniques.json": [
    { id: "pares", nome: "Pares", baralhos: ["lenormand"], descricao: tc("pares") },
    { id: "perto-longe", nome: "Perto/longe", baralhos: ["lenormand"], descricao: tc("perto"), parametros: [{ nome: "raio_perto", valor: 1, fontes: F }] },
  ],
  "decks/marselha/deck.json": { id: "marselha", nome: "Marselha (teste)", total_cartas: 78, gramatica: "marselha", invertidas: { usar: true, fontes: F } },
  "decks/marselha/cards.json": [
    { id: "marselha-maior-13", baralho: "marselha", ordem: 14, numero: 13, arcano: "maior",
      nomes: { principal: { texto: "Arcano XIII", fontes: F } }, significado_geral: tc("direito XIII"), invertida: tc("invertido XIII") },
  ],
  "decks/maria-padilha/deck.json": { id: "maria-padilha", nome: "Maria Padilha (teste)", total_cartas: 36, gramatica: "maria-padilha" },
  "spreads/teste-linha-3.json": linha3,
  "spreads/teste-linha-5.json": linha5,
  "spreads/teste-3x3.json": quadrado,
  "spreads/teste-mesa-4x9.json": mesa,
  "spreads/teste-mesa-4x8-4.json": mesa848,
  "lexico/temas.json": {
    versao: 1,
    temas: [
      { tema: "amor", termos: ["namor*", "amor*", "voltar"] },
      { tema: "trabalho", termos: ["emprego*", "trabalh*"] },
    ],
    alerta_crise: ["quero morrer", "suicid*"],
  },
};

export function baseDeTeste(): BaseDeConhecimento {
  const r = validarBase(arquivosDeTeste);
  const erros = r.problemas.filter((p) => p.nivel === "erro");
  if (erros.length) throw new Error("fixture inválido:\n" + erros.map((e) => `[${e.arquivo}] ${e.mensagem}`).join("\n"));
  return r.base;
}
