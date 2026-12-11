import { describe, expect, it } from 'vitest';
import { createCollection } from '../../../src/game/ending/collection';
import type { EndingsData } from '../../../src/game/ending/endings';

const t = (s: string) => ({ title: s, text: `${s} text` });
const data: EndingsData = {
  fallback: t('fb'), secret: t('sec'),
  bosses: { a: [t('a0'), t('a1')], b: [t('b0'), t('b1')] },
};
const make = () => createCollection(data, ['a', 'b'], 2);

describe('collection', () => {
  it('starts all locked with no titles and total 5', () => {
    const v = make().view();
    expect(v.total).toBe(5);
    expect(v.unlockedCount).toBe(0);
    expect(v.rows.flatMap((r) => r.cells).every((c) => !c.unlocked && c.title === null)).toBe(true);
    expect(v.secret.title).toBeNull();
  });
  it('unlock shows title, new badge, counter +1', () => {
    const c = make();
    expect(c.unlock('a-1')).toBe(true);
    const v = c.view();
    expect(v.unlockedCount).toBe(1);
    expect(v.rows[0]!.cells[1]).toMatchObject({ unlocked: true, title: 'a1', isNew: true });
    expect(v.rows[0]!.cells[0]!.title).toBeNull();
  });
  it('new badge shows once; repeat unlock is not new', () => {
    const c = make();
    c.unlock('secret');
    c.markSeen();
    expect(c.view().secret).toMatchObject({ unlocked: true, title: 'sec', isNew: false });
    expect(c.unlock('secret')).toBe(false);
    expect(c.view().unlockedCount).toBe(1);
  });
});
