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
  /** Where the ball lies now. */
  readonly ball: { x: number; z: number };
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
  let ball = place(dog);
  return {
    update(dtS, d) {
      if (done) return;
      timeLeft = Math.max(0, timeLeft - dtS);
      if (Math.hypot(d.x - ball.x, d.z - ball.z) <= tuning.pickRadius) {
        count++;
        timeLeft += tuning.bonusSecondsPerBall;
        ball = place(d);
      }
      if (timeLeft <= 0) done = true;
    },
    get ball() { return ball; },
    get count() { return count; },
    get timeLeft() { return timeLeft; },
    get done() { return done; },
    get points() { return fetchPoints(count, tuning.thresholds); },
  };
}
