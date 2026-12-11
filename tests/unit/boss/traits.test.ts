// Vitest: Boss signature traits (story boss-traits/002, TR-boss-003).
import { describe, expect, it } from 'vitest';
import config from '../../../data/config.json';
import story from '../../../data/story.json';
import { EventBus } from '../../../src/game/core/event-bus';
import { parseBosses } from '../../../src/game/boss/boss-data';
import {
  FidgetTracker,
  InteractZoneTracker,
  effectiveSeconds,
  interactRadiusFor,
  type BossEvents,
  traitConfigFromConfig,
  type TraitConfig,
} from '../../../src/game/boss/traits';

const BASE_SECONDS = 60; // Ball Fetch baseSeconds (other GDD), test fixture

const cfg: TraitConfig = traitConfigFromConfig(config);
const bosses = parseBosses(story.bosses, []);
const DARK = bosses['thay-do'].guardScenes[0]; // the guard scene id, whatever story.json calls it

function recorder() {
  const bus = new EventBus<BossEvents>();
  const log: string[] = [];
  for (const e of ['boss:fidgetStarted', 'boss:fidgetEnded', 'zone:entered', 'zone:left'] as const) {
    bus.on(e, () => log.push(e));
  }
  return { bus, log };
}

describe('effectiveSeconds', () => {
  it('Banh Bao with 5 balls gets 65 s; the other two always 60 s', () => {
    expect(effectiveSeconds(BASE_SECONDS, bosses['banh-bao'].bonusSeconds, 5)).toBe(65);
    for (const id of ['chanh-vang', 'thay-do'] as const) {
      expect(effectiveSeconds(BASE_SECONDS, bosses[id].bonusSeconds, 5)).toBe(60);
    }
  });
});

describe('FidgetTracker (Chanh Vang)', () => {
  it('starts after the idle threshold, runs 1.5 s, never locks control', () => {
    const { bus, log } = recorder();
    const f = new FidgetTracker(bosses['chanh-vang'], cfg, bus);
    for (let i = 0; i < 39; i++) f.update(0.1, false);
    expect(f.fidgeting).toBe(false);
    f.update(0.1, false); // 4.0 s
    expect(f.fidgeting).toBe(true);
    for (let i = 0; i < 14; i++) f.update(0.1, false);
    expect(f.fidgeting).toBe(true);
    f.update(0.1, false); // 1.5 s
    expect(f.fidgeting).toBe(false);
    expect(log).toEqual(['boss:fidgetStarted', 'boss:fidgetEnded']);
  });

  it('player input during the animation is accepted and ends it', () => {
    const { bus } = recorder();
    const f = new FidgetTracker(bosses['chanh-vang'], cfg, bus);
    f.update(cfg.fidgetAfterS, false);
    expect(f.fidgeting).toBe(true);
    f.update(0.016, true);
    expect(f.fidgeting).toBe(false);
  });

  it('interrupt() cuts the animation immediately', () => {
    const { bus, log } = recorder();
    const f = new FidgetTracker(bosses['chanh-vang'], cfg, bus);
    f.update(cfg.fidgetAfterS, false);
    f.interrupt();
    expect(f.fidgeting).toBe(false);
    expect(log).toEqual(['boss:fidgetStarted', 'boss:fidgetEnded']);
  });

  it('other Bosses never fidget', () => {
    const { bus, log } = recorder();
    const f = new FidgetTracker(bosses['thay-do'], cfg, bus);
    f.update(100, false);
    expect(f.fidgeting).toBe(false);
    expect(log).toEqual([]);
  });
});

describe('traitConfigFromConfig', () => {
  it('throws naming the key when one is missing', () => {
    const { interact_radius: _d, ...rest } = config;
    expect(() => traitConfigFromConfig(rest as never)).toThrow('interact_radius');
  });
});

describe('interact zone', () => {
  it('radius is 2.2 m for Thay Do in the dark scene, 1.6 m elsewhere and for others', () => {
    expect(interactRadiusFor(bosses['thay-do'], DARK, cfg)).toBeCloseTo(2.2, 10);
    expect(interactRadiusFor(bosses['thay-do'], 'bep', cfg)).toBe(cfg.interactRadius);
    expect(interactRadiusFor(bosses['chanh-vang'], DARK, cfg)).toBe(cfg.interactRadius);
  });

  it('Thay Do fires zone:entered at 2.2 m in the dark scene; Chanh Vang does not', () => {
    const a = recorder();
    new InteractZoneTracker(bosses['thay-do'], cfg, a.bus).update('thief', DARK, 2.2);
    expect(a.log).toEqual(['zone:entered']);
    const b = recorder();
    new InteractZoneTracker(bosses['chanh-vang'], cfg, b.bus).update('thief', DARK, 2.2);
    expect(b.log).toEqual([]);
  });

  it('fires once per entry, then zone:left on exit', () => {
    const { bus, log } = recorder();
    const z = new InteractZoneTracker(bosses['chanh-vang'], cfg, bus);
    z.update('n', 'bep', 1.5);
    z.update('n', 'bep', 1.4);
    z.update('n', 'bep', 1.7);
    expect(log).toEqual(['zone:entered', 'zone:left']);
  });

  it('reset() forgets zones so the next update re-emits the entry', () => {
    const { bus, log } = recorder();
    const z = new InteractZoneTracker(bosses['chanh-vang'], cfg, bus);
    z.update('n', 'bep', 1.0);
    z.reset();
    z.update('n', 'bep', 1.0);
    expect(log).toEqual(['zone:entered', 'zone:entered']);
  });

  it('entering a zone interrupts a running tail-chase', () => {
    const { bus } = recorder();
    const f = new FidgetTracker(bosses['chanh-vang'], cfg, bus);
    f.update(cfg.fidgetAfterS, false);
    new InteractZoneTracker(bosses['chanh-vang'], cfg, bus, f).update('n', 'bep', 1.0);
    expect(f.fidgeting).toBe(false);
  });
});
