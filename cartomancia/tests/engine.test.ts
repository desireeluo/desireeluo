import { describe, expect, it } from "vitest";
import { idsCanonicos, resolverCarta } from "../src/engine/baralhos";
import { classificarPergunta } from "../src/engine/classify";
import { interpretar } from "../src/engine/leitura";
import {
  cantos, centro, diagonaisDe, distancia, espelhos, grupo, montarLayout, saltosDeCavalo,
} from "../src/engine/layout";
import { paraMarkdown } from "../src/engine/markdown";
import { embaralhar, rngComSemente, rngCripto } from "../src/engine/rng";
import type { Leitura } from "../src/engine/tipos";
import { baseDeTeste } from "./fixtures/base-teste";

const base = baseDeTeste();
const ids36 = idsCanonicos("lenormand");

describe("rng", () => {
  it("mesma semente → mesmo embaralhamento; sementes diferentes → diferentes", () => {
    const a = embaralhar(ids36, rngComSemente("abc"));
    const b = embaralhar(ids36, rngComSemente("abc"));
    const c = embaralhar(ids36, rngComSemente("abd"));
    expect(a).toEqual(b);
    expect(a).not.toEqual(c);
    expect([...a].sort()).toEqual([...ids36].sort());
  });
  it("crypto: inteiros no intervalo e distribuição razoável", () => {
    const rng = rngCripto();
    const cont = new Array(6).fill(0);
    for (let i = 0; i < 6000; i++) cont[rng.inteiro(6)]++;
    for (const n of cont) expect(n).toBeGreaterThan(800);
  });
});

describe("ids canônicos", () => {
  it("36 / 36 / 78 ids únicos", () => {
    for (const [b, n] of [["lenormand", 36], ["maria-padilha", 36], ["marselha", 78]] as const) {
      const ids = idsCanonicos(b);
      expect(ids.length).toBe(n);
      expect(new Set(ids).size).toBe(n);
    }
    expect(idsCanonicos("marselha")[0]).toBe("marselha-maior-00");
    expect(idsCanonicos("marselha")[22]).toBe("marselha-copas-as");
  });
});

describe("geometria", () => {
  const mesa = base.tiragens.get("teste-mesa-4x9")!;
  const l = montarLayout(mesa, ids36.map((id) => ({ id })));
  const cel = (i: number) => l.porIndice.get(i)!;

  it("salto do cavalo a partir do canto (0,0) → posições 12 e 20", () => {
    expect(saltosDeCavalo(l, cel(1)).map((c) => c.indice)).toEqual([12, 20]);
  });
  it("salto do cavalo no meio da grade a partir de (1,4)", () => {
    expect(saltosDeCavalo(l, cel(14)).map((c) => c.indice)).toEqual([3, 7, 21, 25, 31, 33]) // (1,4) → (0,2),(0,6),(2,2),(2,6),(3,3),(3,5);
  });
  it("distância de Chebyshev", () => {
    expect(distancia(cel(1), cel(11))).toBe(1);
    expect(distancia(cel(1), cel(36))).toBe(8);
  });
  it("diagonais a partir de (1,1)", () => {
    const d = diagonaisDe(l, cel(11)).map((x) => x.celulas.map((c) => c.indice));
    expect(d).toEqual([[21, 31, 1], [19, 3]]);
  });
  it("cantos da 4×9", () => {
    expect(cantos(l).map((c) => c.indice)).toEqual([1, 9, 28, 36]);
  });
  it("centro e espelhos do 3×3 e da linha de 5", () => {
    const q = montarLayout(base.tiragens.get("teste-3x3")!, ids36.slice(0, 9).map((id) => ({ id })));
    expect(centro(q)?.indice).toBe(5);
    expect(espelhos(q).map(([a, b]) => [a.indice, b.indice])).toEqual([[1, 3], [4, 6], [7, 9]]);
    const l5 = montarLayout(base.tiragens.get("teste-linha-5")!, ids36.slice(0, 5).map((id) => ({ id })));
    expect(centro(l5)?.indice).toBe(3);
    expect(espelhos(l5).map(([a, b]) => [a.indice, b.indice])).toEqual([[1, 5], [2, 4]]);
  });
  it("4×8+4: grupo destino com 4 cartas", () => {
    const m = montarLayout(base.tiragens.get("teste-mesa-4x8-4")!, ids36.map((id) => ({ id })));
    expect(grupo(m, "destino").map((c) => c.indice)).toEqual([33, 34, 35, 36]);
  });
  it("rejeita carta repetida e quantidade errada", () => {
    const t = base.tiragens.get("teste-linha-3")!;
    expect(() => montarLayout(t, [{ id: "lenormand-01" }, { id: "lenormand-01" }, { id: "lenormand-02" }])).toThrow(/repetida/);
    expect(() => montarLayout(t, [{ id: "lenormand-01" }])).toThrow(/pede 3/);
  });
});

