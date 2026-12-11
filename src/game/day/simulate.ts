// Headless day driver: plays a whole day through a GameSession without any engine
// (story day-flow-scenes/004). Used by the integration test and by the ?screen=ending debug query.
// Drives the same events the engine layer would: zone:entered, ui:choiceSelected, fetch result.

import type { GameSession } from './game-session';

/**
 * Plays the session to its ending. `picks[i]` is the choice index in story scene i (default 0);
 * `fetchPoints` is the result of the fetch scene. Steps 0.5 s of simulated time per loop.
 * Returns false if the day did not end within `maxSteps` (a bug guard), true otherwise.
 */
export function simulateDay(
  session: GameSession,
  sceneIds: readonly string[],
  picks: readonly number[],
  fetchPoints: number,
  maxSteps = 5000,
): boolean {
  session.start();
  for (let n = 0; n < maxSteps; n++) {
    if (session.ending) return true;
    const s = session.scene;
    const st = session.day.state;
    if (s && (st === 'SceneIntro' || st === 'Explore')) {
      session.bus.emit('zone:entered', { npc: 'sim' });
    } else if (s && st === 'Situation') {
      const idx = sceneIds.indexOf(s.id);
      session.bus.emit('ui:choiceSelected', { sceneId: s.id, choiceIndex: picks[idx] ?? 0 });
    } else if (s && st === 'Fetch') {
      session.completeFetch(fetchPoints);
    }
    session.update(0.5);
  }
  return session.ending !== null;
}
