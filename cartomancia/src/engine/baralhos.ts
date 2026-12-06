import type { DeckId } from "../schema/comum";
import type { CamadaUsuario } from "../schema/usuario";
import type { BaseDeConhecimento } from "../kb/tipos";
import { normalizar } from "./classify";

/**
 * Ids canônicos de cada baralho, na ordem canônica (ordem 1..N).
 * O motor sorteia e aceita cartas mesmo que a ficha ainda não exista na base
 * (ex.: Maria Padilha antes de a usuária digitar o livreto): a ficha é opcional, o id não.
 */
const NAIPES_MARSELHA = ["copas", "ouros", "espadas", "paus"] as const;
const POSTOS_MARSELHA = ["as", "02", "03", "04", "05", "06", "07", "08", "09", "10", "valete", "cavaleiro", "rainha", "rei"] as const;

export function idsCanonicos(baralho: DeckId): string[] {
  const dois = (n: number) => String(n).padStart(2, "0");
  if (baralho === "maria-padilha") return Array.from({ length: 36 }, (_, i) => `mp-${dois(i + 1)}`);
  if (baralho === "lenormand") return Array.from({ length: 36 }, (_, i) => `lenormand-${dois(i + 1)}`);
  // Marselha: ordem 1 = O Louco (maior-00, sem número impresso), 2..22 = I..XXI,
  // depois copas, ouros, espadas, paus — cada naipe: ás, 2..10, valete, cavaleiro, rainha, rei.
  const maiores = Array.from({ length: 22 }, (_, i) => `marselha-maior-${dois(i)}`);
  const menores = NAIPES_MARSELHA.flatMap((n) => POSTOS_MARSELHA.map((p) => `marselha-${n}-${p}`));
  return [...maiores, ...menores];
}

const ROMANOS: Record<string, number> = {
  i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12, xiii: 13,
  xiv: 14, xv: 15, xvi: 16, xvii: 17, xviii: 18, xix: 19, xx: 20, xxi: 21,
};
const POSTO_POR_PALAVRA: Record<string, string> = {
  as: "as", um: "as", "1": "as", dois: "02", "2": "02", tres: "03", "3": "03", quatro: "04", "4": "04",
  cinco: "05", "5": "05", seis: "06", "6": "06", sete: "07", "7": "07", oito: "08", "8": "08",
  nove: "09", "9": "09", dez: "10", "10": "10", valete: "valete", pajem: "valete", cavaleiro: "cavaleiro",
  rainha: "rainha", dama: "rainha", rei: "rei",
};
const NAIPE_POR_PALAVRA: Record<string, string> = {
  copas: "copas", taças: "copas", tacas: "copas", ouros: "ouros", moedas: "ouros", denarios: "ouros",
  espadas: "espadas", paus: "paus", bastoes: "paus", bastos: "paus",
};

export interface ResolucaoCarta {
  id: string | null;
  candidatos: string[];
}

/**
 * Resolve o que a cartomante digitou (número de ordem, id, nome, "XIII", "7 de copas", "rei espadas")
 * para um id canônico. Ambiguidade → id null + candidatos (a UI pede para escolher).
 */
export function resolverCarta(
  entrada: string | number,
  baralho: DeckId,
  base: BaseDeConhecimento,
  camada?: CamadaUsuario,
): ResolucaoCarta {
  const ids = idsCanonicos(baralho);
  const conjunto = new Set(ids);
  if (typeof entrada === "number") return porOrdem(entrada, baralho, ids);
  const bruto = entrada.trim();
  if (conjunto.has(bruto)) return { id: bruto, candidatos: [bruto] };
  const t = normalizar(bruto);
  if (/^\d+$/.test(t)) return porOrdem(Number(t), baralho, ids);

  if (baralho === "marselha") {
    if (t in ROMANOS) return unico(`marselha-maior-${String(ROMANOS[t]).padStart(2, "0")}`);
    if (t === "0" || t === "louco" || t === "o louco") return unico("marselha-maior-00");
    const palavras = t.split(" ").filter((p) => p !== "de" && p !== "do" && p !== "da");
    const naipe = palavras.map((p) => NAIPE_POR_PALAVRA[p]).find(Boolean);
    const posto = palavras.map((p) => POSTO_POR_PALAVRA[p]).find(Boolean);
    if (naipe && posto) return unico(`marselha-${naipe}-${posto}`);
  }

  // Por nome: camada pessoal (nome da edição da usuária) + nomes da base (principal e variantes).
  const nomes = new Map<string, Set<string>>();
  const add = (nome: string, id: string) => {
    const k = normalizar(nome).replace(/^(o|a|os|as) /, "");
    if (!nomes.has(k)) nomes.set(k, new Set());
    nomes.get(k)!.add(id);
  };
  for (const s of camada?.baralho === baralho ? camada.significados : []) if (s.nome) add(s.nome, s.carta);
  for (const c of base.cartasPorBaralho.get(baralho) ?? []) {
    add(c.nomes.principal.texto, c.id);
    c.nomes.variantes.forEach((v) => add(v.texto, c.id));
    c.nomes.originais.forEach((v) => add(v.texto, c.id));
  }
  const alvo = t.replace(/^(o|a|os|as) /, "");
  const exato = nomes.get(alvo);
  if (exato && exato.size === 1) return unico([...exato][0]!);
  const parciais = new Set<string>();
  for (const [nome, idsNome] of nomes) if (nome.includes(alvo) || (alvo.length >= 3 && nome.startsWith(alvo))) idsNome.forEach((i) => parciais.add(i));
  if (exato) exato.forEach((i) => parciais.add(i));
  if (parciais.size === 1) return unico([...parciais][0]!);
  return { id: null, candidatos: [...parciais].sort((a, b) => ids.indexOf(a) - ids.indexOf(b)) };
}

function unico(id: string): ResolucaoCarta {
  return { id, candidatos: [id] };
}

function porOrdem(n: number, baralho: DeckId, ids: string[]): ResolucaoCarta {
  // Lenormand e Maria Padilha: o número impresso é a ordem (1..36).
  // Marselha: número puro = arcano maior com esse número (0..21).
  if (baralho === "marselha") {
    return n >= 0 && n <= 21 ? unico(`marselha-maior-${String(n).padStart(2, "0")}`) : { id: null, candidatos: [] };
  }
  const id = ids[n - 1];
  return id ? unico(id) : { id: null, candidatos: [] };
}
