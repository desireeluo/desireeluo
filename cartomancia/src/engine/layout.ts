import type { Posicao, Tiragem } from "../schema/tiragem";

/**
 * Geometria pura das tiragens. Não sabe nada de significados: só relações espaciais entre posições.
 * Quais relações entram na leitura é decidido pelas regras declaradas (e citadas) da tiragem.
 */

export interface Celula {
  indice: number;
  posicao: Posicao;
  carta: string;
  invertida: boolean;
}

export interface Layout {
  tiragem: Tiragem;
  celulas: Celula[]; // na ordem dos índices 1..N
  porIndice: Map<number, Celula>;
  porCoord: Map<string, Celula>;
  porCarta: Map<string, Celula>;
}

export function montarLayout(
  tiragem: Tiragem,
  cartas: { id: string; invertida?: boolean }[],
): Layout {
  if (cartas.length !== tiragem.total_cartas) {
    throw new Error(`a tiragem "${tiragem.nome}" pede ${tiragem.total_cartas} cartas; recebidas ${cartas.length}`);
  }
  const ids = cartas.map((c) => c.id);
  const repetidas = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (repetidas.length) throw new Error(`carta repetida na tiragem: ${[...new Set(repetidas)].join(", ")}`);

  const posicoes = [...tiragem.posicoes].sort((a, b) => a.indice - b.indice);
  const celulas: Celula[] = posicoes.map((p, i) => ({
    indice: p.indice,
    posicao: p,
    carta: cartas[i]!.id,
    invertida: cartas[i]!.invertida ?? false,
  }));
  const porIndice = new Map(celulas.map((c) => [c.indice, c]));
  const porCoord = new Map<string, Celula>();
  for (const c of celulas) {
    if (c.posicao.linha !== undefined && c.posicao.coluna !== undefined) {
      porCoord.set(chave(c.posicao.linha, c.posicao.coluna), c);
    }
  }
  const porCarta = new Map(celulas.map((c) => [c.carta, c]));
  return { tiragem, celulas, porIndice, porCoord, porCarta };
}

const chave = (l: number, c: number) => `${l},${c}`;

function coord(c: Celula): [number, number] | null {
  const { linha, coluna } = c.posicao;
  return linha === undefined || coluna === undefined ? null : [linha, coluna];
}

/** Pares consecutivos pela ordem de disposição (1+2, 2+3, …). */
export function paresAdjacentes(l: Layout): [Celula, Celula][] {
  const out: [Celula, Celula][] = [];
  for (let i = 0; i + 1 < l.celulas.length; i++) out.push([l.celulas[i]!, l.celulas[i + 1]!]);
  return out;
}

/** Carta central: meio da linha (N ímpar) ou centro geométrico da grade (dimensões ímpares). */
export function centro(l: Layout): Celula | null {
  const g = l.tiragem.grade;
  if (g) {
    if (g.linhas % 2 === 0 || g.colunas % 2 === 0) return null;
    return l.porCoord.get(chave((g.linhas - 1) / 2, (g.colunas - 1) / 2)) ?? null;
  }
  const n = l.celulas.length;
  return n % 2 === 1 ? l.celulas[(n - 1) / 2]! : null;
}

/**
 * Pares espelhados. Linha simples: 1↔N, 2↔N-1… Grade: reflexo horizontal (mesma linha, colunas opostas).
 * O centro (se houver) não forma par.
 */
export function espelhos(l: Layout): [Celula, Celula][] {
  const g = l.tiragem.grade;
  const out: [Celula, Celula][] = [];
  if (!g || g.linhas === 1) {
    const ordenadas = g ? [...l.celulas].sort((a, b) => coord(a)![1] - coord(b)![1]) : l.celulas;
    for (let i = 0, j = ordenadas.length - 1; i < j; i++, j--) out.push([ordenadas[i]!, ordenadas[j]!]);
    return out;
  }
  for (const c of l.celulas) {
    const xy = coord(c);
    if (!xy) continue;
    const [lin, col] = xy;
    const espelhoCol = g.colunas - 1 - col;
    if (espelhoCol <= col) continue;
    const outra = l.porCoord.get(chave(lin, espelhoCol));
    if (outra) out.push([c, outra]);
  }
  return out;
}

