// Integration: interact-zone update -> bus -> Day Flow handover -> hints lock, real modules on one bus.
import { describe, expect, it } from 'vitest';
import config from '../../../data/config.json';
import { EventBus } from '../../../src/game/core/event-bus';
import type { GameEvents } from '../../../src/game/core/events';
import { createDay, readDayTuning, type DayStory } from '../../../src/game/day/day-flow';
import { createHints, readHintTuning } from '../../../src/game/day/hints';
import { createInteractZones, interactRadiusFromConfig } from '../../../src/game/dog/interact-zone';

const story: DayStory = {
  scenes: [
    { id: 'bep', kind: 'choice', npc: 'mom' },
    { id: 'san', kind: 'fetch', npc: 'dad' },
  ],
};

function setup() {
  const bus = new EventBus<GameEvents>();
  let t = 0;
  const clock = { now: () => t };
  const day = createDay({ bus, story, clock, tuning: readDayTuning(config) });
  const hints = createHints({ bus, story, clock, tuning: readHintTuning(config) });
  const zones = createInteractZones(bus, interactRadiusFromConfig(config));
  const log: string[] = [];
  bus.on('day:handover', (p) => log.push(`handover:${p.sceneId}:${p.kind}`));
  bus.on('dog:lock', (p) => log.push(`lock:${p.sceneId}:${p.locked}`));
  return { bus, day, hints, zones, log };
}

describe('zone to day flow', () => {
  it('entering the scene NPC zone hands over to Situation and locks the dog', () => {
    const { day, hints, zones, log } = setup();
    day.start();
    zones.update({ x: 10, z: 0 }, [{ id: 'mom', x: 0, z: 0 }]);
    expect(day.state).toBe('SceneIntro');
    zones.update({ x: 0.5, z: 0 }, [{ id: 'mom', x: 0, z: 0 }]);
    expect(day.state).toBe('Situation');
    expect(hints.locked).toBe(true);
    expect(log).toEqual(expect.arrayContaining(['handover:bep:choice', 'lock:bep:true']));
    expect(log).toHaveLength(2);
  });

  it('a zone of another NPC does not start the scene', () => {
    const { day, hints, zones } = setup();
    day.start();
    zones.update({ x: 0, z: 0 }, [{ id: 'dad', x: 0, z: 0 }]);
    expect(day.state).toBe('SceneIntro');
    expect(hints.locked).toBe(false);
  });

  it('dispose() stops Day Flow reacting to the bus', () => {
    const { day, zones } = setup();
    day.start();
    day.dispose();
    zones.update({ x: 0, z: 0 }, [{ id: 'mom', x: 0, z: 0 }]);
    expect(day.state).toBe('SceneIntro');
  });
});
