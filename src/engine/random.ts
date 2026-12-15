/** Small seeded random generator so a mission keeps the same questions when the mode changes. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  const next = () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
  return {
    next,
    int: (n: number) => Math.floor(next() * n),
    pick<T>(arr: readonly T[]): T {
      return arr[Math.floor(next() * arr.length)];
    },
    shuffle<T>(arr: readonly T[]): T[] {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    sample<T>(arr: readonly T[], n: number): T[] {
      return this.shuffle(arr).slice(0, n);
    },
  };
}
export type Rng = ReturnType<typeof rng>;

export const newSeed = () => Math.floor(Math.random() * 1e9) + 1;

export function shuffle<T>(arr: readonly T[]): T[] {
  return rng(newSeed()).shuffle(arr);
}
