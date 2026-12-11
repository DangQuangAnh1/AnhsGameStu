// Draws the whole situation card into a 2D context (Canvas 2D; ADR-0004). Called only when the card is dirty.
// Look: design/art/reference/figma-moodboard.md "Thẻ lựa chọn" — cream card, dark brown frame with a thin
// inner line, centred upper-case title (red "!" box on the thief card), question line, rows A-D.

import theme from '../../../data/ui-theme.json';
import type { CardLayout, TextBlock } from '../../game/ui/card-layout';
import type { ButtonState, ButtonVisualTuning } from '../../game/ui/button-state';
import { drawChoiceButton, fontString } from './choice-button';

/** Returns a width-in-pixels measurer bound to `ctx`, for {@link computeCardLayout}. */
export function canvasMeasure(ctx: CanvasRenderingContext2D): (text: string, fontPx: number, role: 'title' | 'body' | 'button') => number {
  return (text, fontPx, role) => {
    ctx.font = fontString(theme.fonts[role], fontPx);
    setSpacing(ctx, role === 'title' ? theme.layout.title_letter_spacing_px : 0);
    const w = ctx.measureText(text).width;
    setSpacing(ctx, 0);
    return w;
  };
}

/** Canvas letterSpacing (Chrome 99+, Firefox 115+, Safari 18+); ignored where missing. */
function setSpacing(ctx: CanvasRenderingContext2D, px: number): void {
  if ('letterSpacing' in ctx) (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${px}px`;
}

function drawBlock(ctx: CanvasRenderingContext2D, b: TextBlock, pxPerM: number, font: string, color: string): void {
  ctx.font = fontString(font, b.fontPx); ctx.fillStyle = color; ctx.textAlign = b.align ?? 'left'; ctx.textBaseline = 'middle';
  b.lines.forEach((line, i) => ctx.fillText(line, b.x * pxPerM, (b.y + (i + 0.5) * b.lineHeightM) * pxPerM));
}

/**
 * Renders the card frame, the optional alert box, the title, the question and the rows in `states`.
 * Text sits on flat cream (art bible 7c: no pattern under text).
 */
export function drawCard(ctx: CanvasRenderingContext2D, layout: CardLayout, states: readonly ButtonState[], tuning: ButtonVisualTuning): void {
  const c = theme.card, L = theme.layout, k = layout.pxPerM;
  ctx.clearRect(0, 0, layout.canvasW, layout.canvasH);
  const bw = L.card_border_px;
  ctx.fillStyle = c.fill; ctx.strokeStyle = c.border; ctx.lineWidth = bw;
  ctx.beginPath(); ctx.roundRect(bw / 2, bw / 2, layout.canvasW - bw, layout.canvasH - bw, L.card_corner_px); ctx.fill(); ctx.stroke();
  // thin inner line: the retro double frame
  const inset = bw + L.inner_line_px * 1.5;
  ctx.strokeStyle = c.inner_line; ctx.lineWidth = L.inner_line_px;
  ctx.beginPath(); ctx.roundRect(inset, inset, layout.canvasW - inset * 2, layout.canvasH - inset * 2, Math.max(2, L.card_corner_px - inset / 2)); ctx.stroke();

  const a = layout.alertRect;
  if (a) {
    ctx.fillStyle = c.alert_fill; ctx.strokeStyle = c.alert_border; ctx.lineWidth = L.row_border_px;
    ctx.beginPath(); ctx.roundRect(a.x * k, a.y * k, a.w * k, a.h * k, L.alert_corner_px); ctx.fill(); ctx.stroke();
    ctx.fillStyle = c.alert_text; ctx.font = fontString(theme.fonts.title, a.h * k * 0.8);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('!', (a.x + a.w / 2) * k, (a.y + a.h / 2) * k + a.h * k * 0.04);
  }
  setSpacing(ctx, L.title_letter_spacing_px);
  drawBlock(ctx, layout.title, k, theme.fonts.title, c.title_ink);
  setSpacing(ctx, 0);
  drawBlock(ctx, layout.question, k, theme.fonts.body, c.question_ink);
  layout.buttons.forEach((b, i) => drawChoiceButton(ctx, b, i, states[i] ?? 'normal', k, tuning, layout.icons[i]));
}
