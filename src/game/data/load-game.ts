// loadGameData(): loadAll() plus the ending and owner-reaction files, parsed and checked.
// Story day-flow-scenes/004. Pure TypeScript; the reader is injected (the browser build reads
// the JSON bundled into the page, since a single-file build cannot fetch from disk).

import { loadAll, LoadError, type DataReader, type LoadedData, type LoadOptions } from './load-all';
import { parseEndingRules, type EndingRules } from '../ending/tier';
import { parseEndings, type EndingsData } from '../ending/endings';
import type { OwnerReactionData } from '../owner/reaction';
import type { MotionData } from '../owner/motion';

/** Owner reaction data plus the pose -> animation clip table. */
export type OwnerData = OwnerReactionData & { pose_clips?: Record<string, string> } & Partial<MotionData>;

/** Everything the playable loop needs. */
export interface GameData extends LoadedData {
  rules: EndingRules;
  endings: EndingsData;
  owner: OwnerData;
}

async function readParsed<T>(read: DataReader, file: string, parse: (raw: unknown) => T): Promise<T> {
  let text: string;
  try {
    text = await read(file);
  } catch (e) {
    throw new LoadError(file, `cannot read: ${e instanceof Error ? e.message : String(e)}`);
  }
  try {
    return parse(JSON.parse(text));
  } catch (e) {
    throw new LoadError(file, e instanceof Error ? e.message : String(e));
  }
}

/**
 * Loads story, config, scenes, ending rules, endings and owner reactions.
 * @throws {LoadError} naming the first bad file.
 */
export async function loadGameData(read: DataReader, options: LoadOptions = {}): Promise<GameData> {
  const base = options.baseDir ?? 'data';
  const data = await loadAll(read, options);
  const rules = await readParsed(read, `${base}/ending-rules.json`, parseEndingRules);
  const endings = await readParsed(read, `${base}/endings.json`, parseEndings);
  const owner = await readParsed(read, `${base}/owner-reactions.json`, (raw) => {
    const o = raw as Partial<OwnerData> | null;
    if (!o || !o.scenes || !Array.isArray(o.poses) || typeof o.default_pose !== 'string' || !Array.isArray(o.affinity_levels)) {
      throw new Error('owner reactions: needs default_pose, poses, affinity_levels and scenes');
    }
    return o as OwnerData;
  });
  return { ...data, rules, endings, owner };
}
