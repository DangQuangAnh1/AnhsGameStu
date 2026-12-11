// Integration: boss pick -> four scenes -> ending, through GameSession (story day-flow-scenes/004).
// No three, no DOM: the engine layer only feeds this session zone/UI events.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadGameData } from '../../../src/game/data/load-game';
import { createGameSession, type SessionScene } from '../../../src/game/day/game-session';
import { simulateDay } from '../../../src/game/day/simulate';
import { parseSceneSpec } from '../../../src/game/world/scene-layout';
import { createFetchRound, fetchPoints } from '../../../src/game/fetch/fetch-round';
import { Rng } from '../../../src/game/core/rng';

const read = (p: string): Promise<string> => Promise.resolve(readFileSync(p, 'utf8'));
const data = await loadGameData(read);
const scenes = data.story.scenes as SessionScene[];
const ids = scenes.map((s) => s.id);

function session(bossId: string, startIndex = 0) {
  return createGameSession({ story: { scenes }, config: data.config, owner: data.owner, rules: data.rules, endings: data.endings, bossId, startIndex });
}

describe('loadGameData', () => {
  it('loads endings, rules and owner reactions keyed by story scene ids', () => {
    expect(Object.keys(data.owner.scenes).sort()).toEqual([...ids].sort());
    expect(data.rules.tiers).toEqual([10, 7, 4, 0]);
    expect(Object.keys(data.endings.bosses)).toHaveLength(3);
  });
  it('names the file when the endings file is missing', async () => {
    const reader = (p: string) => (p.endsWith('endings.json') && !p.includes('ending-rules') ? Promise.reject(new Error('gone')) : read(p));
    await expect(loadGameData(reader)).rejects.toThrow(/endings\.json/);
  });
});

describe('a whole day', () => {
  it('ends with the best tier and a Boss-specific title for straight 3-point choices', () => {
    const s = session('thay-do');
    expect(simulateDay(s, ids, [0, 0, 0, 0], 3)).toBe(true);
    expect(s.ending?.tier).toBe(0);
    expect(s.ending?.endingId).toBe('thay-do-0');
    expect(s.ending?.title).toBe(data.endings.bosses['thay-do']![0]!.title);
    expect(s.ending?.dayScore).toBe(12);
  });
  it('shows the secret ending for picks 3, 3, any, 3', () => {
    const s = session('banh-bao');
    simulateDay(s, ids, [3, 3, 0, 3], 0);
    expect(s.ending?.secret).toBe(true);
    expect(s.ending?.title).toBe(data.endings.secret.title);
  });
  it('gives the owner a Boss-specific card after a choice', () => {
    const s = session('chanh-vang');
    s.start();
    s.bus.emit('zone:entered', { npc: 'x' });
    s.bus.emit('ui:choiceSelected', { sceneId: 'kitchen', choiceIndex: 1 });
    expect(s.lastReaction?.line).toBe(data.owner.scenes.kitchen!.choices![1]!.react);
    expect(s.lastReaction?.bossTitle).toBe('Người phục vụ nhiệt tình');
  });
  it('ignores a second choice and a choice before the zone is entered', () => {
    const s = session('chanh-vang');
    s.start();
    s.bus.emit('ui:choiceSelected', { sceneId: 'kitchen', choiceIndex: 0 });
    expect(s.day.outcomes).toHaveLength(0);
    s.bus.emit('zone:entered', { npc: 'x' });
    s.bus.emit('ui:choiceSelected', { sceneId: 'kitchen', choiceIndex: 0 });
    s.bus.emit('ui:choiceSelected', { sceneId: 'kitchen', choiceIndex: 3 });
    expect(s.day.state).toBe('Situation');
    s.update(10);
    expect(s.day.outcomes).toEqual([{ sceneId: 'kitchen', choiceIndex: 0, points: 3 }]);
  });
  it('locks the dog while a card is open and unlocks on the next scene', () => {
    const s = session('chanh-vang');
    const locks: boolean[] = [];
    s.bus.on('dog:lock', (p) => locks.push(p.locked));
    s.start();
    s.bus.emit('zone:entered', { npc: 'x' });
    s.bus.emit('ui:choiceSelected', { sceneId: 'kitchen', choiceIndex: 0 });
    s.update(5); s.update(5);
    expect(locks).toEqual([true, false]);
  });
  it('can start mid-day for debugging and counts earlier scenes as missing', () => {
    const s = session('chanh-vang', 2);
    expect(simulateDay(s, ids, [], 3)).toBe(true);
    expect(s.ending?.results.slice(0, 2)).toEqual([null, null]);
  });
});

describe('scene layout', () => {
  it('gives every scene its own shell, a sized walkable area and the NPC of the moodboard', () => {
    // Story world-asset-loading/005: each scene has its own environment model (no reuse).
    const specs = ids.map((id) => parseSceneSpec(id, data.scenes));
    const shells = specs.map((s) => s.shell);
    expect(new Set(shells).size).toBe(specs.length);
    for (const s of specs) {
      expect(s.warnings).toEqual([]);
      expect(s.colliders.length).toBeGreaterThan(0);
      for (const c of s.colliders) {
        expect(c.minX).toBeLessThan(c.maxX);
        expect(c.minZ).toBeLessThan(c.maxZ);
      }
    }
    const k = specs[ids.indexOf('kitchen')]!;
    const l = specs[ids.indexOf('livingroom')]!;
    expect(k.shell).toBe('env-bep');
    expect(l.npc.asset).toBe('npc-ten-trom');
    expect(parseSceneSpec('yard', data.scenes).fetchArea).not.toBeNull();
  });
  it('falls back to defaults with a warning for an unknown scene', () => {
    const u = parseSceneSpec('nowhere', {});
    expect(u.warnings.length).toBeGreaterThan(0);
    expect(u.shell).toBeNull();
  });
});

describe('fetch round', () => {
  const area = { minX: 0, maxX: 10, minZ: 0, maxZ: 10 };
  const tuning = { seconds: 10, bonusSecondsPerBall: 0, thresholds: [0, 3, 6, 10], pickRadius: 0.5, minDogDistance: 2 };
  it('maps ball counts to points by the thresholds', () => {
    expect([0, 2, 3, 5, 6, 9, 10, 15].map((n) => fetchPoints(n, tuning.thresholds))).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });
  it('counts a pick-up when the dog reaches the ball and ends at time zero', () => {
    const r = createFetchRound(tuning, area, new Rng(1), { x: 0, z: 0 });
    r.update(0.1, { x: r.ball.x, z: r.ball.z });
    expect(r.count).toBe(1);
    r.update(11, { x: -50, z: -50 });
    expect(r.done).toBe(true);
    expect(r.points).toBe(0);
  });
  it('adds the Boss bonus seconds per ball', () => {
    const r = createFetchRound({ ...tuning, bonusSecondsPerBall: 1 }, area, new Rng(1), { x: 0, z: 0 });
    r.update(1, { x: r.ball.x, z: r.ball.z });
    expect(r.timeLeft).toBe(10);
  });
  it('places a new ball away from the dog, deterministically for a seed', () => {
    const a = createFetchRound(tuning, area, new Rng(5), { x: 5, z: 5 });
    const b = createFetchRound(tuning, area, new Rng(5), { x: 5, z: 5 });
    expect(a.ball).toEqual(b.ball);
    expect(Math.hypot(a.ball.x - 5, a.ball.z - 5)).toBeGreaterThanOrEqual(2);
  });
});
