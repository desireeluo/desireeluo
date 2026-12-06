import { describe, expect, it } from "vitest";
import { lerArquivosDaBase } from "../src/kb/disco";
import { validarBase } from "../src/kb/validar";
import { casaPadrao, classificarPergunta, normalizar } from "../src/engine/classify";

const { base } = validarBase(lerArquivosDaBase());
const lexico = base.lexico!;
const ambitos = base.ambitos.values();
const cls = (p: string) => classificarPergunta(p, lexico, base.ambitos.values());

describe("normalizar / casaPadrao", () => {
  it("remove acentos e pontuação", () => expect(normalizar("Ele está me TRAINDO?!")).toBe("ele esta me traindo"));
  it("radical, token e expressão", () => {
    const t = "ele esta me traindo com outra mulher";
    const tk = t.split(" ");
    expect(casaPadrao("trai*", t, tk)).toBe(true);
    expect(casaPadrao("trai", t, tk)).toBe(false);
    expect(casaPadrao("outra mulher", t, tk)).toBe(true);
    expect(casaPadrao("outra mul*", t, tk)).toBe(true);
  });
});

describe("classificarPergunta", () => {
  it("caso obrigatório: casamento, orientação", () => {
    const c = cls("O que devo saber em relação ao meu casamento?");
    expect(c.ambito).toBe("casamento");
    expect(c.tipo).toBe("orientacao");
    expect(c.natureza).toBe("orientacao");
    expect(c.pessoa).toBe("conjuge");
    expect(c.alertaCrise).toBe(false);
  });
  it("traição dentro do casamento: âmbito da relação, fidelidade secundária, assunto sensível", () => {
    const c = cls("Meu marido está me traindo?");
    expect(c.tipo).toBe("traicao");
    expect(c.ambito).toBe("fidelidade");
    expect(c.sensiveis).toContain("acusacao-infidelidade");
    const d = cls("No meu casamento, existe outra mulher?");
    expect(d.tipo).toBe("traicao");
    expect(["casamento", "fidelidade"]).toContain(d.ambito);
    expect([d.ambito, d.ambitoSecundario]).toContain("fidelidade");
  });
  it("retorno, ex", () => {
    const c = cls("Meu ex vai voltar?");
    expect(c.tipo).toBe("retorno");
    expect(c.pessoa).toBe("ex");
    expect(["reconciliacao", "ex"]).toContain(c.ambito);
  });
  it("profissional, financeira, familiar, espiritual, pessoal", () => {
    expect(cls("Vou conseguir a vaga nesse emprego?").ambito).toBe("trabalho");
    expect(cls("Vou conseguir a vaga nesse emprego?").tipo).toBe("conquista");
    expect(cls("Como fica minha vida financeira, vou sair das dívidas?").ambito).toBe("dinheiro");
    expect(cls("Minha sogra tem inveja de mim?").ambito).toBe("familia");
    expect(cls("Minha sogra tem inveja de mim?").tipo).toBe("inveja");
    expect(cls("Fizeram algum trabalho espiritual contra mim?").tipo).toBe("interferencia-espiritual");
    expect(cls("Devo aceitar a proposta?").tipo).toBe("decisao");
  });
  it("sem termos: orientação geral, marcada como incerta", () => {
    const c = cls("Fale comigo, cartas.");
    expect(c.ambito).toBe("orientacao-geral");
    expect(c.ambitoIncerto).toBe(true);
  });
  it("crise e violência são detectadas", () => {
    expect(cls("Não quero mais viver, ele vai voltar?").alertaCrise).toBe(true);
    expect(cls("Ele me bate, devo ficar?").sensiveis).toContain("violencia");
  });
  it("evidências auditáveis", () => {
    const c = cls("Meu marido está me traindo?");
    expect(c.evidencias.tipos.traicao).toContain("trai*");
    expect(ambitos).toBeDefined();
  });
});
