import { describe, it, expect } from 'vitest';
import { EventBus } from '../../../src/game/core/event-bus';
import {
  createOwnerReaction,
  type OwnerEvents,
  type OwnerReactionData,
  type ReactionShown,
} from '../../../src/game/owner/reaction';

const DATA: OwnerReactionData = {
  default_pose: 'amused',
  poses: ['melt', 'amused', 'cheer'],
  fallback_line: 'fallback',
  affinity_levels: [{ min: 0, label: 'x' }],
  scenes: {
    a: { choices: [{ react: 'line0', pose: 'melt' }, { react: 'line1' }, { pose: 'melt' }] },
    fetch: { tiers: { '2': { react: 'tier2', pose: 'cheer' } } },
  },
};

function setup(extension?: { onScriptedShown(s: ReactionShown): void }) {
  const bus = new EventBus<OwnerEvents>();
  const warnings: string[] = [];
  const shown: ReactionShown[] = [];
  const done: string[] = [];
  bus.on('owner:reactionShown', (p) => shown.push(p));
  bus.on('scene:reactionDone', (p) => done.push(p.sceneId));
  const owner = createOwnerReaction({ bus, data: DATA, durationS: 4, warn: (m) => warnings.push(m), extension });
  return { bus, owner, warnings, shown, done };
}

describe('owner scripted reaction', () => {
  it('shows the chosen line synchronously with no AI configured', () => {
    const { bus, shown } = setup();
    bus.emit('scene:outcome', { sceneId: 'a', choiceIndex: 0, points: 3 });
    expect(shown).toHaveLength(1);
    expect(shown[0]).toMatchObject({ line: 'line0', pose: 'melt', source: 'scripted' });
  });
  it('missing pose falls back to amused with a warning and does not throw', () => {
    const { bus, shown, warnings } = setup();
    bus.emit('scene:outcome', { sceneId: 'a', choiceIndex: 1, points: 1 });
    expect(shown[0].pose).toBe('amused');
    expect(warnings.length).toBe(1);
  });
  it('missing line uses the fallback line; unknown scene too', () => {
    const { bus, shown } = setup();
    bus.emit('scene:outcome', { sceneId: 'a', choiceIndex: 2, points: 0 });
    expect(shown[0].line).toBe('fallback');
    const s2 = setup();
    s2.bus.emit('scene:outcome', { sceneId: 'zzz', choiceIndex: 0, points: 0 });
    expect(s2.shown[0]).toMatchObject({ line: 'fallback', pose: 'amused' });
  });
  it('fetch scene uses the tier table by points', () => {
    const { bus, shown } = setup();
    bus.emit('scene:outcome', { sceneId: 'fetch', choiceIndex: 0, points: 2 });
    expect(shown[0]).toMatchObject({ line: 'tier2', pose: 'cheer' });
  });
  it('emits reactionDone after the duration, locks meanwhile, ignores repeats', () => {
    const { bus, owner, shown, done } = setup();
    bus.emit('scene:outcome', { sceneId: 'a', choiceIndex: 0, points: 3 });
    expect(owner.active).toBe(true);
    bus.emit('scene:outcome', { sceneId: 'a', choiceIndex: 1, points: 1 });
    expect(shown).toHaveLength(1);
    owner.update(3.9);
    expect(done).toEqual([]);
    owner.update(0.2);
    expect(done).toEqual(['a']);
    expect(owner.active).toBe(false);
  });
  it('calls the optional extension seam after the scripted line', () => {
    const seen: string[] = [];
    const { bus } = setup({ onScriptedShown: (s) => seen.push(s.line) });
    bus.emit('scene:outcome', { sceneId: 'a', choiceIndex: 0, points: 3 });
    expect(seen).toEqual(['line0']);
  });
});
