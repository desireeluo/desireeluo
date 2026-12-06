/** Gera SOURCES.md a partir de kb/sources/*.json (fonte única da verdade). */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { lerArquivosDaBase } from "../src/kb/disco";
import { coletarCitacoes, validarBase } from "../src/kb/validar";
import { normalizarCitacao } from "../src/schema/comum";
import type { Source } from "../src/schema/fonte";

const arquivos = lerArquivosDaBase();
const { base } = validarBase(arquivos);
const usos = new Map<string, number>();
for (const [caminho, dado] of Object.entries(arquivos)) {
  if (caminho.startsWith("sources/")) continue;
  for (const c of coletarCitacoes(dado)) {
    const id = normalizarCitacao(c).fonte;
    usos.set(id, (usos.get(id) ?? 0) + 1);
  }
}

const GRUPOS: Record<string, string> = {
  GER: "Geral (história das cartas, cartomancia)",
  MP: "Baralho de Maria Padilha (edição Os Mistérios) e Maria Padilha",
  LEN: "Petit Lenormand / Baralho Cigano",
  MAR: "Tarô de Marselha",
  ESP: "Orações, rituais e tradições espirituais",
};
const ACESSO: Record<Source["acesso"], string> = {
  "lido-integral": "lido na íntegra",
  "lido-parcial": "lido em parte",
  "apenas-trecho-de-busca": "só trecho de resultado de busca",
  "referencia-indireta": "citado por outra fonte (não consultado)",
};
const LICENCA: Record<Source["licenca"], string> = {
  "dominio-publico": "domínio público",
  protegido: "protegido",
  "livre-cc": "licença livre",
  desconhecida: "licença desconhecida",
};

function ref(f: Source): string {
  const partes = [
    f.autores.length ? f.autores.join("; ") : null,
    f.ano ? `(${f.ano})` : null,
    `*${f.titulo}*`,
    f.em ? `In: ${f.em}` : null,
    f.editora ?? null,
    f.isbn ? `ISBN ${f.isbn}` : null,
  ].filter(Boolean);
  const url = f.url ? ` <${f.url}>` : "";
  return partes.join(". ") + url;
}

let md = `# SOURCES — bibliografia do projeto

> Arquivo **gerado** por \`npm run sources:md\` a partir de \`kb/sources/*.json\`. Não edite à mão.

Confiabilidade: **A** = fonte primária/histórica ou acadêmica revisada · **B** = livro ou estudo publicado ·
**C** = site de praticante, comercial ou blog. A coluna "consulta" diz como a fonte foi efetivamente lida.

`;
const fontes = [...base.fontes.values()];
for (const [prefixo, titulo] of Object.entries(GRUPOS)) {
  const grupo = fontes.filter((f) => f.id.startsWith(`${prefixo}-`)).sort((a, b) => a.id.localeCompare(b.id));
  md += `## ${titulo}\n\n`;
  if (!grupo.length) {
    md += "_Nenhuma fonte cadastrada ainda._\n\n";
    continue;
  }
  md += "| id | referência | conf. | licença | consulta | usos |\n|---|---|---|---|---|---|\n";
  for (const f of grupo) {
    const consulta = ACESSO[f.acesso] + (f.acessado_em ? ` em ${f.acessado_em}` : "");
    md += `| ${f.id} | ${ref(f).replace(/\|/g, "\\|")} | ${f.confiabilidade} | ${LICENCA[f.licenca]} | ${consulta} | ${usos.get(f.id) ?? 0} |\n`;
  }
  md += "\n";
}
const destino = fileURLToPath(new URL("../SOURCES.md", import.meta.url));
writeFileSync(destino, md);
console.log(`SOURCES.md gerado: ${fontes.length} fontes.`);
