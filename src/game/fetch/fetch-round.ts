// Simplified Ball Fetch round (design/gdd/ball-fetch-minigame.md rules 1, 10; story day-flow-scenes/004).
// Pure TypeScript, no three import. The dog picks a ball up by walking within `pickRadius`; a new
// ball appears elsewhere in the yard. NOT implemented: throwing, delivering to the owner, streak score.

import type { Rng } from '../core/rng';
import type { WalkBounds } from '../dog/movement';

/** Tuning of one round (config `fetch_*`, story `fetchSeconds`, Boss `bonusSeconds`). */
export interface FetchTuning {
  seconds: number;
  /** Seconds added per ball picked up (Boss perk). */
  bonusSecondsPerBall: number;
  /** Balls needed for 0..3 points, ascending. */
  thresholds: readonly number[];
  pickRadius: number;
  /** A new ball appears at least this far from the dog. */
  minDogDistance: number;
  /**
   * Fixed spots of the first balls (data/scenes/yard.json `fetchBalls`), all lying at once so a few
   * are in the dog's first view. Empty or missing: one random ball, as before.
   */
  firstBalls?: readonly { x: number; z: number }[];
}

/** fetchPoints = largest i with balls >= thresholds[i] (GDD rule 10); 0 if none. */
export function fetchPoints(balls: number, thresholds: readonly number[]): number {
  let p = 0;
  thresholds.forEach((t, i) => { if (balls >= t) p = i; });
  return p;
}

/** A running round. */
export interface FetchRound {
  /** Advances the clock and checks the pickup. Ignored once done. */
  update(dtS: number, dog: { x: number; z: number }): void;
  /** The ball nearest to the dog (the one the arrow and the bot aim at). */
  readonly ball: { x: number; z: number };
  /** Every ball lying in the yard now (one unless `firstBalls` was given). */
  readonly balls: readonly { x: number; z: number }[];
  readonly count: number;
  readonly timeLeft: number;
  readonly done: boolean;
  /** Points 0..3 for the day; valid when done (also readable earlier). */
  readonly points: number;
}

/** Starts a round; ball positions come from the injected `rng` inside `area`. */
export function createFetchRound(tuning: FetchTuning, area: WalkBounds, rng: Rng, dog: { x: number; z: number }): FetchRound {
  let count = 0;
  let timeLeft = tuning.seconds;
  let done = false;
  const place = (from: { x: number; z: number }): { x: number; z: number } => {
    let p = { x: area.minX, z: area.minZ };
    for (let i = 0; i < 20; i++) {
      p = { x: area.minX + rng.next() * (area.maxX - area.minX), z: area.minZ + rng.next() * (area.maxZ - area.minZ) };
      if (Math.hypot(p.x - from.x, p.z - from.z) >= tuning.minDogDistance) break;
    }
    return p;
  };
  const balls = tuning.firstBalls && tuning.firstBalls.length > 0 ? tuning.firstBalls.map((b) => ({ x: b.x, z: b.z })) : [place(dog)];
  let last = { x: dog.x, z: dog.z };
  const nearest = (): { x: number; z: number } =>
    balls.reduce((a, b) => (Math.hypot(b.x - last.x, b.z - last.z) < Math.hypot(a.x - last.x, a.z - last.z) ? b : a));
  return {
    update(dtS, d) {
      if (done) return;
      last = { x: d.x, z: d.z };
      timeLeft = Math.max(0, timeLeft - dtS);
      for (let i = 0; i < balls.length; i++) {
        const b = balls[i]!;
        if (Math.hypot(d.x - b.x, d.z - b.z) <= tuning.pickRadius) {
          count++;
          timeLeft += tuning.bonusSecondsPerBall;
          balls[i] = place(d);
        }
      }
      if (timeLeft <= 0) done = true;
    },
    get ball() { return nearest(); },
    get balls() { return balls; },
    get count() { return count; },
    get timeLeft() { return timeLeft; },
    get done() { return done; },
    get points() { return fetchPoints(count, tuning.thresholds); },
  };
}
