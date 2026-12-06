import { normalizarCitacao } from "../schema/comum";
import type { BaseDeConhecimento } from "../kb/tipos";
import type { Frase, Leitura } from "./tipos";

function marcaOrigem(f: Frase): string {
  const fontes = [...new Set(f.refs.flatMap((r) => r.fontes.map((c) => {
    const n = normalizarCitacao(c);
    return n.local ? `${n.fonte} ${n.local}` : n.fonte;
  })))];
  if (f.origem === "usuario") return " _[Meus significados]_";
  const regra = f.origem === "regra" ? "regra documentada; " : "";
  return fontes.length ? ` _[${regra}${fontes.join("; ")}]_` : "";
}

/** Leitura → Markdown (para CLI, cópia e exportação). */
export function paraMarkdown(l: Leitura, base?: BaseDeConhecimento, opcoes: { fontes?: boolean } = {}): string {
  const comFontes = opcoes.fontes ?? true;
  let md = `# Leitura — ${l.tiragem.nome}\n\n`;
  md += `Modo: ${l.modo === "fisico" ? "tiragem física" : `sorteio digital (semente \`${l.semente}\`)`}\n\n`;
  for (const a of l.avisos) md += `> ${a}\n>\n`;
  md += "\n";
  for (const s of l.secoes) {
    md += `## ${s.titulo}\n\n`;
    for (const f of s.frases) md += `- ${f.texto}${comFontes ? marcaOrigem(f) : ""}\n`;
    md += "\n";
  }
  if (comFontes && base) {
    const ids = new Set<string>();
    for (const s of l.secoes) for (const f of s.frases) for (const r of f.refs) for (const c of r.fontes) ids.add(normalizarCitacao(c).fonte);
    if (ids.size) {
      md += "## Fontes citadas\n\n";
      for (const id of [...ids].sort()) {
        const f = base.fontes.get(id);
        md += f ? `- **${id}** — ${f.autores.join("; ")}${f.autores.length ? ". " : ""}${f.titulo}${f.ano ? ` (${f.ano})` : ""}. Confiabilidade ${f.confiabilidade}.\n` : `- **${id}**\n`;
      }
    }
  }
  return md;
}
