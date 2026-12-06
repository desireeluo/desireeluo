import type { Tema } from "../schema/comum";
import type { LexicoTemas } from "../schema/lexico";

/** minúsculas, sem acentos, só letras/números/espaços. */
export function normalizar(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export interface Classificacao {
  tema: Tema;
  /** Termos do léxico encontrados, por tema. */
  evidencias: Partial<Record<Tema, string[]>>;
  alertaCrise: boolean;
}

function casa(termo: string, texto: string, tokens: string[]): boolean {
  if (termo.includes(" ")) {
    // expressão: casa por palavras inteiras (o último pode ser radical)
    const t = termo.endsWith("*") ? termo.slice(0, -1) : termo;
    const re = new RegExp(`(^| )${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}${termo.endsWith("*") ? "" : "( |$)"}`);
    return re.test(texto);
  }
  if (termo.endsWith("*")) {
    const radical = termo.slice(0, -1);
    return tokens.some((tk) => tk.startsWith(radical));
  }
  return tokens.includes(termo);
}

/**
 * Classifica a pergunta pelo léxico local. Empate ou nenhum termo → "geral".
 * Não é IA: é casamento de termos, transparente e auditável (as evidências voltam na resposta).
 */
export function classificarPergunta(pergunta: string, lexico: LexicoTemas): Classificacao {
  const texto = normalizar(pergunta);
  const tokens = texto.split(" ").filter(Boolean);
  const evidencias: Partial<Record<Tema, string[]>> = {};
  let melhor: Tema = "geral";
  let melhorPontos = 0;
  let empate = false;
  for (const { tema, termos } of lexico.temas) {
    const achados = termos.filter((t) => casa(normalizar(t.replace(/\*$/, "")) + (t.endsWith("*") ? "*" : ""), texto, tokens));
    if (!achados.length) continue;
    evidencias[tema] = achados;
    if (achados.length > melhorPontos) {
      melhor = tema;
      melhorPontos = achados.length;
      empate = false;
    } else if (achados.length === melhorPontos) {
      empate = true;
    }
  }
  const alertaCrise = lexico.alerta_crise.some((t) =>
    casa(normalizar(t.replace(/\*$/, "")) + (t.endsWith("*") ? "*" : ""), texto, tokens),
  );
  return { tema: empate ? "geral" : melhor, evidencias, alertaCrise };
}

export const AVISO_CRISE =
  "Se você está pensando em tirar a própria vida ou se machucar, procure ajuda agora: CVV — ligue 188 " +
  "(gratuito, 24 horas) ou acesse cvv.org.br. Em emergência, SAMU 192. A leitura pode esperar.";

export const AVISO_GERAL =
  "Leitura de cartas é prática espiritual e de reflexão; não substitui orientação médica, psicológica, jurídica ou financeira.";
