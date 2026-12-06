import { describe, expect, it } from "vitest";
import { lerArquivosDaBase } from "../src/kb/disco";
import { validarBase } from "../src/kb/validar";

/** Integridade da base real em kb/. Cresce a cada fase (contagens exatas entram quando a enciclopédia fechar). */
describe("base de conhecimento real (kb/)", () => {
  const rel = validarBase(lerArquivosDaBase());

  it("não tem erros de esquema nem referências quebradas", () => {
    const erros = rel.problemas.filter((p) => p.nivel === "erro");
    expect(erros, erros.map((e) => `[${e.arquivo}] ${e.mensagem}`).join("\n")).toEqual([]);
  });

  it("declara os três baralhos com os totais corretos", () => {
    expect(rel.base.baralhos.get("maria-padilha")?.total_cartas).toBe(36);
    expect(rel.base.baralhos.get("lenormand")?.total_cartas).toBe(36);
    expect(rel.base.baralhos.get("marselha")?.total_cartas).toBe(78);
  });

  it("tem léxico de temas com alerta de crise", () => {
    expect(rel.base.lexico?.alerta_crise.length).toBeGreaterThan(0);
  });
});
