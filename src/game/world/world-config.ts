// World & Asset Loading tuning values, read from data/config.json (ADR-0003).
// Pure TypeScript, no three import. GDD: design/gdd/world-asset-loading.md (Tuning Knobs).
import type { ConfigData } from '../data/load-all';

/** Tuning values of the world system. */
export interface WorldConfig {
  /** SCENE_TRI_BUDGET: max triangles per scene. */
  sceneTriBudget: number;
  /** SCENE_DRAW_BUDGET: max draw calls per scene. */
  sceneDrawBudget: number;
  /** TEXTURE_MEM_BUDGET_MB: texture + mesh memory of the whole game, MB. */
  textureMemBudgetMb: number;
  /** SCENE_LOAD_TARGET_S: seconds until a scene is ready. */
  sceneLoadTargetS: number;
  /** Seconds one asset may take before it is replaced by the placeholder. */
  assetLoadTimeoutS: number;
  /** Minimum fraction of scene-owned resources released when leaving a scene. */
  sceneReleaseMinFraction: number;
  /** Hex colour of the placeholder box, e.g. "#EADBC3". */
  placeholderColor: string;
}

function num(config: ConfigData, key: string): number {
  const entry = config[key] as { value?: unknown } | undefined;
  if (!entry || typeof entry.value !== 'number' || !Number.isFinite(entry.value)) {
    throw new Error(`data/config.json: "${key}" must be an object with a numeric "value"`);
  }
  return entry.value;
}

/**
 * Reads the world tuning values from a loaded config.
 * @throws Error naming the key when one is missing or not numeric.
 * @example
 * const cfg = readWorldConfig(data.config);
 * cfg.sceneDrawBudget; // 100
 */
export function readWorldConfig(config: ConfigData): WorldConfig {
  const color = config.placeholder_color;
  if (typeof color !== 'string' || !/^#[0-9A-Fa-f]{6}$/.test(color)) {
    throw new Error('data/config.json: "placeholder_color" must be a #RRGGBB string');
  }
  return {
    sceneTriBudget: num(config, 'scene_tri_budget'),
    sceneDrawBudget: num(config, 'scene_draw_budget'),
    textureMemBudgetMb: num(config, 'texture_mem_budget_mb'),
    sceneLoadTargetS: num(config, 'scene_load_target_s'),
    assetLoadTimeoutS: num(config, 'asset_load_timeout_s'),
    sceneReleaseMinFraction: num(config, 'scene_release_min_fraction'),
    placeholderColor: color,
  };
}
