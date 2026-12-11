import { describe, it, expect } from 'vitest';
import config from '../../../data/config.json';
import { EventBus } from '../../../src/game/core/event-bus';
import type { GameEvents } from '../../../src/game/core/events';
import { createDay, readDayTuning, type DayStory } from '../../../src/game/day/day-flow';

const IDS = ['bep', 'cua-hang', 'san', 'phong-khach'];
const TUNING = readDayTuning(config);
const story = (): DayStory => ({
  scenes: IDS.map((id) => ({ id, kind: id === 'san' ? ('fetch' as const) : ('choice' as const), npc: `npc-${id}` })),
});

function setup() {
  const bus = new EventBus<GameEvents>();
  let t = 0;
  const day = createDay({ bus, story: story(), clock: { now: () => t }, tuning: TUNING });
  const changed: string[] = [];
  const ended: unknown[] = [];
  bus.on('day:sceneChanged', (p) => changed.push(p.sceneId));
  bus.on('day:ended', (p) => ended.push(p));
  const advance = (s: number) => { t += s; day.update(); };
  const play = (id: string, points = 1) => {
    bus.emit('zone:entered', { npc: `npc-${id}` });
    bus.emit('scene:outcome', { sceneId: id, choiceIndex: 0, points });
    bus.emit('scene:reactionDone', { sceneId: id });
  };
  return { bus, day, changed, ended, advance, play };
}

describe('day-flow', () => {
  it('runs scenes in fixed order then Ending', () => {
    const { day, changed, ended, advance, play } = setup();
    day.start();
    for (const id of IDS) {
      play(id);
      advance(1.5);
    }
    expect(changed).toEqual(IDS);
    expect(day.state).toBe('Ending');
    expect(ended).toHaveLength(1);
    expect(day.outcomes.map((o) => o.sceneId)).toEqual(IDS);
  });

  it('waits SCENE_END_DELAY_S after outcome and reaction before next scene', () => {
    const { day, advance, play } = setup();
    day.start();
    play('bep');
    expect(day.state).toBe('SceneEnd');
    advance(1.4);
    expect(day.state).toBe('SceneEnd');
    advance(0.1);
    expect(day.sceneIndex).toBe(1);
    expect(day.state).toBe('SceneIntro');
  });

  it('does not start the delay until the reaction is done', () => {
    const { bus, day, advance } = setup();
    day.start();
    bus.emit('zone:entered', { npc: 'npc-bep' });
    bus.emit('scene:outcome', { sceneId: 'bep', choiceIndex: 1, points: 2 });
    advance(10);
    expect(day.state).toBe('Situation');
    bus.emit('scene:reactionDone', { sceneId: 'bep' });
    expect(day.state).toBe('SceneEnd');
  });

  it('intro ends into Explore after the card time; zone during intro starts at once', () => {
    const a = setup();
    a.day.start();
    a.advance(3.9);
    expect(a.day.state).toBe('SceneIntro');
    a.advance(0.1);
    expect(a.day.state).toBe('Explore');
    const b = setup();
    b.day.start();
    b.bus.emit('zone:entered', { npc: 'npc-bep' });
    expect(b.day.state).toBe('Situation');
  });

  it('fetch scene hands over as Fetch; wrong NPC and stray events are ignored', () => {
    const { bus, day, advance, play } = setup();
    day.start();
    bus.emit('zone:entered', { npc: 'npc-san' });
    expect(day.state).toBe('SceneIntro');
    bus.emit('scene:outcome', { sceneId: 'bep', choiceIndex: 0, points: 9 });
    expect(day.outcomes).toHaveLength(0);
    play('bep'); advance(1.5); play('cua-hang'); advance(1.5);
    bus.emit('zone:entered', { npc: 'npc-san' });
    expect(day.state).toBe('Fetch');
  });

  it('second outcome for the same scene is ignored; start() mid-day is ignored', () => {
    const { bus, day, play } = setup();
    day.start();
    play('bep', 3);
    bus.emit('scene:outcome', { sceneId: 'bep', choiceIndex: 1, points: 99 });
    day.start();
    expect(day.outcomes).toEqual([{ sceneId: 'bep', choiceIndex: 0, points: 3 }]);
    expect(day.sceneIndex).toBe(0);
  });

  it('reads tuning from config and throws on a missing key', () => {
    expect(readDayTuning({ seed: 1, scene_end_delay_s: { value: 1.5 }, scene_intro_s: { value: 4 } })).toEqual(TUNING);
    expect(() => readDayTuning({ seed: 1 })).toThrow();
  });
});
