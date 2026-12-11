import { describe, it, expect } from 'vitest';
import endingsJson from '../../../data/endings.json';
import config from '../../../data/config.json';
import rules from '../../../data/ending-rules.json';
import { parseEndings, lookupEnding } from '../../../src/game/ending/endings';
import { endingId, parseEndingRules } from '../../../src/game/ending/tier';

const BOSSES = ['chanh-vang', 'thay-do', 'banh-bao'];
const data = parseEndings(endingsJson);
const tierCount = parseEndingRules(rules).tiers.length;
const banned = (config.banned_words as string[]).map((w) => w.toLowerCase());

describe('endings data', () => {
  it('has a non-empty title and text for every boss and tier', () => {
    for (const b of BOSSES) {
      for (let t = 0; t < tierCount; t++) {
        const r = lookupEnding(data, endingId(b, { tier: t, secretMatch: false }));
        expect(r.usedFallback, `${b}-${t}`).toBe(false);
        expect(r.ending.title.trim()).not.toBe('');
        expect(r.ending.text.trim()).not.toBe('');
      }
    }
  });
  it('has the secret ending titled Diễn viên xuất sắc', () => {
    const r = lookupEnding(data, endingId('chanh-vang', { tier: 3, secretMatch: true }));
    expect(r.ending.title).toBe('Diễn viên xuất sắc');
    expect(r.ending.text.trim()).not.toBe('');
  });
  it('totals 13 distinct titles', () => {
    const titles = BOSSES.flatMap((b) => data.bosses[b].map((e) => e.title)).concat(data.secret.title);
    expect(titles).toHaveLength(13);
    expect(new Set(titles).size).toBe(13);
  });
  it('contains no banned words', () => {
    const all = JSON.stringify(endingsJson).toLowerCase();
    expect(banned.filter((w) => all.includes(w))).toEqual([]);
  });
  it('falls back to Một ngày trôi qua with a warning for a missing cell', () => {
    const r = lookupEnding(data, 'unknown-boss-1');
    expect(r.usedFallback).toBe(true);
    expect(r.ending.title).toBe('Một ngày trôi qua');
    expect(r.warnings).toHaveLength(1);
    expect(lookupEnding(data, 'chanh-vang-9').usedFallback).toBe(true);
  });
  it('rejects data without a fallback', () => {
    expect(() => parseEndings({ secret: data.secret, bosses: {} })).toThrow();
  });
});
