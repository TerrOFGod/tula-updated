import { RngConfig } from '@tula/shared-types';

export interface SeededRng {
  next: () => number;
  getState: () => number[];
}

function rotl(x: number, k: number): number {
  return (x << k) | (x >>> (32 - k));
}

function splitMix32Next(stateRef: { v: number }): number {
  stateRef.v = (stateRef.v + 0x9e3779b9) | 0;
  let z = stateRef.v;
  z = Math.imul(z ^ (z >>> 16), 0x85ebca6b);
  z = Math.imul(z ^ (z >>> 13), 0xc2b2ae35);
  return (z ^ (z >>> 16)) >>> 0;
}

/**
 * Creates a serializable xoshiro128** PRNG initialized either from a 4-word
 * `state` snapshot or a numeric `seed` via SplitMix32.
 */
export function createSeededRng(seed: number, state?: number[]): SeededRng {
  let s0 = 0;
  let s1 = 0;
  let s2 = 0;
  let s3 = 0;

  if (
    Array.isArray(state) &&
    state.length === 4 &&
    state.every((n) => typeof n === 'number' && Number.isFinite(n)) &&
    state.some((n) => (n >>> 0) !== 0)
  ) {
    s0 = state[0] >>> 0;
    s1 = state[1] >>> 0;
    s2 = state[2] >>> 0;
    s3 = state[3] >>> 0;
  } else {
    const sm = { v: (Number.isFinite(seed) ? Math.trunc(seed) : 1) >>> 0 };
    s0 = splitMix32Next(sm);
    s1 = splitMix32Next(sm);
    s2 = splitMix32Next(sm);
    s3 = splitMix32Next(sm);
    if ((s0 | s1 | s2 | s3) === 0) {
      s0 = 1;
    }
  }

  const next = (): number => {
    const result = Math.imul(rotl(Math.imul(s1, 5), 7), 9);
    const t = s1 << 9;

    s2 ^= s0;
    s3 ^= s1;
    s1 ^= s2;
    s0 ^= s3;

    s2 ^= t;
    s3 = rotl(s3, 11);

    s0 >>>= 0;
    s1 >>>= 0;
    s2 >>>= 0;
    s3 >>>= 0;

    return (result >>> 0) / 4294967296;
  };

  const getState = (): number[] => [s0 >>> 0, s1 >>> 0, s2 >>> 0, s3 >>> 0];

  return { next, getState };
}

/**
 * Resolves the active random source under Variant A:
 * - `useSeed: true` -> deterministic serializable PRNG
 * - `useSeed: false` (or omitted) -> standard `Math.random`
 */
export function resolveRandomProvider(rng?: RngConfig): {
  random: () => number;
  getState?: () => number[];
} {
  if (!rng || !rng.useSeed) {
    return { random: Math.random };
  }
  const prng = createSeededRng(rng.seed, rng.state);
  return {
    random: prng.next,
    getState: prng.getState,
  };
}
