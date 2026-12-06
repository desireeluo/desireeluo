/** Gera research/LACUNAS.md: o que ainda não tem fonte, por baralho e por carta. */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { lerArquivosDaBase } from "../src/kb/disco";
import { lacunasDaCarta, validarBase } from "../src/kb/validar";

const { base } = validarBase(lerArquivosDaBase());
let md = `# LACUNAS — o que ainda não tem fonte

> Arquivo **gerado** por \`npm run lacunas\`. Uma lacuna é um campo que a pesquisa não conseguiu sustentar
> com fonte. O motor simplesmente não usa campos ausentes; nada é preenchido por suposição.

`;
let total = 0;
for (const [id, baralho] of base.baralhos) {
  const cartas = base.cartasPorBaralho.get(id) ?? [];
  md += `## ${baralho.nome} — ${cartas.length}/${baralho.total_cartas} cartas cadastradas\n\n`;
  if (baralho.lacunas.length) md += `Baralho: ${baralho.lacunas.map((l) => `\`${l}\``).join(", ")}\n\n`;
  if (cartas.length < baralho.total_cartas) {
    md += `- **${baralho.total_cartas - cartas.length} cartas sem cadastro**\n`;
    total += baralho.total_cartas - cartas.length;
  }
  const contagem = new Map<string, number>();
  for (const c of cartas) {
    const l = lacunasDaCarta(c);
    l.forEach((campo) => contagem.set(campo, (contagem.get(campo) ?? 0) + 1));
    if (l.length) {
      md += `- ${c.nomes.principal.texto} (\`${c.id}\`): ${l.map((x) => `\`${x}\``).join(", ")}\n`;
      total += l.length;
    }
  }
  if (contagem.size) {
    md += `\nResumo por campo: ${[...contagem].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} (${v})`).join(" · ")}\n`;
  }
  md += "\n";
}
md += `---\nTotal de lacunas: **${total}**\n`;
writeFileSync(fileURLToPath(new URL("../research/LACUNAS.md", import.meta.url)), md);
console.log(`research/LACUNAS.md gerado: ${total} lacunas.`);
