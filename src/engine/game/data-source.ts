// Reads the data/ JSON that the bundler put into the page, as a DataReader for loadGameData()
// (ADR-0003). A single-file build opened from disk cannot fetch, so the files travel inside it.

import type { DataReader } from '../../game/data/load-all';

const raw = import.meta.glob('../../../data/**/*.json', { query: '?raw', import: 'default', eager: true }) as Record<string, string>;

/** Reader over the bundled files: "data/story.json" -> its text. Rejects on an unknown path. */
export const bundledReader: DataReader = (path) => {
  const hit = Object.entries(raw).find(([k]) => k.endsWith(`/${path}`));
  return hit ? Promise.resolve(hit[1]) : Promise.reject(new Error(`not bundled: ${path}`));
};
