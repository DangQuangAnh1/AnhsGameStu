// loadAll(): reads and schema-checks data/story.json, data/scenes/*.json and
// data/config.json (ADR-0003). Pure TypeScript: the caller injects the reader
// (in the browser, a fetch wrapper), so tests need no real I/O.

/** Reads a data file as text. Rejects on a missing file or network error. */
export type DataReader = (path: string) => Promise<string>;

/** One scene entry of story.json. Extra fields are kept untouched. */
export interface StoryScene {
  id: string;
  [key: string]: unknown;
}

/** data/story.json. Only the fields this loader depends on are checked. */
export interface StoryData {
  scenes: StoryScene[];
  [key: string]: unknown;
}

/** One data/scenes/<id>.json layout file. */
export interface SceneLayout {
  id: string;
  /** Placed objects; defaults to [] (with a warning) when missing. */
  objects: unknown[];
  [key: string]: unknown;
}

/** data/config.json: tuning values, each `{ value, min, max, step }`. */
export interface ConfigData {
  seed: number;
  [key: string]: unknown;
}

/** Everything loadAll() returns. */
export interface LoadedData {
  story: StoryData;
  /** Layouts keyed by scene id. */
  scenes: Record<string, SceneLayout>;
  config: ConfigData;
  /** Human-readable notes about missing optional fields that fell back to defaults. */
  warnings: string[];
}

/** Options for loadAll(). */
export interface LoadOptions {
  /** Directory holding the data files, no trailing slash. Default "data". */
  baseDir?: string;
  /** A read taking longer than this fails with a LoadError instead of hanging. Default 10000. */
  timeoutMs?: number;
}

/** Default directory of the data files. */
export const DEFAULT_BASE_DIR = 'data';
/** Default per-file read timeout, in milliseconds. */
export const DEFAULT_TIMEOUT_MS = 10000;
/** Seed used when config.json has no numeric `seed`. */
export const DEFAULT_SEED = 1;

/**
 * Thrown when a data file is missing, unreadable, not valid JSON, fails its
 * schema, or times out. `file` names the offending file so the UI can show a
 * "Thu lai" (retry) card and call loadAll() again.
 */
export class LoadError extends Error {
  constructor(
    /** Path of the offending file, e.g. "data/scenes/park.json". */
    public readonly file: string,
    /** What was wrong. */
    public readonly reason: string,
  ) {
    super(`${file}: ${reason}`);
    this.name = 'LoadError';
  }
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

async function readJson(read: DataReader, file: string, timeoutMs: number): Promise<unknown> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new LoadError(file, `no response after ${timeoutMs} ms`)), timeoutMs);
  });
  let text: string;
  try {
    text = await Promise.race([read(file), timeout]);
  } catch (e) {
    if (e instanceof LoadError) throw e;
    throw new LoadError(file, `cannot read: ${e instanceof Error ? e.message : String(e)}`);
  } finally {
    clearTimeout(timer);
  }
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new LoadError(file, `invalid JSON: ${e instanceof Error ? e.message : String(e)}`);
  }
}

/**
 * Loads and validates all game data. Scene layouts are found through
 * story.json: each `scenes[].id` maps to `<baseDir>/scenes/<id>.json`.
 * Never hangs: every read is bounded by `timeoutMs`.
 *
 * @throws {LoadError} naming the first bad file (story, then config, then scenes in order).
 *
 * @example
 * try {
 *   const data = await loadAll((p) => fetch(p).then((r) => r.text()));
 * } catch (e) {
 *   if (e instanceof LoadError) showRetryCard(e.file, () => loadAll(reader));
 * }
 */
export async function loadAll(read: DataReader, options: LoadOptions = {}): Promise<LoadedData> {
  const base = options.baseDir ?? DEFAULT_BASE_DIR;
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const warnings: string[] = [];

  const storyFile = `${base}/story.json`;
  const story = parseStory(await readJson(read, storyFile, timeoutMs), storyFile);

  const configFile = `${base}/config.json`;
  const config = parseConfig(await readJson(read, configFile, timeoutMs), configFile, warnings);

  const scenes: Record<string, SceneLayout> = {};
  for (const scene of story.scenes) {
    const file = `${base}/scenes/${scene.id}.json`;
    scenes[scene.id] = parseScene(await readJson(read, file, timeoutMs), file, scene.id, warnings);
  }
  return { story, scenes, config, warnings };
}

function parseStory(raw: unknown, file: string): StoryData {
  if (!isObject(raw)) throw new LoadError(file, 'must be a JSON object');
  if (!Array.isArray(raw.scenes)) throw new LoadError(file, '"scenes" must be an array');
  const seen = new Set<string>();
  raw.scenes.forEach((s, i) => {
    if (!isObject(s) || typeof s.id !== 'string' || s.id === '') {
      throw new LoadError(file, `scenes[${i}] needs a non-empty string "id"`);
    }
    if (!/^[A-Za-z0-9_-]+$/.test(s.id)) {
      throw new LoadError(file, `scenes[${i}].id "${s.id}" may only use letters, digits, _ and -`);
    }
    if (seen.has(s.id)) throw new LoadError(file, `duplicate scene id "${s.id}"`);
    seen.add(s.id);
  });
  return raw as StoryData;
}

/** Tuning keys every run needs; a config.json without one fails at load, naming the file. */
export const REQUIRED_CONFIG_KEYS = [
  'base_walk_speed',
  'camera_height',
  'interact_radius',
  'dog_radius',
  'stick_deadzone',
] as const;

function parseConfig(raw: unknown, file: string, warnings: string[]): ConfigData {
  if (!isObject(raw)) throw new LoadError(file, 'must be a JSON object');
  for (const key of REQUIRED_CONFIG_KEYS) {
    const entry = raw[key];
    if (!isObject(entry) || typeof entry.value !== 'number' || !Number.isFinite(entry.value)) {
      throw new LoadError(file, `required key "${key}" needs a numeric "value"`);
    }
  }
  if (raw.seed === undefined) {
    warnings.push(`${file}: "seed" missing, using ${DEFAULT_SEED}`);
    return { ...raw, seed: DEFAULT_SEED };
  }
  if (typeof raw.seed !== 'number' || !Number.isFinite(raw.seed)) {
    throw new LoadError(file, '"seed" must be a finite number');
  }
  return raw as ConfigData;
}

function parseScene(raw: unknown, file: string, id: string, warnings: string[]): SceneLayout {
  if (!isObject(raw)) throw new LoadError(file, 'must be a JSON object');
  if (raw.id !== id) throw new LoadError(file, `"id" must be "${id}"`);
  if (raw.objects === undefined) {
    warnings.push(`${file}: "objects" missing, using []`);
    return { ...raw, id, objects: [] };
  }
  if (!Array.isArray(raw.objects)) throw new LoadError(file, '"objects" must be an array');
  return raw as SceneLayout;
}
