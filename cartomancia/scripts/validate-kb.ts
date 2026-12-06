/**
 * npm run validate          → valida esquema + referências (erros quebram o build)
 * npm run audit:sources     → idem em modo estrito (completude e avisos também viram erro)
 */
import { lerArquivosDaBase } from "../src/kb/disco";
import { validarBase } from "../src/kb/validar";

const strict = process.argv.includes("--strict");
const rel = validarBase(lerArquivosDaBase(), { strict });

const erros = rel.problemas.filter((p) => p.nivel === "erro");
const avisos = rel.problemas.filter((p) => p.nivel === "aviso");
for (const p of [...erros, ...avisos]) console.log(`${p.nivel === "erro" ? "✗" : "!"} [${p.arquivo}] ${p.mensagem}`);
console.log(
  `\nBase: ${rel.estatisticas.fontes} fontes · cartas ${JSON.stringify(rel.estatisticas.cartas)} · ` +
    `${rel.estatisticas.tiragens} tiragens · ${rel.estatisticas.combinacoes} combinações · ` +
    `${rel.estatisticas.tecnicas} técnicas · ${rel.estatisticas.espiritual} entradas espirituais · ` +
    `${rel.estatisticas.citacoes} citações`,
);
console.log(`${erros.length} erro(s), ${avisos.length} aviso(s)${strict ? " [modo estrito]" : ""}`);
process.exit(rel.ok ? 0 : 1);
