// KeyboardMouse: the desktop InputSource adapter (WASD + mouse), TR-input-004.
// Works with an injected event target so tests use a fake and need no DOM.

import type { InputFrame, InputSource } from './input-source';

/** The minimal event-target surface the adapter needs (window and document satisfy it). */
export interface InputEventTarget {
  addEventListener(type: string, listener: (event: InputEventLike) => void): void;
  removeEventListener(type: string, listener: (event: InputEventLike) => void): void;
}

/** Options of KeyboardMouse. */
export interface KeyboardMouseOptions {
  /** Radians of turn per pixel of mouse movement. From data/config.json. */
  mouseSensitivity: number;
  /** Mouse look only counts while this returns true (e.g. pointer locked). Default: always. */
  isLookActive?: () => boolean;
}

const FORWARD = ['KeyW', 'ArrowUp'];
const BACK = ['KeyS', 'ArrowDown'];
const LEFT = ['KeyA', 'ArrowLeft'];
const RIGHT = ['KeyD', 'ArrowRight'];
const CONFIRM_KEYS = ['Enter', 'NumpadEnter'];
const CHOICE_KEYS: Record<string, number> = {
  Digit1: 1, Digit2: 2, Digit3: 3, Digit4: 4,
  Numpad1: 1, Numpad2: 2, Numpad3: 3, Numpad4: 4,
};
const PRIMARY_BUTTON = 0;

/** Minimal shapes of the events we read. */
interface KeyLike { code: string; repeat?: boolean }
interface MouseMoveLike { movementX?: number; movementY?: number }
interface MouseButtonLike { button: number }
/** Union of the event shapes the adapter listens to (blur carries none of the fields). */
export type InputEventLike = Partial<KeyLike> & Partial<MouseMoveLike> & Partial<MouseButtonLike>;

/**
 * Desktop adapter: WASD / arrows move, mouse looks, Enter or left click confirms,
 * keys 1-4 pick a card, the pointing ray is the screen centre.
 *
 * @example
 * const input = new KeyboardMouse(window, { mouseSensitivity: 0.0022 });
 * const frame = input.poll(dt); // frame.move.y === 1 while W is held
 * input.dispose();
 */
export class KeyboardMouse implements InputSource {
  private readonly down = new Set<string>();
  private confirmPending = false;
  private choicePending: number | null = null;
  private yaw = 0;
  private pitch = 0;
  private readonly handlers: Array<[string, (e: InputEventLike) => void]>;

  constructor(
    private readonly target: InputEventTarget,
    private readonly options: KeyboardMouseOptions,
  ) {
    this.handlers = [
      ['keydown', (e) => { if (e.code !== undefined) this.onKeyDown({ code: e.code, repeat: e.repeat }); }],
      ['keyup', (e) => { if (e.code !== undefined) this.down.delete(e.code); }],
      ['mousemove', (e) => this.onMouseMove(e)],
      ['mousedown', (e) => {
        // A click only confirms while looking is active (e.g. pointer locked), so the click that
        // grabs the pointer is not also a confirm.
        if (e.button !== PRIMARY_BUTTON) return;
        if (this.options.isLookActive && !this.options.isLookActive()) return;
        this.confirmPending = true;
      }],
      ['blur', () => { this.down.clear(); }], // a key released while unfocused must not stick
    ];
    for (const [type, fn] of this.handlers) target.addEventListener(type, fn);
  }

  /** @inheritdoc */
  poll(_dt: number): InputFrame {
    const x = this.axis(RIGHT) - this.axis(LEFT);
    const y = this.axis(FORWARD) - this.axis(BACK);
    const len = Math.hypot(x, y);
    const scale = len > 1 ? 1 / len : 1; // diagonal is not faster
    const frame: InputFrame = {
      move: { x: x * scale, y: y * scale },
      turn: { yaw: this.yaw, pitch: this.pitch },
      confirm: this.confirmPending,
      choice: this.choicePending,
      ray: { space: 'screen', ndcX: 0, ndcY: 0 },
    };
    this.confirmPending = false;
    this.choicePending = null;
    this.yaw = 0;
    this.pitch = 0;
    return frame;
  }

  /** @inheritdoc */
  dispose(): void {
    for (const [type, fn] of this.handlers) this.target.removeEventListener(type, fn);
    this.down.clear();
  }

  private axis(codes: string[]): number {
    return codes.some((c) => this.down.has(c)) ? 1 : 0;
  }

  private onKeyDown(e: KeyLike): void {
    if (e.repeat) return; // OS key repeat must not re-trigger edges
    this.down.add(e.code);
    if (CONFIRM_KEYS.includes(e.code)) this.confirmPending = true;
    const choice = CHOICE_KEYS[e.code];
    if (choice !== undefined) this.choicePending = choice;
  }

  private onMouseMove(e: MouseMoveLike): void {
    if (this.options.isLookActive && !this.options.isLookActive()) return;
    // Mouse right turns the head right, which is negative yaw (left is +).
    this.yaw -= (e.movementX ?? 0) * this.options.mouseSensitivity;
    this.pitch -= (e.movementY ?? 0) * this.options.mouseSensitivity;
  }
}
