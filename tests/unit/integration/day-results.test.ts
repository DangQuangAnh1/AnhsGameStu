// Integration: Day Flow -> day:ended -> ordered SceneResult[4] -> Ending (story day-flow-scenes/003).
import { describe, it, expect } from 'vitest';
import config from '../../../data/config.json';
import rulesJson from '../../../data/ending-rules.json';
import { EventBus } from '../../../src/game/core/event-bus';
import type { GameEvents } from '../../../src/game/core/events';
import { createDay, readDayTuning } from '../../../src/game/day/day-flow';
import { connectDayToEnding, toSceneResults, type DayResultsReady } from '../../../src/game/day/results';
import { parseEndingRules, endingId } from '../../../src/game/ending/tier';

const IDS = ['kitchen', 'pettown', 'yard', 'livingroom'];
const RULES = parseEndingRules(rulesJson);
const TUNING = readDayTuning(config);
// Fixture: the GDD's straight-play example, seconds per scene (walk, choose, reaction).
const STRAIGHT = { walk: 20, choose: 10, reaction: 5 };
const EIGHT_MINUTES_S = 480;

function setup() {
  const bus = new EventBus<GameEvents>();
  let t = 0;
  const day = createDay({
    bus,
    story: { scenes: IDS.map((id) => ({ id, kind: id === 'yard' ? ('fetch' as const) : ('choice' as const), npc: `npc-${id}` })) },
    clock: { now: () => t },
    tuning: TUNING,
  });
  const got: DayResultsReady[] = [];
  connectDayToEnding(bus, IDS, RULES, (r) => got.push(r));
  const advance = (s: number) => { t += s; day.update(); };
  const play = (id: string, choiceIndex: number, points: number) => {
    advance(STRAIGHT.walk);
    bus.emit('zone:entered', { npc: `npc-${id}` });
    advance(STRAIGHT.choose);
    bus.emit('scene:outcome', { sceneId: id, choiceIndex, points });
    advance(STRAIGHT.reaction);
    bus.emit('scene:reactionDone', { sceneId: id });
    advance(TUNING.sceneEndDelayS);
  };
  return { bus, day, got, play, now: () => t };
}

describe('day results to ending', () => {
  it('hands Ending four results in scene order when the day ends', () => {
    const { day, got, play } = setup();
    day.start();
    play('kitchen', 0, 1);
    play('pettown', 1, 2);
    play('yard', 0, 3);
    play('livingroom', 2, 0);
    expect(got).toHaveLength(1);
    expect(got[0].results).toEqual([
      { points: 1, choiceIndex: 0 },
      { points: 2, choiceIndex: 1 },
      { points: 3, choiceIndex: 0 },
      { points: 0, choiceIndex: 2 },
    ]);
    expect(got[0].outcome.dayScore).toBe(6);
    expect(endingId('chanh-vang', got[0].outcome)).toBe('chanh-vang-2');
  });
  it('picks the secret ending from choices 3, any, 3, 3', () => {
    const { day, got, play } = setup();
    day.start();
    play('kitchen', 3, 0); play('pettown', 3, 0); play('yard', 0, 3); play('livingroom', 3, 0);
    expect(endingId('thay-do', got[0].outcome)).toBe('secret');
  });
  it('orders by story scene order even if outcomes arrive shuffled, and nulls a missing scene', () => {
    const r = toSceneResults(
      [
        { sceneId: 'livingroom', choiceIndex: 1, points: 2 },
        { sceneId: 'kitchen', choiceIndex: 0, points: 3 },
      ],
      IDS,
    );
    expect(r).toEqual([{ points: 3, choiceIndex: 0 }, null, null, { points: 2, choiceIndex: 1 }]);
  });
  it('stops delivering after the returned disconnect is called', () => {
    const bus = new EventBus<GameEvents>();
    const got: DayResultsReady[] = [];
    const off = connectDayToEnding(bus, IDS, RULES, (r) => got.push(r));
    off();
    bus.emit('day:ended', { outcomes: [] });
    expect(got).toHaveLength(0);
  });
  it('a straight-play day (GDD example timings, simulated clock) takes at most 8 minutes', () => {
    const { day, got, play, now } = setup();
    day.start();
    for (const id of IDS) play(id, 0, 1);
    expect(got).toHaveLength(1);
    expect(now()).toBeLessThanOrEqual(EIGHT_MINUTES_S);
  });
});