describe("classificação da pergunta", () => {
  const lex = base.lexico!;
  it("identifica tema e evidências", () => {
    expect(classificarPergunta("Meu namorado vai voltar?", lex).tema).toBe("amor");
    expect(classificarPergunta("Vou conseguir o EMPREGO?", lex).tema).toBe("trabalho");
    expect(classificarPergunta("Como está minha vida?", lex).tema).toBe("geral");
  });
  it("alerta de crise", () => {
    expect(classificarPergunta("às vezes eu quero morrer", lex).alertaCrise).toBe(true);
    expect(classificarPergunta("vou morrer de rir", lex).alertaCrise).toBe(false);
  });
});

describe("resolverCarta", () => {
  it("número, id, nome, romano e menor de Marselha", () => {
    expect(resolverCarta(24, "lenormand", base).id).toBe("lenormand-24");
    expect(resolverCarta("24", "lenormand", base).id).toBe("lenormand-24");
    expect(resolverCarta("coração", "lenormand", base).id).toBe("lenormand-24");
    expect(resolverCarta("XIII", "marselha", base).id).toBe("marselha-maior-13");
    expect(resolverCarta("7 de copas", "marselha", base).id).toBe("marselha-copas-07");
    expect(resolverCarta("rei espadas", "marselha", base).id).toBe("marselha-espadas-rei");
  });
  it("ambíguo → candidatos", () => {
    const r = resolverCarta("cigan", "lenormand", base);
    expect(r.id).toBeNull();
    expect(r.candidatos).toEqual(["lenormand-28", "lenormand-29"]);
  });
  it("usa o nome da camada pessoal", () => {
    const camada = { formato: "cartomancia/camada-usuario" as const, versao: 1 as const, baralho: "maria-padilha" as const, significados: [{ carta: "mp-07", nome: "Nome Pessoal", palavras_chave: [], origem: "livreto" as const }], tiragens: [] };
    expect(resolverCarta("nome pessoal", "maria-padilha", base, camada).id).toBe("mp-07");
  });
});

/** Propriedade central: toda frase de origem base/regra é rastreável até uma fonte. */
function verificarRastreabilidade(l: Leitura) {
  for (const s of l.secoes) for (const f of s.frases) {
    if (f.origem === "base" || f.origem === "regra") {
      expect(f.refs.some((r) => r.fontes.length > 0), `sem fonte: ${f.texto}`).toBe(true);
    }
    if (f.origem === "usuario") expect(f.refs.some((r) => r.tipo === "usuario")).toBe(true);
  }
}

