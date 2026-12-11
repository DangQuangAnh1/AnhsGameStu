import { describe, it, expect } from 'vitest';
import config from '../../../data/config.json';
import { EventBus } from '../../../src/game/core/event-bus';
import { createDay, readDayTuning, type DayStory } from '../../../src/game/day/day-flow';
import { createHints, readHintTuning, type HintEvents } from '../../../src/game/day/hints';

const story: DayStory = {
  scenes: [
    { id: 'bep', kind: 'choice', npc: 'npc-bep' },
    { id: 'san', kind: 'fetch', npc: 'npc-san' },
  ],
};
const DAY_TUNING = readDayTuning(config);
const HINT_TUNING = readHintTuning(config);

function setup() {
  const bus = new EventBus<HintEvents>();
  let t = 0;
  const clock = { now: () => t };
  const day = createDay({ bus, story, clock, tuning: DAY_TUNING });
  const hints = createHints({ bus, story, clock, tuning: HINT_TUNING });
  const log: string[] = [];
  bus.on('hint:arrow', (p) => log.push(`arrow:${p.sceneId}:${p.visible}`));
  bus.on('hint:autoLead', (p) => log.push(`lead:${p.sceneId}:${p.npc}`));
  bus.on('dog:lock', (p) => log.push(`lock:${p.sceneId}:${p.locked}`));
  const advance = (s: number) => { t += s; day.update(); hints.update(); };
  return { bus, day, hints, log, advance };
}

describe('hints', () => {
  it('opens Situation and locks the dog in the same call as zone entry', () => {
    const { bus, day, hints, log } = setup();
    day.start();
    bus.emit('zone:entered', { npc: 'npc-bep' });
    expect(day.state).toBe('Situation');
    expect(hints.locked).toBe(true);
    expect(log).toEqual(['lock:bep:true']);
  });

  it('shows no arrow before 40 s', () => {
    const { day, log, advance } = setup();
    day.start();
    advance(39.9);
    expect(log).toEqual([]);
  });

  it('shows the arrow at 40 s, once', () => {
    const { day, log, advance } = setup();
    day.start();
    advance(40);
    advance(10);
    expect(log).toEqual(['arrow:bep:true']);
  });

  it('sends the NPC to the dog at 90 s, once', () => {
    const { day, log, advance } = setup();
    day.start();
    advance(89.9);
    expect(log).toEqual(['arrow:bep:true']);
    advance(0.1);
    advance(30);
    expect(log).toEqual(['arrow:bep:true', 'lead:bep:npc-bep']);
  });

  it('hides the arrow and stops timers when the zone is entered', () => {
    const { bus, day, log, advance } = setup();
    day.start();
    advance(50);
    bus.emit('zone:entered', { npc: 'npc-bep' });
    advance(100);
    expect(log).toEqual(['arrow:bep:true', 'arrow:bep:false', 'lock:bep:true']);
  });

  it('releases the lock when the next scene starts', () => {
    const { bus, day, hints, log, advance } = setup();
    day.start();
    bus.emit('zone:entered', { npc: 'npc-bep' });
    bus.emit('scene:outcome', { sceneId: 'bep', choiceIndex: 0, points: 1 });
    bus.emit('scene:reactionDone', { sceneId: 'bep' });
    expect(hints.locked).toBe(true);
    advance(1.5);
    expect(hints.locked).toBe(false);
    expect(log).toEqual(['lock:bep:true', 'lock:bep:false']);
  });

  it('does not lock the dog in a fetch scene', () => {
    const { bus, day, hints, advance } = setup();
    day.start();
    bus.emit('zone:entered', { npc: 'npc-bep' });
    bus.emit('scene:outcome', { sceneId: 'bep', choiceIndex: 0, points: 1 });
    bus.emit('scene:reactionDone', { sceneId: 'bep' });
    advance(1.5);
    bus.emit('zone:entered', { npc: 'npc-san' });
    expect(day.state).toBe('Fetch');
    expect(hints.locked).toBe(false);
  });

  it('restarts the timers for each scene', () => {
    const { bus, day, log, advance } = setup();
    day.start();
    advance(45);
    bus.emit('zone:entered', { npc: 'npc-bep' });
    bus.emit('scene:outcome', { sceneId: 'bep', choiceIndex: 0, points: 1 });
    bus.emit('scene:reactionDone', { sceneId: 'bep' });
    advance(1.5);
    log.length = 0;
    advance(39);
    expect(log).toEqual([]);
    advance(1);
    expect(log).toEqual(['arrow:san:true']);
  });

  it('reads tuning from config and rejects bad values', () => {
    const cfg = { find_hint_after_s: { value: 40 }, auto_lead_after_s: { value: 90 } };
    expect(readHintTuning(cfg)).toEqual(HINT_TUNING);
    expect(() => readHintTuning({ find_hint_after_s: { value: 40 } })).toThrow();
    expect(() => readHintTuning({ find_hint_after_s: { value: 90 }, auto_lead_after_s: { value: 40 } })).toThrow();
  });

  it('stops reacting after dispose', () => {
    const { bus, day, hints, log } = setup();
    hints.dispose();
    day.start();
    bus.emit('zone:entered', { npc: 'npc-bep' });
    expect(log).toEqual([]);
  });
});