export function linhas(l: Layout): Celula[][] {
  return agrupar(l, (xy) => xy[0], (xy) => xy[1]);
}

export function colunas(l: Layout): Celula[][] {
  return agrupar(l, (xy) => xy[1], (xy) => xy[0]);
}

function agrupar(l: Layout, grupo: (xy: [number, number]) => number, ordem: (xy: [number, number]) => number): Celula[][] {
  const m = new Map<number, Celula[]>();
  for (const c of l.celulas) {
    const xy = coord(c);
    if (!xy) continue;
    m.set(grupo(xy), [...(m.get(grupo(xy)) ?? []), c]);
  }
  return [...m.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([, cs]) => cs.sort((a, b) => ordem(coord(a)!) - ordem(coord(b)!)));
}

/** As duas diagonais que passam por uma célula (excluindo ela mesma), ordenadas a partir dela. */
export function diagonaisDe(l: Layout, alvo: Celula): { nome: string; celulas: Celula[] }[] {
  const xy = coord(alvo);
  if (!xy) return [];
  const direcoes: [string, [number, number][]][] = [
    ["diagonal ↘↖", [[1, 1], [-1, -1]]],
    ["diagonal ↙↗", [[1, -1], [-1, 1]]],
  ];
  return direcoes
    .map(([nome, dirs]) => {
      const cel: Celula[] = [];
      for (const [dl, dc] of dirs) {
        for (let k = 1; ; k++) {
          const c = l.porCoord.get(chave(xy[0] + dl * k, xy[1] + dc * k));
          if (!c) break;
          cel.push(c);
        }
      }
      return { nome, celulas: cel };
    })
    .filter((d) => d.celulas.length > 0);
}

/** Diagonais principais de uma grade quadrada (ex.: 3×3). */
export function diagonaisPrincipais(l: Layout): Celula[][] {
  const g = l.tiragem.grade;
  if (!g || g.linhas !== g.colunas) return [];
  const n = g.linhas;
  const d1: Celula[] = [], d2: Celula[] = [];
  for (let i = 0; i < n; i++) {
    const a = l.porCoord.get(chave(i, i));
    const b = l.porCoord.get(chave(i, n - 1 - i));
    if (a) d1.push(a);
    if (b) d2.push(b);
  }
  return [d1, d2].filter((d) => d.length === n);
}

/** Cantos da grade (os quatro extremos existentes). */
export function cantos(l: Layout): Celula[] {
  const g = l.tiragem.grade;
  if (!g) return [];
  const pontos = [[0, 0], [0, g.colunas - 1], [g.linhas - 1, 0], [g.linhas - 1, g.colunas - 1]] as const;
  const out: Celula[] = [];
  for (const [lin, col] of pontos) {
    const c = l.porCoord.get(chave(lin, col));
    if (c && !out.includes(c)) out.push(c);
  }
  return out;
}

/** Saltos de cavalo do xadrez a partir de uma célula. */
export function saltosDeCavalo(l: Layout, alvo: Celula): Celula[] {
  const xy = coord(alvo);
  if (!xy) return [];
  const saltos = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]] as const;
  const out: Celula[] = [];
  for (const [dl, dc] of saltos) {
    const c = l.porCoord.get(chave(xy[0] + dl, xy[1] + dc));
    if (c) out.push(c);
  }
  return out.sort((a, b) => a.indice - b.indice);
}

/** Distância de Chebyshev (número de "anéis" em volta) entre duas células da grade. */
export function distancia(a: Celula, b: Celula): number | null {
  const pa = coord(a), pb = coord(b);
  if (!pa || !pb) return null;
  return Math.max(Math.abs(pa[0] - pb[0]), Math.abs(pa[1] - pb[1]));
}

/** Vizinhas imediatas (8 direções) de uma célula. */
export function vizinhas(l: Layout, alvo: Celula): Celula[] {
  return l.celulas.filter((c) => c !== alvo && distancia(c, alvo) === 1);
}

/** Células de um grupo declarado nas posições (ex.: "destino"). */
export function grupo(l: Layout, nome: string): Celula[] {
  return l.celulas.filter((c) => c.posicao.grupo === nome);
}