describe("interpretar", () => {
  it("Lenormand físico: posições, combinação atestada e composição por regra", () => {
    const l = interpretar({ baralho: "lenormand", tiragem: "teste-linha-3", cartas: [1, "coração", 25], pergunta: "meu namorado vai voltar?" }, base);
    expect(l.modo).toBe("fisico");
    expect(l.tema).toBe("amor");
    expect(l.cartas.map((c) => c.carta)).toEqual(["lenormand-01", "lenormand-24", "lenormand-25"]);
    const comb = l.secoes.find((s) => s.id === "combinacoes")!;
    expect(comb.frases[0]!.origem).toBe("regra"); // Cavaleiro + Coração: composta
    expect(comb.frases[0]!.texto).toContain("núcleo");
    expect(comb.frases[1]!.origem).toBe("base"); // Coração + Anel: atestada
    expect(comb.frases[1]!.texto).toContain("combinação atestada");
    const cartas = l.secoes.find((s) => s.id === "cartas")!;
    expect(cartas.frases.some((f) => f.texto.includes("amor no Coração"))).toBe(true); // tema amor
    expect(l.lacunas.some((x) => x.includes('tema "amor"'))).toBe(true); // Cavaleiro sem tema amor
    verificarRastreabilidade(l);
  });

  it("sorteio digital é determinístico com semente", () => {
    const p = { baralho: "lenormand" as const, tiragem: "teste-mesa-4x9", semente: "s1", significador: 29 };
    const a = interpretar(p, base), b = interpretar(p, base);
    expect(a).toEqual(b);
    expect(new Set(a.cartas.map((c) => c.carta)).size).toBe(36);
    const mesa = a.secoes.find((s) => s.id === "mesa-real")!;
    expect(mesa.frases.filter((f) => f.texto.startsWith("Casa ")).length).toBe(36);
    expect(mesa.frases.some((f) => f.texto.startsWith("Perto do significador"))).toBe(true);
    expect(mesa.frases.some((f) => f.texto.startsWith("Salto do cavalo"))).toBe(true);
    verificarRastreabilidade(a);
  });

  it("sem semente gera e registra uma", () => {
    const l = interpretar({ baralho: "lenormand", tiragem: "teste-linha-3" }, base);
    expect(l.semente).toMatch(/^[a-z0-9]{12}$/);
    const repetida = interpretar({ baralho: "lenormand", tiragem: "teste-linha-3", semente: l.semente }, base);
    expect(repetida.cartas).toEqual(l.cartas);
  });

  it("Mesa Real sem significador registra lacuna em vez de inventar", () => {
    const l = interpretar({ baralho: "lenormand", tiragem: "teste-mesa-4x9", semente: "x" }, base);
    expect(l.lacunas.some((x) => x.includes("significador"))).toBe(true);
  });

  it("Maria Padilha: Meus significados têm precedência; sem eles, aviso + lacunas", () => {
    const sem = interpretar({ baralho: "maria-padilha", tiragem: "teste-linha-3", cartas: [1, 2, 3] }, base);
    expect(sem.avisos.some((a) => a.includes("Meus significados"))).toBe(true);
    expect(sem.lacunas.length).toBe(3);
    expect(sem.cartas[0]!.nome).toBe("Carta 1");

    const camada = {
      formato: "cartomancia/camada-usuario" as const, versao: 1 as const, baralho: "maria-padilha" as const, tiragens: [],
      significados: [{ carta: "mp-01", nome: "Primeira", geral: "texto do livreto", amor: "amor do livreto", palavras_chave: [], origem: "livreto" as const, referencia: "p. 3" }],
    };
    const com = interpretar({ baralho: "maria-padilha", tiragem: "teste-linha-3", cartas: [1, 2, 3], tema: "amor", camada }, base);
    const f = com.secoes.find((s) => s.id === "cartas")!.frases.find((x) => x.origem === "usuario")!;
    expect(f.texto).toContain("amor do livreto");
    expect(com.cartas[0]!.nome).toBe("Primeira");
    verificarRastreabilidade(com);
  });

  it("Marselha: invertida só quando o baralho declara e há texto com fonte", () => {
    const l = interpretar({ baralho: "marselha", tiragem: "teste-linha-3", cartas: [{ carta: "XIII", invertida: true }, 1, 2] }, base);
    expect(l.cartas[0]!.invertida).toBe(true);
    expect(l.secoes.find((s) => s.id === "cartas")!.frases.some((f) => f.texto.includes("invertido XIII"))).toBe(true);
  });

  it("alerta de crise vem antes de tudo", () => {
    const l = interpretar({ baralho: "lenormand", tiragem: "teste-linha-3", cartas: [1, 2, 3], pergunta: "quero morrer, vai melhorar?" }, base);
    expect(l.alertaCrise).toBe(true);
    expect(l.avisos[0]).toContain("188");
  });

  it("erro claro para carta desconhecida", () => {
    expect(() => interpretar({ baralho: "lenormand", tiragem: "teste-linha-3", cartas: [1, 2, "xyz"] }, base)).toThrow(/Posição 3/);
  });

  it("markdown inclui fontes", () => {
    const l = interpretar({ baralho: "lenormand", tiragem: "teste-linha-3", cartas: [1, 24, 25] }, base);
    const md = paraMarkdown(l, base);
    expect(md).toContain("GER-999");
    expect(md).toContain("## Fontes citadas");
  });
});
