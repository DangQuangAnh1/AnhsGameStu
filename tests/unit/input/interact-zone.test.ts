import { describe, expect, it } from 'vitest';
import { EventBus } from '../../../src/game/core/event-bus';
import {
  createInteractZones,
  interactRadiusFromConfig,
  type InteractZoneEvents,
} from '../../../src/game/dog/interact-zone';
import { stepDog, type MovementTuning } from '../../../src/game/dog/movement';

const RADIUS = interactRadiusFromConfig({ interact_radius: { value: 1.6 } });
const NPC = { id: 'mom', x: 0, z: 0 };
const TUNING: MovementTuning = {
  baseWalkSpeed: 1.6,
  deadzone: 0.15,
  defaultRadius: 0.25,
  unstickPushMax: 0.05,
  passUnderHeight: 0.5,
};

function setup() {
  const bus = new EventBus<InteractZoneEvents>();
  const entered: string[] = [];
  const left: string[] = [];
  bus.on('zone:entered', (p) => entered.push(p.npc));
  bus.on('zone:left', (p) => left.push(p.npc));
  return { zones: createInteractZones(bus, RADIUS), entered, left };
}

describe('interact zone', () => {
  it('emits zone:entered exactly once at 1.5 m, however many frames follow', () => {
    const { zones, entered } = setup();
    for (let i = 0; i < 5; i++) zones.update({ x: 1.5, z: 0 }, [NPC]);
    expect(entered).toEqual(['mom']);
  });

  it('does not emit at 1.7 m', () => {
    const { zones, entered } = setup();
    zones.update({ x: 1.7, z: 0 }, [NPC]);
    expect(entered).toEqual([]);
  });

  it('emits again on re-entry and zone:left on exit', () => {
    const { zones, entered, left } = setup();
    zones.update({ x: 1.5, z: 0 }, [NPC]);
    zones.update({ x: 1.7, z: 0 }, [NPC]);
    zones.update({ x: 1.5, z: 0 }, [NPC]);
    expect(entered).toEqual(['mom', 'mom']);
    expect(left).toEqual(['mom']);
  });

  it('treats a removed NPC as left', () => {
    const { zones, left } = setup();
    zones.update({ x: 1, z: 0 }, [NPC]);
    zones.update({ x: 1, z: 0 }, []);
    expect(left).toEqual(['mom']);
  });

  it('reset lets the next update re-emit entry', () => {
    const { zones, entered } = setup();
    zones.update({ x: 1, z: 0 }, [NPC]);
    zones.reset();
    zones.update({ x: 1, z: 0 }, [NPC]);
    expect(entered).toHaveLength(2);
  });
});

describe('Locked state', () => {
  it('pushing the stick while Locked leaves the dog still', () => {
    const { zones } = setup();
    zones.setLocked(true);
    const start = { x: 3, z: 3 };
    const stick = zones.gateStick({ x: 0, y: 1 });
    const next = stepDog(start, { stick, yaw: 0, speedMultiplier: 1 }, TUNING, [], 1 / 60);
    expect(next).toEqual(start);
  });

  it('moves again after unlock, and zones still report while Locked', () => {
    const { zones, entered } = setup();
    zones.setLocked(true);
    zones.update({ x: 1, z: 0 }, [NPC]);
    expect(entered).toEqual(['mom']);
    zones.setLocked(false);
    expect(zones.isLocked()).toBe(false);
    const stick = zones.gateStick({ x: 0, y: 1 });
    const next = stepDog({ x: 3, z: 3 }, { stick, yaw: 0, speedMultiplier: 1 }, TUNING, [], 1 / 60);
    expect(next.z).toBeLessThan(3);
  });
});
