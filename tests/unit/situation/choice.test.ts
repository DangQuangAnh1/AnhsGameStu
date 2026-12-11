import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { EventBus } from '../../../src/game/core/event-bus';
import {
  createChoiceSession, resolveChoice, usableChoices, getEnding,
  type ChoiceSceneDef, type SceneResult,
} from '../../../src/game/situation/choice';
import type { DayEvents } from '../../../src/game/day/day-flow';

const story = JSON.parse(readFileSync('data/story.json', 'utf8')) as { scenes: Array<ChoiceSceneDef & { kind: string }> };
const choiceScenes = story.scenes.filter((s) => s.kind === 'choice');
const kitchen = story.scenes.find((s) => s.id === 'kitchen')!;

function setup(scene: ChoiceSceneDef = kitchen) {
  const bus = new EventBus<DayEvents>();
  const got: SceneResult[] = [];
  bus.on('scene:outcome', (p) => got.push(p));
  return { session: createChoiceSession(scene, bus), got };
}

describe('story data: choice scenes', () => {
  it('has the three choice scenes with exactly 4 choices of points 0..3', () => {
    expect(choiceScenes.map((s) => s.id)).toEqual(['kitchen', 'pettown', 'livingroom']);
    for (const s of choiceScenes) {
      expect(s.choices).toHaveLength(4);
      for (const c of s.choices) {
        expect(Number.isInteger(c.points)).toBe(true);
        expect(c.points).toBeGreaterThanOrEqual(0);
        expect(c.points).toBeLessThanOrEqual(3);
        expect(c.label.length).toBeGreaterThan(0);
        expect(c.react.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('resolveChoice / createChoiceSession', () => {
  it('kitchen choice 0 gives choiceIndex 0 and points 3, emitted once', () => {
    const { session, got } = setup();
    expect(session.choose(0)).toEqual({ sceneId: 'kitchen', choiceIndex: 0, points: 3 });
    expect(got).toEqual([{ sceneId: 'kitchen', choiceIndex: 0, points: 3 }]);
  });

  it('key 3 maps to choiceIndex 2', () => {
    expect(resolveChoice(kitchen, 2)?.choiceIndex).toBe(2);
  });

  it('a second choice after the first gives no second result', () => {
    const { session, got } = setup();
    session.choose(1);
    expect(session.locked).toBe(true);
    expect(session.choose(3)).toBeNull();
    expect(got).toHaveLength(1);
    expect(session.result?.choiceIndex).toBe(1);
  });

  it('invalid index does not lock the session', () => {
    const { session, got } = setup();
    for (const bad of [-1, 4, 1.5, NaN]) expect(session.choose(bad)).toBeNull();
    expect(session.locked).toBe(false);
    expect(got).toHaveLength(0);
    expect(session.choose(2)?.points).toBe(1);
  });

  it('uses at most 4 choices and warns on other counts', () => {
    const five: ChoiceSceneDef = {
      id: 'x',
      choices: Array.from({ length: 5 }, (_, i) => ({ label: `l${i}`, react: 'r', points: 1, endings: {} })),
    };
    const warns: string[] = [];
    expect(usableChoices(five, (m) => warns.push(m))).toHaveLength(4);
    expect(warns).toHaveLength(1);
    expect(resolveChoice(five, 4)).toBeNull();
  });

  it('getEnding returns the Boss card or null', () => {
    expect(getEnding(kitchen, 0, 'thay-do')?.title.length).toBeGreaterThan(0);
    expect(getEnding(kitchen, 0, 'nobody')).toBeNull();
    expect(getEnding(kitchen, 9, 'thay-do')).toBeNull();
  });
});
