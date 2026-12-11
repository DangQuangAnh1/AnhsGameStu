// Small canvas-drawn icons for the choice rows (figma moodboard: an icon left of each row A-D).
// Simple readable shapes, no images, so the single-file build stays small. Colours: data/ui-theme.json "icons".

import theme from '../../../data/ui-theme.json';

type Ctx = CanvasRenderingContext2D;
type IconFn = (ctx: Ctx, s: number) => void; // draws in a 0..s box, origin top-left

const P = theme.icons;

function blob(ctx: Ctx, x: number, y: number, rx: number, ry: number, fill: string): void {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
}

function paw(ctx: Ctx, s: number): void {
  blob(ctx, s * 0.5, s * 0.64, s * 0.22, s * 0.18, P.fur);
  for (const [x, y] of [[0.24, 0.38], [0.4, 0.24], [0.6, 0.24], [0.76, 0.38]] as const) blob(ctx, s * x, s * y, s * 0.085, s * 0.1, P.fur);
}

function dogHead(ctx: Ctx, s: number, fur = P.fur): void {
  // ears, head, muzzle, eyes, nose
  ctx.fillStyle = fur;
  ctx.beginPath(); ctx.moveTo(s * 0.2, s * 0.42); ctx.lineTo(s * 0.26, s * 0.12); ctx.lineTo(s * 0.44, s * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.8, s * 0.42); ctx.lineTo(s * 0.74, s * 0.12); ctx.lineTo(s * 0.56, s * 0.3); ctx.closePath(); ctx.fill(); ctx.stroke();
  blob(ctx, s * 0.5, s * 0.52, s * 0.3, s * 0.28, fur);
  blob(ctx, s * 0.5, s * 0.66, s * 0.15, s * 0.11, P.fur_light);
  ctx.fillStyle = P.outline;
  for (const x of [0.39, 0.61]) { ctx.beginPath(); ctx.arc(s * x, s * 0.47, s * 0.04, 0, Math.PI * 2); ctx.fill(); }
  ctx.beginPath(); ctx.ellipse(s * 0.5, s * 0.61, s * 0.06, s * 0.04, 0, 0, Math.PI * 2); ctx.fill();
}

/** Wagging dog: head plus motion marks. */
function tail(ctx: Ctx, s: number): void {
  dogHead(ctx, s);
  ctx.beginPath(); ctx.moveTo(s * 0.06, s * 0.6); ctx.lineTo(s * 0.12, s * 0.7); ctx.moveTo(s * 0.94, s * 0.6); ctx.lineTo(s * 0.88, s * 0.7); ctx.stroke();
}

function bowl(ctx: Ctx, s: number): void {
  blob(ctx, s * 0.5, s * 0.42, s * 0.3, s * 0.08, P.red);
  ctx.fillStyle = P.steel;
  ctx.beginPath(); ctx.moveTo(s * 0.12, s * 0.45); ctx.lineTo(s * 0.88, s * 0.45); ctx.lineTo(s * 0.74, s * 0.78); ctx.lineTo(s * 0.26, s * 0.78); ctx.closePath(); ctx.fill(); ctx.stroke();
}

/** Bark: a megaphone with sound lines. */
function bark(ctx: Ctx, s: number): void {
  ctx.fillStyle = P.red;
  ctx.beginPath(); ctx.moveTo(s * 0.14, s * 0.4); ctx.lineTo(s * 0.34, s * 0.4); ctx.lineTo(s * 0.62, s * 0.18); ctx.lineTo(s * 0.62, s * 0.82); ctx.lineTo(s * 0.34, s * 0.6); ctx.lineTo(s * 0.14, s * 0.6); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s * 0.74, s * 0.34); ctx.lineTo(s * 0.88, s * 0.24);
  ctx.moveTo(s * 0.76, s * 0.5); ctx.lineTo(s * 0.92, s * 0.5);
  ctx.moveTo(s * 0.74, s * 0.66); ctx.lineTo(s * 0.88, s * 0.76); ctx.stroke();
}

/** Playing dead: a dog lying flat with "x" eyes. */
function sleep(ctx: Ctx, s: number): void {
  blob(ctx, s * 0.55, s * 0.66, s * 0.36, s * 0.14, P.fur);
  blob(ctx, s * 0.2, s * 0.56, s * 0.16, s * 0.14, P.fur);
  ctx.beginPath();
  ctx.moveTo(s * 0.13, s * 0.5); ctx.lineTo(s * 0.21, s * 0.58); ctx.moveTo(s * 0.21, s * 0.5); ctx.lineTo(s * 0.13, s * 0.58);
  ctx.stroke();
  ctx.font = `800 ${Math.round(s * 0.3)}px sans-serif`; ctx.fillStyle = P.blue; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('z', s * 0.72, s * 0.26);
}

function bone(ctx: Ctx, s: number): void {
  ctx.save(); ctx.translate(s / 2, s / 2); ctx.rotate(-Math.PI / 4); ctx.translate(-s / 2, -s / 2);
  ctx.fillStyle = P.white;
  ctx.beginPath(); ctx.rect(s * 0.28, s * 0.42, s * 0.44, s * 0.16); ctx.fill(); ctx.stroke();
  for (const [x, y] of [[0.24, 0.4], [0.24, 0.6], [0.76, 0.4], [0.76, 0.6]] as const) blob(ctx, s * x, s * y, s * 0.1, s * 0.1, P.white);
  ctx.fillRect(s * 0.27, s * 0.435, s * 0.46, s * 0.13);
  ctx.restore();
}

