/**
 * Leitura pelo terminal.
 *
 *   npm run leitura -- --baralho lenormand --tiragem <id> --cartas "1, coração, 25" [--pergunta "..."]
 *   npm run leitura -- --baralho marselha --tiragem <id> --semente abc --invertidas
 *   npm run leitura -- --baralho maria-padilha --tiragem <id> --cartas 3,7,12 --camada private/meus-significados.json
 *   npm run leitura -- --listar
 *
 * Cartas: separadas por vírgula; sufixo "^" marca invertida (ex.: "XIII^"). Sem --cartas → sorteio digital.
 */
import { readFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { lerArquivosDaBase } from "../kb/disco";
import { validarBase } from "../kb/validar";
import { DeckIdSchema, TemaSchema } from "../schema/comum";
import { CamadaUsuarioSchema } from "../schema/usuario";
import { interpretar } from "../engine/leitura";
import { paraMarkdown } from "../engine/markdown";

const { values } = parseArgs({
  options: {
    baralho: { type: "string" },
    tiragem: { type: "string" },
    cartas: { type: "string" },
    semente: { type: "string" },
    pergunta: { type: "string" },
    tema: { type: "string" },
    significador: { type: "string" },
    camada: { type: "string" },
    invertidas: { type: "boolean", default: false },
    json: { type: "boolean", default: false },
    "sem-fontes": { type: "boolean", default: false },
    listar: { type: "boolean", default: false },
  },
});

const rel = validarBase(lerArquivosDaBase());
if (!rel.ok) {
  console.error("A base tem erros; rode `npm run validate`.");
  process.exit(1);
}
const base = rel.base;

if (values.listar) {
  console.log("Baralhos:");
  for (const b of base.baralhos.values()) console.log(`  ${b.id.padEnd(14)} ${b.nome} — ${base.cartasPorBaralho.get(b.id)?.length ?? 0}/${b.total_cartas} fichas`);
  console.log("Tiragens:");
  for (const t of base.tiragens.values()) console.log(`  ${t.id.padEnd(24)} ${t.nome} (${t.total_cartas}) — ${t.baralhos.join(", ")}`);
  process.exit(0);
}

try {
  const baralho = DeckIdSchema.parse(values.baralho);
  if (!values.tiragem) throw new Error("informe --tiragem (veja --listar)");
  const camada = values.camada ? CamadaUsuarioSchema.parse(JSON.parse(readFileSync(values.camada, "utf8"))) : undefined;
  const cartas = values.cartas
    ?.split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.endsWith("^") ? { carta: s.slice(0, -1).trim(), invertida: true } : s));
  const leitura = interpretar(
    {
      baralho,
      tiragem: values.tiragem,
      cartas,
      semente: values.semente,
      pergunta: values.pergunta,
      tema: values.tema ? TemaSchema.parse(values.tema) : undefined,
      significador: values.significador,
      camada,
      usarInvertidas: values.invertidas,
    },
    base,
  );
  console.log(values.json ? JSON.stringify(leitura, null, 2) : paraMarkdown(leitura, base, { fontes: !values["sem-fontes"] }));
} catch (e) {
  console.error(`Erro: ${(e as Error).message}`);
  process.exit(1);
}
