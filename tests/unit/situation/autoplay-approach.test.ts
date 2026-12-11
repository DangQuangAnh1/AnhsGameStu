// Vitest: the autoplay bot (src/engine/game/game-app.ts ?autoplay=1) walks to the NPC of every
// scene with the real movement code, colliders and interact radius, for every Boss.
// Lỗi: ở pettown chó dí mũi vào quầy kính (0.4 m), kính phủ kín màn, chủ tiệm bị khuất và
// page-shot --software hết hạn thời gian (ảnh đen). Test khẳng định: không NaN, không kẹt,
// tới được vùng tương tác, đứng cách quầy đủ xa, và góc nhìn khi mở thẻ hữu hạn.
// Pure: data imported as JSON, no three, no file I/O.
import { describe, expect, it } from 'vitest';
import config from '../../../data/config.json';
import story from '../../../data/story.json';
import kitchen from '../../../data/scenes/kitchen.json';
import pettown from '../../../data/scenes/pettown.json';
import yard from '../../../data/scenes/yard.json';
import livingroom from '../../../data/scenes/livingroom.json';
import { movementTuningFromConfig, stepDog, type DogPosition, type MovementConfig, type Obstacle } from '../../../src/game/dog/movement';
import { parseSceneSpec, type SceneSpec } from '../../../src/game/world/scene-layout';
import { parseBosses, BOSS_IDS } from '../../../src/game/boss/boss-data';
import { interactRadiusFor, traitConfigFromConfig } from '../../../src/game/boss/traits';
import { sceneInteractRadius, situationPitch } from '../../../src/game/situation/look';
import type { SceneLayout } from '../../../src/game/data/load-all';

const layouts = { kitchen, pettown, yard, livingroom } as unknown as Record<string, SceneLayout>;
const cfg = config as unknown as Record<string, { value: number }>;
const tuning = movementTuningFromConfig(config as unknown as MovementConfig);
const traitCfg = traitConfigFromConfig(config as never);
const bosses = parseBosses((story as { bosses: unknown }).bosses, []);
const DT = 1 / 60;
/** Bot walk time limit: the day's auto-lead hint starts later than this, so the bot must arrive alone. */
const MAX_SECONDS = 20;
const DEG = Math.PI / 180;

function gap(p: DogPosition, o: Obstacle): number {
  const cx = Math.min(o.maxX, Math.max(o.minX, p.x));
  const cz = Math.min(o.maxZ, Math.max(o.minZ, p.z));
  return Math.hypot(p.x - cx, p.z - cz);
}

/** Same rule as the bot in game-app.ts: face the NPC, stick forward, until inside the radius. */
function approach(spec: SceneSpec, radius: number, speedMultiplier: number, bodyRadius: number): { at: DogPosition; seconds: number } {
  let p: DogPosition = { x: spec.dog.x, z: spec.dog.z };
  const npc = { x: spec.owner.x, z: spec.owner.z };
  for (let t = 0; t < MAX_SECONDS; t += DT) {
    if (Math.hypot(p.x - npc.x, p.z - npc.z) <= radius) return { at: p, seconds: t };
    const yaw = Math.atan2(-(npc.x - p.x), -(npc.z - p.z));
    p = stepDog(p, { stick: { x: 0, y: 1 }, yaw, speedMultiplier, bodyRadius }, tuning, spec.colliders, DT, spec.walkable);
    expect(Number.isFinite(p.x) && Number.isFinite(p.z)).toBe(true);
  }
  return { at: p, seconds: Infinity };
}

const choiceScenes = ['kitchen', 'pettown', 'livingroom'];