function ball(ctx: Ctx, s: number): void {
  blob(ctx, s * 0.5, s * 0.5, s * 0.32, s * 0.32, P.blue);
  ctx.fillStyle = P.yellow;
  for (const [x, y] of [[0.4, 0.38], [0.62, 0.5], [0.42, 0.64]] as const) { ctx.beginPath(); ctx.arc(s * x, s * y, s * 0.07, 0, Math.PI * 2); ctx.fill(); }
}

/** Rubber chicken: yellow body, red comb, orange beak. */
function chicken(ctx: Ctx, s: number): void {
  blob(ctx, s * 0.46, s * 0.6, s * 0.28, s * 0.2, P.yellow);
  blob(ctx, s * 0.7, s * 0.34, s * 0.13, s * 0.13, P.yellow);
  ctx.fillStyle = P.red; ctx.beginPath(); ctx.moveTo(s * 0.62, s * 0.22); ctx.lineTo(s * 0.68, s * 0.1); ctx.lineTo(s * 0.74, s * 0.2); ctx.lineTo(s * 0.8, s * 0.12); ctx.lineTo(s * 0.8, s * 0.26); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = P.fur; ctx.beginPath(); ctx.moveTo(s * 0.82, s * 0.32); ctx.lineTo(s * 0.95, s * 0.36); ctx.lineTo(s * 0.82, s * 0.4); ctx.closePath(); ctx.fill(); ctx.stroke();
}

/** A flip-flop (the shop owner's slipper). */
function slipper(ctx: Ctx, s: number): void {
  ctx.save(); ctx.translate(s / 2, s / 2); ctx.rotate(-Math.PI / 5);
  blob(ctx, 0, 0, s * 0.18, s * 0.38, P.blue);
  ctx.strokeStyle = P.white; ctx.lineWidth = s * 0.06;
  ctx.beginPath(); ctx.moveTo(-s * 0.13, s * 0.02); ctx.lineTo(0, -s * 0.2); ctx.lineTo(s * 0.13, s * 0.02); ctx.stroke();
  ctx.restore();
}

/** Running dog: body leaning forward with stretched legs. */
function run(ctx: Ctx, s: number): void {
  ctx.fillStyle = P.fur;
  ctx.beginPath(); ctx.moveTo(s * 0.12, s * 0.8); ctx.lineTo(s * 0.3, s * 0.56); ctx.lineTo(s * 0.62, s * 0.5); ctx.lineTo(s * 0.86, s * 0.74); ctx.lineTo(s * 0.7, s * 0.62); ctx.lineTo(s * 0.34, s * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
  blob(ctx, s * 0.44, s * 0.52, s * 0.22, s * 0.12, P.fur);
  blob(ctx, s * 0.72, s * 0.34, s * 0.13, s * 0.11, P.fur);
  ctx.beginPath(); ctx.moveTo(s * 0.64, s * 0.26); ctx.lineTo(s * 0.66, s * 0.12); ctx.lineTo(s * 0.74, s * 0.24); ctx.closePath(); ctx.fillStyle = P.fur; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(s * 0.2, s * 0.46); ctx.lineTo(s * 0.06, s * 0.36); ctx.stroke(); // tail
}

function eye(ctx: Ctx, s: number): void {
  ctx.fillStyle = P.white;
  ctx.beginPath(); ctx.moveTo(s * 0.08, s * 0.5); ctx.quadraticCurveTo(s * 0.5, s * 0.08, s * 0.92, s * 0.5); ctx.quadraticCurveTo(s * 0.5, s * 0.92, s * 0.08, s * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
  blob(ctx, s * 0.5, s * 0.5, s * 0.16, s * 0.16, P.blue);
  ctx.fillStyle = P.outline; ctx.beginPath(); ctx.arc(s * 0.5, s * 0.5, s * 0.07, 0, Math.PI * 2); ctx.fill();
}

/** Icon id -> drawer. Unknown ids draw a paw. */
export const CARD_ICONS: Readonly<Record<string, IconFn>> = {
  paw, tail, bowl, bark, sleep, bone, ball, chicken, slipper, run, eye, dog: dogHead,
};

/**
 * Draws the framed icon box at (x, y) with side `side` pixels: a small cream square with a dark
 * outline, and icon `id` inside. `linePx` is the outline width.
 */
export function drawCardIcon(ctx: Ctx, id: string, x: number, y: number, side: number, linePx: number): void {
  ctx.save();
  ctx.fillStyle = P.box_fill; ctx.strokeStyle = P.outline; ctx.lineWidth = linePx;
  ctx.beginPath(); ctx.roundRect(x, y, side, side, linePx * 1.5); ctx.fill(); ctx.stroke();
  const inset = side * 0.1, s = side - inset * 2;
  ctx.translate(x + inset, y + inset);
  ctx.lineWidth = Math.max(1, linePx * 0.8); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = P.outline;
  (CARD_ICONS[id] ?? paw)(ctx, s);
  ctx.restore();
}
