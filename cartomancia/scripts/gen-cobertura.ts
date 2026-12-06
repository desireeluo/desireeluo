/** Gera docs/COBERTURA.md: cobertura real da base interpretativa, por natureza do conteúdo. */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { lerArquivosDaBase } from "../src/kb/disco";
import { validarBase } from "../src/kb/validar";
import { AMBITOS, type Interp } from "../src/schema/mp/base";
import type { CartaMP } from "../src/schema/mp/carta";

const { base } = validarBase(lerArquivosDaBase());
const cartas = [...base.cartas.values()].sort((a, b) => a.numero - b.numero);
const contaNat = (lista: Interp[][]) => {
  const n: Record<string, number> = {};
  for (const l of lista) for (const i of l) n[i.natureza] = (n[i.natureza] ?? 0) + 1;
  return n;
};
const fmt = (n: Record<string, number>) => Object.entries(n).map(([k, v]) => `${k}: ${v}`).join(" · ") || "—";
const pct = (a: number, b: number) => `${a}/${b} (${b ? Math.round((100 * a) / b) : 0}%)`;

const camposFicha: [string, (c: CartaMP) => Interp[]][] = [
  ["simbologia_central", (c) => c.simbologia_central],
  ["significados_complementares", (c) => c.significados_complementares],
  ["descricao_visual", (c) => c.descricao_visual],
  ["aspectos (5)", (c) => Object.values(c.aspectos).flat()],
  ["funcoes (7)", (c) => Object.values(c.funcoes).flat()],
  ["temporal", (c) => c.temporal],
  ["limitacoes", (c) => c.limitacoes],
  ["erros_comuns", (c) => c.erros_comuns],
];
let md = `# COBERTURA da base interpretativa

> Gerado por \`npm run cobertura\`. Mede o que existe na base pública (\`kb/mp\`). O conteúdo do manual da
> usuária fica na camada privada importada no aparelho e **não** é contado aqui.
> "sistema" = expansão simbólica autoral do app; "fonte"/"tradicao" = documentado com fonte.

## Fichas das cartas: ${pct(cartas.length, 36)}

| campo | cartas com conteúdo | por natureza |
|---|---|---|
`;
for (const [nome, f] of camposFicha) {
  md += `| ${nome} | ${pct(cartas.filter((c) => f(c).length > 0).length, 36)} | ${fmt(contaNat(cartas.map(f)))} |\n`;
}
const celAmb = cartas.reduce((s, c) => s + AMBITOS.filter((a) => c.ambitos[a].length > 0).length, 0);
const celPos = cartas.reduce((s, c) => s + ["1", "2", "3", "4", "5", "6", "7", "8", "9"].filter((p) => (c.posicoes[p] ?? []).length > 0).length, 0);
md += `
## Âmbitos (36 cartas × 30 âmbitos = 1080): ${pct(celAmb, 1080)}
Por natureza: ${fmt(contaNat(cartas.flatMap((c) => AMBITOS.map((a) => c.ambitos[a]))))}

## Carta × posição (36 × 9 = 324): ${pct(celPos, 324)}
Por natureza: ${fmt(contaNat(cartas.flatMap((c) => Object.values(c.posicoes))))}

## Carta × posição × âmbito (9.720)
Composicional: texto da carta no âmbito × função da posição adaptada ao âmbito (métodos com adaptação:
${[...base.metodos.values()].map((m) => `${m.nome} — ${Object.keys(m.adaptacoes).length}/30 âmbitos adaptados`).join("; ") || "nenhum"}).
Relações compostas disponíveis: ${pct(Math.min(celAmb, 1080) * 9, 9720)} (exige âmbito da carta preenchido).

## Pares (630 não ordenados): ${pct(base.pares.size, 630)} curados
Os pares sem entrada curada são compostos pelo motor a partir da semântica das cartas e rotulados como
"composição por regra do sistema". Direcionais (ordem importa) curados: ${[...base.pares.values()].filter((p) => p.direcional).length}.
Por natureza (principal): ${fmt(contaNat([...base.pares.values()].map((p) => [p.principal])))}

## Tríades (7.140): regras de padrão = ${base.triades.length}; demais tríades analisadas por regra semântica genérica.

## Métodos de 9 cartas
${[...base.metodos.values()].map((m) => `- ${m.nome} — estatuto **${m.estatuto}**, sustentação ${m.sustentacao}`).join("\n") || "- nenhum"}

## Devocional
- Orações: ${base.oracoes.length} (${fmt(base.oracoes.reduce((n, o) => ({ ...n, [o.natureza]: (n[o.natureza] ?? 0) + 1 }), {} as Record<string, number>))})
- Práticas: ${base.praticas.length} (${fmt(base.praticas.reduce((n, o) => ({ ...n, [o.natureza]: (n[o.natureza] ?? 0) + 1 }), {} as Record<string, number>))})
- Modelos de frase: ${base.frases.length}
- Entradas espirituais/históricas: ${base.espiritual.length}

## Fontes: ${base.fontes.size}
`;
writeFileSync(fileURLToPath(new URL("../docs/COBERTURA.md", import.meta.url)), md);
console.log("docs/COBERTURA.md gerado.");
