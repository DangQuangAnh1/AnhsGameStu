// Reduced-motion policy and the card "pop" curve (GDD rule 7; art bible 7a). Pure TypeScript.

/** User setting wins; with none, follow the system preference (prefers-reduced-motion). */
export function resolveReducedMotion(userSetting: boolean | undefined, systemPrefers: boolean): boolean {
  return userSetting ?? systemPrefers;
}

/**
 * Scale of the card while it appears. Without reduced motion: 0 -> (1 + overshoot) -> 1 over
 * `durationS` (the overshoot peak is at 70% of the time). With reduced motion the card is
 * at full size from the first frame: no bounce.
 *
 * @param elapsedS seconds since the card was shown
 */
export function popScale(elapsedS: number, durationS: number, overshoot: number, reduced: boolean): number {
  if (reduced || durationS <= 0 || elapsedS >= durationS) return 1;
  if (elapsedS <= 0) return 0;
  const p = elapsedS / durationS;
  const peak = 0.7;
  if (p < peak) { const q = p / peak; return (1 + overshoot) * (1 - (1 - q) * (1 - q)); }
  return 1 + overshoot * (1 - (p - peak) / (1 - peak));
}

/** True while the pop animation still has to run (the card must keep updating). */
export function isPopping(elapsedS: number, durationS: number, reduced: boolean): boolean {
  return !reduced && elapsedS < durationS;
}
