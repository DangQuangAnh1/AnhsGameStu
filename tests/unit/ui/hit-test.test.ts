import { describe, expect, it } from 'vitest';
import config from '../../../data/config.json';
import story from '../../../data/story.json';
import theme from '../../../data/ui-theme.json';
import {
  buttonCenterLocal, cardContentFor, computeCardLayout, heightWorld, hitTest, layoutParamsFromConfig, wrapText,
  type CardContent, type CardSceneData, type Measure,
} from '../../../src/game/ui/card-layout';

// Deterministic fake font: every character is 0.55 em wide.
const measure: Measure = (text, px) => text.length * px * 0.55;
const sceneOf = (id: string) => story.scenes.find((s) => s.id === id) as unknown as CardSceneData;
const kitchen = sceneOf('kitchen');
const content: CardContent = cardContentFor(kitchen, 'Bánh Bao');
const params = (scale = 1) => ({ ...layoutParamsFromConfig(config, theme.layout), textScale: scale });

describe('heightWorld', () => {
  it('gives 5.2 cm for 1.5 deg and 8.7 cm for 2.5 deg at 2 m', () => {
    expect(heightWorld(2, 1.5)).toBeCloseTo(0.0524, 3);
    expect(heightWorld(2, 2.5)).toBeCloseTo(0.0873, 3);
  });
});

describe('computeCardLayout', () => {
  it('makes body cap height >= 5.2 cm and title >= 8.7 cm at 2 m', () => {
    const l = computeCardLayout(content, params(), measure);
    expect(l.bodyCapM).toBeGreaterThanOrEqual(0.052);
    expect(l.titleCapM).toBeGreaterThanOrEqual(0.0872);
  });
  it('keeps the canvas at most 1024 px wide', () => {
    const p = { ...params(), canvasWidthPx: 4096 };
    expect(layoutParamsFromConfig({ ...config, ui_canvas_width_px: { value: 4096 } }, theme.layout).canvasWidthPx).toBe(1024);
    expect(computeCardLayout(content, p, measure).pxPerM).toBeGreaterThan(0);
  });
  it('has four buttons >= 8 deg wide (28 cm) with >= 2 deg (7 cm) gaps', () => {
    const l = computeCardLayout(content, params(), measure);
    expect(l.buttons).toHaveLength(4);
    for (const b of l.buttons) expect(b.rect.w).toBeGreaterThanOrEqual(heightWorld(2, 8));
    for (let i = 1; i < 4; i++) {
      const gap = l.buttons[i].rect.y - (l.buttons[i - 1].rect.y + l.buttons[i - 1].rect.h);
      expect(gap).toBeGreaterThanOrEqual(heightWorld(2, 2) - 1e-9);
    }
  });
  it.each([1, 1.25, 1.5])('keeps every label within 2 lines and inside the card at text scale %s', (scale) => {
    const l = computeCardLayout(content, params(scale), measure);
    for (const b of l.buttons) {
      expect(b.overflow).toBe(false);
      expect(b.text.lines.length).toBeLessThanOrEqual(2);
      expect(b.rect.y + b.rect.h).toBeLessThanOrEqual(l.heightM);
    }
    expect(l.canvasH).toBeGreaterThan(0);
  });
  it('never drops words from a wrapped label', () => {
    const l = computeCardLayout(content, params(1.5), measure);
    l.buttons.forEach((b, i) => expect(b.text.lines.join(' ')).toBe(content.labels[i]));
  });
});

describe('wrapText', () => {
  it('splits a word wider than the line instead of cutting it', () => {
    const lines = wrapText('abcdefghij', 5 * 10 * 0.55, 10, 'body', measure);
    expect(lines.join('')).toBe('abcdefghij');
    expect(lines.length).toBeGreaterThan(1);
  });
  it('returns no lines for empty text', () => {
    expect(wrapText('  ', 100, 10, 'body', measure)).toEqual([]);
  });
});

describe('hitTest', () => {
  const l = computeCardLayout(content, params(), measure);
  const toUv = (c: { x: number; y: number }) => ({ u: (c.x + l.widthM / 2) / l.widthM, v: (c.y + l.heightM / 2) / l.heightM });
  it.each([0, 1, 2, 3])('hits button %i at its centre', (i) => {
    const { u, v } = toUv(buttonCenterLocal(l, i));
    expect(hitTest(l, u, v)).toBe(i);
  });
  it('misses in the gap between buttons and on the title', () => {
    const a = l.buttons[0].rect, b = l.buttons[1].rect;
    const yGap = (a.y + a.h + b.y) / 2;
    expect(hitTest(l, 0.5, 1 - yGap / l.heightM)).toBe(-1);
    expect(hitTest(l, 0.5, 1 - 0.1 / l.heightM)).toBe(-1);
  });
  it('misses outside the card uv range', () => {
    expect(hitTest(l, -0.1, 0.5)).toBe(-1);
    expect(hitTest(l, 0.5, 1.2)).toBe(-1);
  });
});

describe('cardContentFor', () => {
  it('fills the Boss name and upper-cases the title', () => {
    const c = cardContentFor(kitchen, 'Bánh Bao');
    expect(c.title).toBe('BÁNH BAO ĐÓI RỒI!');
    expect(c.question).toBe('Làm sao để chủ cho ăn?');
    expect(c.alert).toBe(false);
    expect(c.icons).toHaveLength(4);
  });
  it('puts the Boss name in the question and raises the alert on the thief card', () => {
    const c = cardContentFor(sceneOf('livingroom'), 'Thầy Đồ');
    expect(c.title).toBe('CÓ TRỘM!');
    expect(c.question).toBe('Thầy Đồ làm gì bây giờ?');
    expect(c.alert).toBe(true);
  });
  it('falls back to headline and intro when the card fields are missing', () => {
    const c = cardContentFor({ id: 'x', headline: 'Xin chào', intro: 'Hỏi gì?', choices: [{ label: 'A' }] }, 'Chanh Vàng');
    expect(c.title).toBe('XIN CHÀO');
    expect(c.question).toBe('Hỏi gì?');
    expect(c.icons).toEqual(['']);
  });
});

describe('computeCardLayout alert box', () => {
  it('reserves the "!" box left of the title only on an alert card', () => {
    expect(computeCardLayout(content, params(), measure).alertRect).toBeNull();
    const l = computeCardLayout(cardContentFor(sceneOf('livingroom'), 'Thầy Đồ'), params(), measure);
    expect(l.alertRect).not.toBeNull();
    expect(l.alertRect!.x + l.alertRect!.w).toBeLessThanOrEqual(l.title.x);
    expect(l.alertRect!.x).toBeGreaterThanOrEqual(0);
  });
});
