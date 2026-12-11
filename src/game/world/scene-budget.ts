// Scene budget math (GDD Formulas, ADR-0008). Pure TypeScript, no three import.
// The counters themselves come from src/engine/world/scene-budget.ts.

/** What a scene costs the renderer. */
export interface SceneCounters {
  triangles: number;
  drawCalls: number;
}

/** Limits a scene is checked against (from WorldConfig). */
export interface BudgetLimits {
  maxTriangles: number;
  maxDrawCalls: number;
}

/** Result of a budget check. */
export interface BudgetReport {
  /** True when both counters are within their limits. */
  ok: boolean;
  /** One human-readable line per exceeded limit (GDD: warn, never block). */
  warnings: string[];
}

/**
 * sceneTriangles <= SCENE_TRI_BUDGET and sceneDrawCalls <= SCENE_DRAW_BUDGET.
 * Exceeding only warns; it never stops the scene (GDD Edge Cases).
 * @example
 * evaluateSceneBudget({ triangles: 22400, drawCalls: 78 }, { maxTriangles: 25000, maxDrawCalls: 100 }).ok; // true
 */
export function evaluateSceneBudget(c: SceneCounters, limits: BudgetLimits, sceneId = 'scene'): BudgetReport {
  const warnings: string[] = [];
  if (c.triangles > limits.maxTriangles) {
    warnings.push(`[world] ${sceneId}: ${c.triangles} triangles > budget ${limits.maxTriangles}`);
  }
  if (c.drawCalls > limits.maxDrawCalls) {
    warnings.push(`[world] ${sceneId}: ${c.drawCalls} draw calls > budget ${limits.maxDrawCalls}`);
  }
  return { ok: warnings.length === 0, warnings };
}

/** Texture + mesh memory against TEXTURE_MEM_BUDGET_MB. */
export function isWithinMemoryBudget(bytes: number, budgetMb: number): boolean {
  return bytes <= budgetMb * 1024 * 1024;
}

/**
 * Fraction of the scene-owned resources released by leaving it.
 * `baseline` = resources before the scene loaded, `peak` = with the scene,
 * `after` = after unload. A scene that owned nothing counts as fully released.
 * @example
 * releasedFraction(10, 100, 12); // 0.977...
 */
export function releasedFraction(baseline: number, peak: number, after: number): number {
  const owned = peak - baseline;
  if (owned <= 0) return 1;
  return (peak - after) / owned;
}

/** Verdict on the "ready in <= SCENE_LOAD_TARGET_S" criterion. */
export type LoadTimeVerdict = 'NOT_MEASURED' | 'PASS' | 'FAIL';

/**
 * `readyMs` is undefined until measured on a Quest: the verdict is then
 * NOT_MEASURED, never a guess (ADR-0008).
 */
export function loadTimeVerdict(readyMs: number | undefined, targetS: number): LoadTimeVerdict {
  if (readyMs === undefined) return 'NOT_MEASURED';
  return readyMs <= targetS * 1000 ? 'PASS' : 'FAIL';
}

/** True for a query string containing `perf=1` (the in-game counter mode). */
export function isPerfMode(search: string): boolean {
  return new URLSearchParams(search).get('perf') === '1';
}

/** One line for the ?perf=1 overlay. */
export function formatCounters(c: SceneCounters, limits: BudgetLimits): string {
  return `tris ${c.triangles}/${limits.maxTriangles}  draws ${c.drawCalls}/${limits.maxDrawCalls}`;
}
