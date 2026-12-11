// Seeded random number generator (ADR-0002): the only source of randomness
// for gameplay. Never call Math.random in game code.

/**
 * Seeded generator (mulberry32). The same seed gives the same sequence.
 *
 * @example
 * const rng = new Rng(config.seed);
 * const roll = rng.next();          // [0, 1)
 * const die = rng.nextInt(1, 6);    // 1..6 inclusive
 */
export class Rng {
  private state: number;

  /** @param seed Any integer; non-integers are truncated to 32 bits. */
  constructor(seed: number) {
    this.state = seed | 0;
  }

  /** Next float in [0, 1). */
  next(): number {
    this.state = (this.state + 0x6d2b79f5) | 0;
    let t = Math.imul(this.state ^ (this.state >>> 15), this.state | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  /** Next integer in [min, max], both inclusive. Requires min <= max (integers). */
  nextInt(min: number, max: number): number {
    return min + Math.floor(this.next() * (max - min + 1));
  }
}
