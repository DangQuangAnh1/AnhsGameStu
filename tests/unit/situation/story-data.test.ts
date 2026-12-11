import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';

// Data test for story 002 (TR-situation-003): Boss-specific scene endings.
interface Ending { title: string; text: string }
interface Choice { label: string; endings: Record<string, Ending> }
interface Scene { id: string; kind: string; choices?: Choice[] }

const story = JSON.parse(readFileSync('data/story.json', 'utf8')) as { scenes: Scene[]; bosses: Record<string, unknown> };
const bossIds = Object.keys(story.bosses);
const choiceScenes = story.scenes.filter((s) => s.kind === 'choice');

// Label budget: two lines at body size on the button; ~24 chars per line.
const MAX_LABEL_CHARS = 36;

describe('story data: Boss endings', () => {
  it('has all three Bosses and the four scene ids', () => {
    expect(bossIds.sort()).toEqual(['banh-bao', 'chanh-vang', 'thay-do']);
    expect(story.scenes.map((s) => s.id)).toEqual(['kitchen', 'pettown', 'yard', 'livingroom']);
  });

  it('every choice has an ending for every Boss, all different in title and text', () => {
    for (const s of choiceScenes) {
      for (const c of s.choices!) {
        const cards = bossIds.map((b) => c.endings[b]);
        for (const card of cards) {
          expect(card, `${s.id}/${c.label}`).toBeDefined();
          expect(card!.title.length).toBeGreaterThan(0);
          expect(card!.text.length).toBeGreaterThan(0);
        }
        expect(new Set(cards.map((x) => x!.title)).size).toBe(bossIds.length);
        expect(new Set(cards.map((x) => x!.text)).size).toBe(bossIds.length);
      }
    }
  });

  it('labels fit two lines', () => {
    for (const s of choiceScenes) {
      for (const c of s.choices!) expect(c.label.length).toBeLessThanOrEqual(MAX_LABEL_CHARS);
    }
  });
});
