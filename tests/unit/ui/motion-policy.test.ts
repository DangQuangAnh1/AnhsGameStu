import { describe, expect, it } from 'vitest';
import { isPopping, popScale, resolveReducedMotion } from '../../../src/game/ui/motion-policy';

describe('popScale', () => {
  it('overshoots by 8% then settles at 1', () => {
    const peak = popScale(0.105, 0.15, 0.08, false);
    expect(peak).toBeCloseTo(1.08, 5);
    expect(popScale(0.15, 0.15, 0.08, false)).toBe(1);
    expect(popScale(0, 0.15, 0.08, false)).toBe(0);
  });
  it('is full size at once, with no bounce, when reduced motion is on', () => {
    for (const t of [0, 0.05, 0.105, 0.14]) expect(popScale(t, 0.15, 0.08, true)).toBe(1);
    expect(isPopping(0, 0.15, true)).toBe(false);
  });
  it('keeps animating until the duration ends otherwise', () => {
    expect(isPopping(0.1, 0.15, false)).toBe(true);
    expect(isPopping(0.15, 0.15, false)).toBe(false);
  });
});

describe('resolveReducedMotion', () => {
  it('lets the user setting win over the system preference', () => {
    expect(resolveReducedMotion(false, true)).toBe(false);
    expect(resolveReducedMotion(true, false)).toBe(true);
    expect(resolveReducedMotion(undefined, true)).toBe(true);
  });
});
