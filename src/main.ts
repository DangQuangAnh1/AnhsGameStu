// The page. Default: the playable loop (title -> Boss select -> four scenes -> ending), built in
// src/engine/game/game-app.ts on top of the pure modules in src/game/. Debug views stay available:
// ?view=dog (movement boxes), ?view=ui (the situation card). What the checks drive is in hook.ts.

import { clock, install, manual, params } from './hook';
import { startDogView } from './engine/view/dog-view';
import { startUiView } from './engine/view/ui-view';
import { createGame, STEP } from './engine/game/game-app';

const canvas = document.querySelector<HTMLCanvasElement>('#game')!;

// ?view=dog: story-001 debug view takes over the canvas; the game below never runs.
if (params.get('view') === 'dog') {
  startDogView(canvas);
  await new Promise<never>(() => {}); // halts this module here on purpose
}
// ?view=ui: stories ui-001..003 debug view (the situation card).
if (params.get('view') === 'ui') {
  startUiView(canvas);
  await new Promise<never>(() => {});
}

const game = await createGame(canvas, { params, cheap: params.get('render') === 'cheap' });
const timescale = Math.max(1, Math.round(Number(params.get('timescale')) || 1));

// Hook keys become real keyboard events, so the game reads them through its one input path.
const keyEvent = (type: 'keydown' | 'keyup', code: string): void => {
  const key = code.startsWith('Digit') ? code.slice(5) : code === 'Space' ? ' ' : code;
  window.dispatchEvent(new KeyboardEvent(type, { code, key }));
};

install({
  get scene() { return game.snapshot().phase; },
  get state() { return game.snapshot(); },
  press(code) { keyEvent('keydown', code); keyEvent('keyup', code); },
  hold(code, on) { keyEvent(on ? 'keydown' : 'keyup', code); },
  step(n = 1, draw = true) { for (let i = 0; i < n; i++) game.step(); if (draw) game.draw(); },
});

// Loop: fixed step, frame time clamped so a stall never fast-forwards the game.
let last = clock.now();
let acc = 0;
function frame(): void {
  const now = clock.now();
  acc += Math.min(now - last, 0.25);
  last = now;
  while (acc >= STEP) { for (let i = 0; i < timescale; i++) game.step(); acc -= STEP; }
  game.draw();
}
// A headless browser may run timers but almost no animation frames: a timer ticks when no frame
// has come for 100 ms on a visible page.
let lastFrame = now();
function now(): number { return clock.now(); }
function onFrame(): void { lastFrame = now(); frame(); }
if (manual) game.draw();
else {
  requestAnimationFrame(function loop() { onFrame(); requestAnimationFrame(loop); });
  setInterval(() => { if (document.visibilityState === 'visible' && now() - lastFrame > 0.1) onFrame(); }, 50);
}
