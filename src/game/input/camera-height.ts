// Camera height helper (TR-input-001). Pure logic, no three import (ADR-0002).
// Design: design/gdd/dog-controller-xr-input.md Core Rule 1 (CAMERA_HEIGHT, fixed eye height).

/** A tuning entry of data/config.json. */
export interface TuningValue {
  value: number;
  min: number;
  max: number;
}

/**
 * Reads the eye height above the floor from a config entry. Non-finite values fall
 * back to `min`; others are clamped into [min, max] (GDD safe range).
 *
 * @example
 * const h = resolveCameraHeight(config.camera_height); // 0.45
 */
export function resolveCameraHeight(entry: TuningValue): number {
  if (!Number.isFinite(entry.value)) return entry.min;
  return Math.min(entry.max, Math.max(entry.min, entry.value));
}

/**
 * World Y of the eye for a floor at `floorY`. Used on desktop; in WebXR the
 * "local-floor" reference space is the floor, so the same value applies.
 *
 * @example
 * eyeY(0, 0.45); // 0.45
 */
export function eyeY(floorY: number, height: number): number {
  return floorY + height;
}
