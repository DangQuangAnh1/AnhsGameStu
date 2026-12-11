// Draws one choice row on the card canvas (Canvas 2D). Story 003: normal / hover / pressed /
// selected (tick + 1.05) / locked (padlock). State never rides on colour alone.
// Look (figma moodboard): cream row, dark brown outline, [icon] "A." label, small key tag "1" on the right.

import theme from '../../../data/ui-theme.json';
import { ROW_LETTERS, type ButtonLayout } from '../../game/ui/card-layout';
import { visualFor, type ButtonState, type ButtonVisualTuning } from '../../game/ui/button-state';
import { drawCardIcon } from './card-icons';

interface StatePalette { fill: string; border: string; text: string; shadow: string | null; borderPx: number }

function palette(state: ButtonState): StatePalette {
  const c = theme.colors, k = theme.card, bw = theme.layout.row_border_px;
  switch (state) {
    case 'hover': return { fill: k.row_fill, border: c.sun_border, text: k.letter_ink, shadow: k.row_shadow, borderPx: bw * 1.5 };
    case 'pressed': return { fill: c.pressed, border: c.ink, text: c.card, shadow: null, borderPx: bw };
    case 'selected': return { fill: c.sun, border: c.sun_border, text: c.ink, shadow: c.sun_shadow, borderPx: bw * 1.5 };
    case 'locked': return { fill: c.beige, border: k.row_border, text: c.ink, shadow: null, borderPx: bw * 0.5 };
    default: return { fill: k.row_fill, border: k.row_border, text: k.letter_ink, shadow: k.row_shadow, borderPx: bw };
  }
}

/** Builds a CSS font string from a theme template, e.g. `fontString(theme.fonts.button, 40)`. */
export function fontString(template: string, px: number): string {
  return template.replace('{px}', String(Math.round(px)));
}

/**
 * Draws row `index` (0-based; letter A-D, key tag index + 1) in `state` with icon `iconId`.
 * `pxPerM` converts the layout metres to canvas pixels.
 */
export function drawChoiceButton(
  ctx: CanvasRenderingContext2D, b: ButtonLayout, index: number, state: ButtonState, pxPerM: number, tuning: ButtonVisualTuning, iconId = '',
): void {
  const v = visualFor(state, tuning);
  const pal = palette(state);
  const L = theme.layout;
  const x = b.rect.x * pxPerM, y = b.rect.y * pxPerM, w = b.rect.w * pxPerM, h = b.rect.h * pxPerM;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.scale(v.scale, v.scale);
  ctx.translate(-(x + w / 2), -(y + h / 2) + v.pressOffsetPx);
  if (pal.shadow) { ctx.fillStyle = pal.shadow; ctx.beginPath(); ctx.roundRect(x, y + L.row_shadow_px, w, h, L.row_corner_px); ctx.fill(); }
  ctx.fillStyle = pal.fill; ctx.strokeStyle = pal.border; ctx.lineWidth = pal.borderPx;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, L.row_corner_px); ctx.fill(); ctx.stroke();

  drawCardIcon(ctx, iconId, b.icon.x * pxPerM, b.icon.y * pxPerM, b.icon.w * pxPerM, L.icon_line_px);

  // "A." letter, then the label (layout already wrapped it to <= 2 lines where possible)
  ctx.fillStyle = pal.text; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = fontString(theme.fonts.button, b.text.fontPx);
  ctx.fillText(`${ROW_LETTERS[index] ?? String(index + 1)}.`, b.letterX * pxPerM, (b.text.y + 0.5 * b.text.lineHeightM) * pxPerM);
  b.text.lines.forEach((line, i) => ctx.fillText(line, b.text.x * pxPerM, (b.text.y + (i + 0.5) * b.text.lineHeightM) * pxPerM));

  // right side: tick / padlock, otherwise the key tag (keys 1-4 pick rows A-D)
  const r = b.icon.h * pxPerM * 0.5;
  const ix = x + w - r * 1.4, iy = y + h / 2;
  if (v.showTick) {
    ctx.strokeStyle = theme.colors.ink; ctx.lineWidth = r * 0.35; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(ix - r * 0.7, iy); ctx.lineTo(ix - r * 0.2, iy + r * 0.55); ctx.lineTo(ix + r * 0.8, iy - r * 0.6); ctx.stroke();
  } else if (v.showLock) {
    ctx.fillStyle = theme.colors.ink; ctx.strokeStyle = theme.colors.ink; ctx.lineWidth = r * 0.2;
    ctx.fillRect(ix - r * 0.6, iy - r * 0.1, r * 1.2, r * 0.9);
    ctx.beginPath(); ctx.arc(ix, iy - r * 0.1, r * 0.4, Math.PI, 0); ctx.stroke();
  } else {
    const t = r * 1.1;
    ctx.strokeStyle = state === 'pressed' ? theme.colors.card : theme.card.key_ink; ctx.lineWidth = Math.max(1, L.row_border_px * 0.5);
    ctx.beginPath(); ctx.roundRect(ix - t / 2, iy - t / 2, t, t, t * 0.2); ctx.stroke();
    ctx.fillStyle = state === 'pressed' ? theme.colors.card : theme.card.key_ink; ctx.textAlign = 'center';
    ctx.font = fontString(theme.fonts.button, t * 0.75);
    ctx.fillText(String(index + 1), ix, iy + t * 0.04);
  }
  ctx.restore();
}
