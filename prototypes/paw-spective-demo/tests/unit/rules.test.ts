// Vitest: the rules in src/game/, run in Node with no browser.
import { describe, expect, it } from 'vitest';
import config from '../../data/config.json';
import { IDLE, STEP, blocked, makeRng, newState, ownerDistance, update, type Input, type Room, type State } from '../../src/game/rules';

const tuning = {
  reactSeconds: config.reactSeconds.value, walkSpeed: config.walkSpeed.value,
  turnSpeed: config.turnSpeed.value, talkRadius: config.talkRadius.value,
  jumpSpeed: config.jumpSpeed.value, gravity: config.gravity.value,
};
const scenario = config.scenario;
const room: Room = config.room;
const run = (s: State, input: Partial<Input>, steps = 1): void => {
  for (let i = 0; i < steps; i++) update(s, { ...IDLE, ...input }, scenario, room, tuning, STEP);
};
/** Walks straight at the owner until the situation starts. */
function walkToOwner(s: State): void {
  for (let i = 0; i < 600 && s.phase === 'roam'; i++) {
    const h = Math.atan2(-(room.owner.x - s.x), -(room.owner.z - s.z));
    s.heading = h;
    run(s, { forward: 1 });
  }
}

describe('makeRng', () => {
  it('repeats the same numbers for the same seed', () => {
    const a = makeRng(7), b = makeRng(7);
    expect([a(), a()]).toEqual([b(), b()]);
  });
});

describe('walking', () => {
  it('starts free to walk, away from the owner', () => {
    const s = newState();
    expect(s.phase).toBe('roam');
    expect(ownerDistance(s, room)).toBeGreaterThan(tuning.talkRadius);
    expect(blocked(s.x, s.z, room)).toBe(false);
  });

  it('walks forward at walkSpeed', () => {
    const s = newState();
    s.x = -2; // a clear lane along the left, away from the owner
    run(s, { forward: 1 }, 30);
    expect(s.z).toBeCloseTo(-tuning.walkSpeed * 0.5, 6);
  });

  it('turns with held keys and with look', () => {
    const s = newState();
    run(s, { turn: 1 }, 60);
    expect(s.heading).toBeCloseTo(-tuning.turnSpeed, 6);
    run(s, { look: 0.5 });
    expect(s.heading).toBeCloseTo(-tuning.turnSpeed + 0.5, 6);
  });

  it('stops at the walls and never enters an obstacle', () => {
    const s = newState();
    s.heading = Math.PI / 2; // facing -x
    run(s, { forward: 1 }, 600);
    expect(s.x).toBeCloseTo(room.bounds.minX + room.dogRadius, 1);
    s.x = 4.0; s.z = -3.0; s.heading = -Math.PI / 2; // facing +x, at the right wall, away from the door
    run(s, { forward: 1 }, 300);
    expect(blocked(s.x, s.z, room)).toBe(false);
    expect(s.x).toBeLessThanOrEqual(4.95 - room.dogRadius + 1e-9);
  });
});

describe('the door', () => {
  const atDoor = (): State => { const s = newState(); s.x = 4.5; s.z = room.door!.z; s.heading = -Math.PI / 2; return s; };

  it('is shut at the start and stops the dog', () => {
    const s = atDoor();
    expect(s.doorOpen).toBe(false);
    run(s, { forward: 1 }, 120);
    expect(s.x).toBeLessThan(room.door!.rect.minX);
  });

  it('opens with Enter from close by, and the dog walks out into the yard', () => {
    const s = atDoor();
    run(s, { confirm: true });
    expect(s.doorOpen).toBe(true);
    run(s, { forward: 1 }, 120);
    expect(s.x).toBeGreaterThan(room.door!.rect.maxX + room.dogRadius);
  });

  it('does not shut on a dog standing in the doorway', () => {
    const s = atDoor();
    run(s, { confirm: true });
    s.x = room.door!.x;
    run(s, { confirm: true });
    expect(s.doorOpen).toBe(true);
  });

  it('ignores Enter from far away', () => {
    const s = newState();
    run(s, { confirm: true });
    expect(s.doorOpen).toBe(false);
  });
});

describe('jumping', () => {
  it('rises to v squared over 2g and lands back on the floor', () => {
    const s = newState();
    run(s, { jump: true });
    let top = 0;
    for (let i = 0; i < 120; i++) { run(s, {}); top = Math.max(top, s.y); }
    expect(top).toBeCloseTo(tuning.jumpSpeed ** 2 / (2 * tuning.gravity), 1);
    expect(s.y).toBe(0);
    expect(s.vy).toBe(0);
  });

  it('cannot jump again in mid-air', () => {
    const s = newState();
    run(s, { jump: true });
    run(s, {}, 5);
    const vy = s.vy;
    run(s, { jump: true });
    expect(s.vy).toBeLessThan(vy);
  });
});

describe('the situation', () => {
  it('starts when the dog reaches the owner, facing them', () => {
    const s = newState();
    walkToOwner(s);
    expect(s.phase).toBe('ask');
    expect(ownerDistance(s, room)).toBeLessThanOrEqual(tuning.talkRadius);
  });

  it('moves the highlight, confirms, reacts, then shows the ending', () => {
    const s = newState();
    walkToOwner(s);
    run(s, { move: -1 });
    expect(s.cursor).toBe(scenario.choices.length - 1);
    run(s, { confirm: true });
    expect(s.phase).toBe('react');
    run(s, {}, Math.ceil(tuning.reactSeconds / STEP));
    expect(s.phase).toBe('end');
  });

  it('does not walk while asking', () => {
    const s = newState();
    walkToOwner(s);
    const at = [s.x, s.z];
    run(s, { forward: 1 }, 30);
    expect([s.x, s.z]).toEqual(at);
  });

  it('picks directly with a number key, and ignores one out of range', () => {
    const s = newState();
    walkToOwner(s);
    run(s, { direct: 9 });
    expect(s.phase).toBe('ask');
    run(s, { direct: 3 });
    expect(s.pick).toBe(3);
  });

  it('goes back to walking, and asks again only after the dog walks away', () => {
    const s = newState();
    walkToOwner(s);
    run(s, { direct: 0 });
    run(s, {}, 1000);
    run(s, { confirm: true });
    expect(s.phase).toBe('roam');
    run(s, {}, 10);
    expect(s.phase).toBe('roam'); // still beside the owner, not asked again
    s.heading += Math.PI;
    run(s, { forward: 1 }, 60);
    walkToOwner(s);
    expect(s.phase).toBe('ask');
  });

  it('gives every choice a different ending', () => {
    expect(new Set(scenario.choices.map(c => c.ending)).size).toBe(scenario.choices.length);
  });
});
