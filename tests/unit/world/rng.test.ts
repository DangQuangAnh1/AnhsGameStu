// Vitest: seeded Rng for story world-asset-loading/001.
import { describe, expect, it } from 'vitest';
import { Rng } from '../../../src/game/core/rng';

const SEED = 7;
const DRAWS = 50;

function draw(rng: Rng): number[] {
  return Array.from({ length: DRAWS }, () => rng.next());
}

describe('Rng', () => {
  it('repeats the same sequence for the same seed', () => {
    expect(draw(new Rng(SEED))).toEqual(draw(new Rng(SEED)));
  });

  it('gives a different sequence for a different seed', () => {
    expect(draw(new Rng(SEED))).not.toEqual(draw(new Rng(SEED + 1)));
  });

  it('keeps next() inside [0, 1)', () => {
    expect(draw(new Rng(SEED)).every((n) => n >= 0 && n < 1)).toBe(true);
  });

  it('keeps nextInt() inside the inclusive range and reaches both ends', () => {
    const rng = new Rng(SEED);
    const values = Array.from({ length: 200 }, () => rng.nextInt(1, 3));
    expect(values.every((v) => Number.isInteger(v) && v >= 1 && v <= 3)).toBe(true);
    expect(new Set(values)).toEqual(new Set([1, 2, 3]));
  });
});
