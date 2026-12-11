import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

const readJson = (p: string): Record<string, unknown> => JSON.parse(readFileSync(p, 'utf8'));
const config = readJson('data/config.json');
const banned = (config.banned_words as string[]).map((w) => w.toLowerCase());

/** Collects every string value (a spoken or displayed line) in a JSON tree, with its path. */
function strings(node: unknown, path = ''): Array<{ path: string; text: string }> {
  if (typeof node === 'string') return [{ path, text: node }];
  if (Array.isArray(node)) return node.flatMap((v, i) => strings(v, `${path}[${i}]`));
  if (node && typeof node === 'object') {
    return Object.entries(node).flatMap(([k, v]) => strings(v, path ? `${path}.${k}` : k));
  }
  return [];
}

function scan(file: string): string[] {
  return strings(readJson(file)).flatMap(({ path, text }) =>
    banned.filter((w) => text.toLowerCase().includes(w)).map((w) => `${file}:${path} contains "${w}"`),
  );
}

describe('banned words in dialogue data', () => {
  it('the banned word list exists and is non-empty', () => {
    expect(banned.length).toBeGreaterThan(0);
  });
  it('data/owner-reactions.json has no banned word', () => {
    expect(scan('data/owner-reactions.json')).toEqual([]);
  });
  it('data/story.json has no banned word', () => {
    expect(scan('data/story.json')).toEqual([]);
  });
});
