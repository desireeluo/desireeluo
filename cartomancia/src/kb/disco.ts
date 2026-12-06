import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { ArquivosBrutos } from "./tipos";

/** Pasta kb/ do projeto (Node apenas). */
export const KB_DIR = fileURLToPath(new URL("../../kb", import.meta.url));

/** Lê todos os .json de kb/ (recursivo) → mapa caminho-relativo → conteúdo. */
export function lerArquivosDaBase(dir: string = KB_DIR): ArquivosBrutos {
  const out: ArquivosBrutos = {};
  const andar = (d: string) => {
    for (const nome of readdirSync(d)) {
      const p = join(d, nome);
      if (statSync(p).isDirectory()) andar(p);
      else if (nome.endsWith(".json")) {
        const rel = relative(dir, p).split(sep).join("/");
        try {
          out[rel] = JSON.parse(readFileSync(p, "utf8"));
        } catch (e) {
          throw new Error(`JSON inválido em kb/${rel}: ${(e as Error).message}`);
        }
      }
    }
  };
  andar(dir);
  return out;
}
