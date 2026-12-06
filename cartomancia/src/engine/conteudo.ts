import type { Carta } from "../schema/carta";
import type { Citacao, DeckId, Tema, TextoCitado } from "../schema/comum";
import type { CamadaUsuario, SignificadoUsuario } from "../schema/usuario";
import type { BaseDeConhecimento } from "../kb/tipos";
import type { Frase, Ref } from "./tipos";

/**
 * Seleção de conteúdo com a precedência do projeto:
 *   1. Meus significados (camada da usuária)
 *   2. Base citada (primeira entrada = fonte de maior prioridade, como ordenada pelo agente 2)
 *   3. nada → lacuna (o chamador decide se compõe por regra)
 */
export interface Contexto {
  base: BaseDeConhecimento;
  baralho: DeckId;
  camada?: CamadaUsuario;
  tema: Tema;
  lacunas: Set<string>;
}

export function significadoUsuario(ctx: Contexto, cartaId: string): SignificadoUsuario | undefined {
  if (ctx.camada?.baralho !== ctx.baralho) return undefined;
  return ctx.camada.significados.find((s) => s.carta === cartaId);
}

export function nomeDaCarta(ctx: Contexto, cartaId: string): string {
  return significadoUsuario(ctx, cartaId)?.nome ?? ctx.base.cartas.get(cartaId)?.nomes.principal.texto ?? rotuloProvisorio(cartaId);
}

/** "mp-07" → "Carta 7" (enquanto a ficha não existir). */
export function rotuloProvisorio(cartaId: string): string {
  const m = cartaId.match(/-(\d+)$/);
  return m ? `Carta ${Number(m[1])}` : cartaId;
}

function refCarta(carta: Carta, campo: string, t: TextoCitado): Ref {
  return { tipo: "carta", id: carta.id, campo, fontes: t.fontes };
}

const refUsuario = (cartaId: string, campo: string, s: SignificadoUsuario): Ref => ({
  tipo: "usuario",
  id: cartaId,
  campo: s.referencia ? `${campo} (${s.referencia})` : campo,
  fontes: [],
});

/** Significado principal de uma carta para o tema da leitura (considera invertida). */
export function significadoDaCarta(ctx: Contexto, cartaId: string, invertida: boolean): Frase | null {
  const nome = nomeDaCarta(ctx, cartaId);
  const u = significadoUsuario(ctx, cartaId);
  if (u) {
    const temaKey = ctx.tema === "geral" ? undefined : (ctx.tema as keyof SignificadoUsuario);
    const candidatos: [string, string | undefined][] = [
      ...(invertida ? ([["invertida", u.invertida]] as [string, string | undefined][]) : []),
      ...(temaKey ? ([[ctx.tema, u[temaKey] as string | undefined]] as [string, string | undefined][]) : []),
      ["geral", u.geral],
    ];
    const achado = candidatos.find(([, v]) => v && v.trim());
    if (achado) return { texto: achado[1]!.trim(), origem: "usuario", refs: [refUsuario(cartaId, achado[0], u)] };
  }

  const carta = ctx.base.cartas.get(cartaId);
  if (!carta) {
    ctx.lacunas.add(`${nome} (${cartaId}): sem ficha na base e sem "Meus significados"`);
    return null;
  }
  if (invertida) {
    const inv = carta.invertida[0];
    if (inv) return { texto: inv.texto, origem: "base", refs: [refCarta(carta, "invertida", inv)] };
    ctx.lacunas.add(`${nome}: sentido invertido sem fonte (mostrado o sentido geral)`);
  }
  if (ctx.tema !== "geral") {
    const t = carta.temas[ctx.tema as Exclude<Tema, "geral">]?.[0];
    if (t) return { texto: t.texto, origem: "base", refs: [refCarta(carta, `temas.${ctx.tema}`, t)] };
  }
  const g = carta.significado_geral[0];
  if (g) {
    if (ctx.tema !== "geral") ctx.lacunas.add(`${nome}: sem significado com fonte para o tema "${ctx.tema}" (mostrado o geral)`);
    return { texto: g.texto, origem: "base", refs: [refCarta(carta, "significado_geral", g)] };
  }
  ctx.lacunas.add(`${nome} (${cartaId}): sem significado com fonte`);
  return null;
}

/** Até `n` palavras-chave (camada > base), com refs. */
export function palavrasChave(ctx: Contexto, cartaId: string, n = 3): { termos: string[]; refs: Ref[] } {
  const u = significadoUsuario(ctx, cartaId);
  if (u?.palavras_chave.length) {
    return { termos: u.palavras_chave.slice(0, n), refs: [refUsuario(cartaId, "palavras_chave", u)] };
  }
  const carta = ctx.base.cartas.get(cartaId);
  const lista = carta?.palavras_chave.slice(0, n) ?? [];
  return {
    termos: lista.map((p) => p.termo),
    refs: lista.length ? [{ tipo: "carta", id: cartaId, campo: "palavras_chave", fontes: lista.flatMap((p) => p.fontes) }] : [],
  };
}

/** Rótulo curto "Nome (chave1, chave2)" para listas estruturais. */
export function rotuloComChaves(ctx: Contexto, cartaId: string): { texto: string; refs: Ref[] } {
  const { termos, refs } = palavrasChave(ctx, cartaId, 2);
  const nome = nomeDaCarta(ctx, cartaId);
  return { texto: termos.length ? `${nome} (${termos.join(", ")})` : nome, refs };
}

/** Primeiro item de um campo citado da ficha Lenormand. */
export function campoLenormand(
  ctx: Contexto,
  cartaId: string,
  campo: "como_nucleo" | "como_modificador" | "como_casa",
): { texto: string; ref: Ref } | null {
  const carta = ctx.base.cartas.get(cartaId);
  const t = carta?.lenormand?.[campo][0];
  if (!carta || !t) return null;
  return { texto: t.texto, ref: refCarta(carta, `lenormand.${campo}`, t) };
}

export function fontesDe(refs: Ref[]): Citacao[] {
  return refs.flatMap((r) => r.fontes);
}