describe('autoplay bot reaches the NPC in every choice scene', () => {
  for (const sceneId of choiceScenes) {
    for (const bossId of BOSS_IDS) {
      it(`${sceneId} / ${bossId}: no NaN, not stuck, inside the radius`, () => {
        const spec = parseSceneSpec(sceneId, layouts);
        const boss = bosses[bossId];
        const radius = sceneInteractRadius(interactRadiusFor(boss, sceneId, traitCfg), spec.npc, cfg.npc_behind_counter_radius_bonus_m!.value);
        const { at, seconds } = approach(spec, radius, boss.speedMultiplier, boss.bodyRadius);
        expect(seconds).toBeLessThan(MAX_SECONDS);
        const d = Math.hypot(at.x - spec.owner.x, at.z - spec.owner.z);
        const pitch = situationPitch({
          eyeY: cfg.camera_height!.value, npcTopY: spec.npc.y + 1.7, distance: d,
          maxPitch: cfg.situation_look_pitch_deg!.value * DEG,
          headAboveCentre: cfg.situation_head_above_centre_deg!.value * DEG,
          limit: cfg.camera_pitch_limit_deg!.value * DEG,
        });
        expect(Number.isFinite(pitch)).toBe(true);
        expect(pitch).toBeLessThanOrEqual(cfg.situation_look_pitch_deg!.value * DEG + 1e-9);
      });
    }
  }

  it('pettown: the dog stops well before the glass counter (it does not fill the view)', () => {
    const spec = parseSceneSpec('pettown', layouts);
    expect(spec.npc.behindCounter).toBe(true);
    // Counter boxes straight from the scene file (parsed colliders drop their ids).
    const counters: Obstacle[] = (pettown.colliders as { id: string; x: number; z: number; w: number; d: number }[])
      .filter((c) => c.id.startsWith('counter'))
      .map((c) => ({ minX: c.x - c.w / 2, maxX: c.x + c.w / 2, minZ: c.z - c.d / 2, maxZ: c.z + c.d / 2 }));
    expect(counters.length).toBeGreaterThan(0);
    for (const bossId of BOSS_IDS) {
      const boss = bosses[bossId];
      const radius = sceneInteractRadius(interactRadiusFor(boss, 'pettown', traitCfg), spec.npc, cfg.npc_behind_counter_radius_bonus_m!.value);
      const { at } = approach(spec, radius, boss.speedMultiplier, boss.bodyRadius);
      const nearest = Math.min(...counters.map((o) => gap(at, o)));
      // The old radius (1.6 m) stopped the dog 0.42 m from the case; the eye must stay >= 0.8 m away.
      expect(nearest).toBeGreaterThanOrEqual(0.8);
    }
  });
});

describe('situationPitch', () => {
  const base = { eyeY: 0.45, npcTopY: 1.75, distance: 1.6, maxPitch: 22 * DEG, headAboveCentre: 21 * DEG, limit: 80 * DEG };
  it('never exceeds the configured tilt', () => {
    expect(situationPitch({ ...base, npcTopY: 5 })).toBeCloseTo(22 * DEG, 9);
  });
  it('lowers the tilt for a short NPC far away', () => {
    expect(situationPitch({ ...base, npcTopY: 1.3, distance: 2.3 })).toBeLessThan(22 * DEG);
  });
  it('never returns NaN for broken input', () => {
    for (const bad of [NaN, Infinity, -Infinity]) {
      expect(Number.isFinite(situationPitch({ ...base, npcTopY: bad }))).toBe(true);
      expect(Number.isFinite(situationPitch({ ...base, distance: bad }))).toBe(true);
      expect(Number.isFinite(situationPitch({ ...base, eyeY: bad }))).toBe(true);
    }
    expect(Number.isFinite(situationPitch({ ...base, distance: 0 }))).toBe(true);
  });
});

describe('sceneInteractRadius', () => {
  it('adds the bonus only behind a counter', () => {
    expect(sceneInteractRadius(1.6, {}, 0.7)).toBe(1.6);
    expect(sceneInteractRadius(1.6, { behindCounter: true }, 0.7)).toBeCloseTo(2.3, 9);
    expect(sceneInteractRadius(1.6, { behindCounter: true }, NaN)).toBe(1.6);
  });
});
