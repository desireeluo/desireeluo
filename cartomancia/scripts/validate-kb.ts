/** npm run validate (erros quebram) · npm run audit:sources (modo estrito: completude também quebra) */
import { lerArquivosDaBase } from "../src/kb/disco";
import { validarBase } from "../src/kb/validar";

const strict = process.argv.includes("--strict");
const { ok, problemas, base } = validarBase(lerArquivosDaBase(), { strict });
const erros = problemas.filter((p) => p.nivel === "erro");
const avisos = problemas.filter((p) => p.nivel === "aviso");
const mostrar = process.argv.includes("--todos") ? avisos : avisos.slice(0, 25);
for (const p of [...erros, ...mostrar]) console.log(`${p.nivel === "erro" ? "✗" : "!"} [${p.arquivo}] ${p.mensagem}`);
if (avisos.length > mostrar.length) console.log(`! … mais ${avisos.length - mostrar.length} avisos (use --todos)`);
console.log(
  `\nBase MP: ${base.fontes.size} fontes · ${base.cartas.size}/36 fichas · ${base.ambitos.size}/30 âmbitos · ` +
    `${base.metodos.size} métodos · ${base.pares.size}/630 pares curados · ${base.triades.length} regras de tríade · ` +
    `${base.oracoes.length} orações · ${base.praticas.length} práticas · ${base.frases.length} modelos de frase · ` +
    `${base.espiritual.length} entradas espirituais`,
);
console.log(`${erros.length} erro(s), ${avisos.length} aviso(s)${strict ? " [modo estrito]" : ""}`);
process.exit(ok ? 0 : 1);
