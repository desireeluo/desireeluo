/**
 * Aleatoriedade do sorteio digital.
 * - Sem semente: crypto.getRandomValues (navegador e Node ≥ 19 expõem globalThis.crypto).
 * - Com semente: PRNG sfc32 alimentado por hash cyrb128 da semente → mesma semente, mesmo sorteio
 *   (permite registrar e reproduzir uma tiragem, e testes determinísticos).
 */
export interface Rng {
  /** Inteiro uniforme em [0, max). */
  inteiro(max: number): number;
}

export function rngCripto(): Rng {
  const c = globalThis.crypto;
  if (!c?.getRandomValues) throw new Error("crypto.getRandomValues indisponível neste ambiente");
  return {
    inteiro(max: number): number {
      if (!Number.isInteger(max) || max <= 0) throw new Error(`max inválido: ${max}`);
      // Rejeição para evitar viés de módulo.
      const limite = Math.floor(0x1_0000_0000 / max) * max;
      const buf = new Uint32Array(1);
      for (;;) {
        c.getRandomValues(buf);
        const v = buf[0]!;
        if (v < limite) return v % max;
      }
    },
  };
}

export function rngComSemente(semente: string): Rng {
  const [a0, b0, c0, d0] = cyrb128(semente);
  let a = a0, b = b0, c = c0, d = d0;
  const proximo = (): number => {
    a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
    let t = (a + b) | 0;
    a = b ^ (b >>> 9);
    b = (c + (c << 3)) | 0;
    c = (c << 21) | (c >>> 11);
    d = (d + 1) | 0;
    t = (t + d) | 0;
    c = (c + t) | 0;
    return (t >>> 0) / 0x1_0000_0000;
  };
  for (let i = 0; i < 15; i++) proximo(); // aquecimento
  return {
    inteiro(max: number): number {
      if (!Number.isInteger(max) || max <= 0) throw new Error(`max inválido: ${max}`);
      return Math.floor(proximo() * max);
    },
  };
}

function cyrb128(str: string): [number, number, number, number] {
  let h1 = 1779033703, h2 = 3144134277, h3 = 1013904242, h4 = 2773480762;
  for (let i = 0; i < str.length; i++) {
    const k = str.charCodeAt(i);
    h1 = h2 ^ Math.imul(h1 ^ k, 597399067);
    h2 = h3 ^ Math.imul(h2 ^ k, 2869860233);
    h3 = h4 ^ Math.imul(h3 ^ k, 951274213);
    h4 = h1 ^ Math.imul(h4 ^ k, 2716044179);
  }
  h1 = Math.imul(h3 ^ (h1 >>> 18), 597399067);
  h2 = Math.imul(h4 ^ (h2 >>> 22), 2869860233);
  h3 = Math.imul(h1 ^ (h3 >>> 17), 951274213);
  h4 = Math.imul(h2 ^ (h4 >>> 19), 2716044179);
  h1 ^= h2 ^ h3 ^ h4; h2 ^= h1; h3 ^= h1; h4 ^= h1;
  return [h1 >>> 0, h2 >>> 0, h3 >>> 0, h4 >>> 0];
}

/** Fisher–Yates sobre uma cópia. */
export function embaralhar<T>(itens: readonly T[], rng: Rng): T[] {
  const a = [...itens];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rng.inteiro(i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Semente legível para registrar com a tiragem. */
export function novaSemente(rng: Rng = rngCripto()): string {
  const alfabeto = "abcdefghijkmnpqrstuvwxyz23456789";
  let s = "";
  for (let i = 0; i < 12; i++) s += alfabeto[rng.inteiro(alfabeto.length)];
  return s;
}
