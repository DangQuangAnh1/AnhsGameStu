// Ending texts lookup. Implements design/gdd/ending-collection.md (Core Rule 3, Edge Case
// "missing endings cell") - story ending-collection/story-002. Pure logic, no I/O.
// Texts live in data/endings.json (ADR-0003); the caller injects the parsed data.

/** One ending card. */
export interface EndingText {
  title: string;
  text: string;
}

/** Shape of data/endings.json. `bosses[bossId][tier]`, tier 0 is best. */
export interface EndingsData {
  fallback: EndingText;
  secret: EndingText;
  bosses: Record<string, EndingText[]>;
}

/** Result of a lookup. */
export interface EndingLookup {
  ending: EndingText;
  /** True when the fallback was used because the cell is missing or empty. */
  usedFallback: boolean;
  warnings: string[];
}

const isText = (v: unknown): v is EndingText => {
  const t = v as EndingText | null;
  return !!t && typeof t.title === 'string' && t.title.trim() !== '' && typeof t.text === 'string' && t.text.trim() !== '';
};

/**
 * Validates raw JSON into EndingsData. Individual boss cells are NOT required here
 * (a missing cell falls back at lookup time); `fallback` and `secret` are.
 * @throws Error when fallback, secret or bosses is malformed.
 */
export function parseEndings(raw: unknown): EndingsData {
  const r = raw as Partial<EndingsData> | null;
  if (!r || !isText(r.fallback)) throw new Error('endings: "fallback" needs a non-empty title and text');
  if (!isText(r.secret)) throw new Error('endings: "secret" needs a non-empty title and text');
  if (!r.bosses || typeof r.bosses !== 'object' || Array.isArray(r.bosses)) {
    throw new Error('endings: "bosses" must be an object');
  }
  return r as EndingsData;
}

/**
 * Finds the ending card of an id from `endingId()` ("secret" or "<bossId>-<tier>").
 * A missing or empty cell yields the generic fallback and a warning; never throws.
 */
export function lookupEnding(data: EndingsData, id: string): EndingLookup {
  if (id === 'secret') return { ending: data.secret, usedFallback: false, warnings: [] };
  const cut = id.lastIndexOf('-');
  const boss = cut > 0 ? id.slice(0, cut) : '';
  const tier = cut > 0 ? Number(id.slice(cut + 1)) : NaN;
  const cell = Number.isInteger(tier) ? data.bosses[boss]?.[tier] : undefined;
  if (isText(cell)) return { ending: cell, usedFallback: false, warnings: [] };
  return { ending: data.fallback, usedFallback: true, warnings: [`ending "${id}" missing in endings data, using fallback`] };
}
