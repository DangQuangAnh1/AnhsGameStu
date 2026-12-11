import { describe, expect, it } from 'vitest';
import { choiceFromKey } from '../../../src/game/ui/key-map';

describe('choiceFromKey', () => {
  it('maps key 3 to choiceIndex 2', () => { expect(choiceFromKey('3', 4)).toBe(2); });
  it('maps 1 and 4 to the ends', () => {
    expect(choiceFromKey('1', 4)).toBe(0);
    expect(choiceFromKey('4', 4)).toBe(3);
  });
  it('ignores 0, 5, letters and Enter', () => {
    for (const k of ['0', '5', 'a', 'Enter', '10']) expect(choiceFromKey(k, 4)).toBe(-1);
  });
});
