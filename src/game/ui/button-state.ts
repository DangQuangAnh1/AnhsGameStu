// Choice-button state machine (GDD ui-screens-hud rule 4; interaction-patterns "Choice Button").
// Pure TypeScript. States: normal -> hover -> pressed -> selected; the other buttons become locked.

import type { EventBus } from '../core/event-bus';
import type { GameEvents } from '../core/events';

/** Visual/interaction state of one choice button. */
export type ButtonState = 'normal' | 'hover' | 'pressed' | 'selected' | 'locked';

/** How a state is drawn (not colour alone: the tick and the scale carry the meaning too). */
export interface ButtonVisual {
  scale: number;
  showTick: boolean;
  showLock: boolean;
  /** Pixels the button sinks (hard shadow lost). */
  pressOffsetPx: number;
}

/** Tuning for {@link visualFor}; from data/config.json `ui_selected_scale`, `ui_press_depth_px`. */
export interface ButtonVisualTuning { selectedScale: number; pressDepthPx: number }

/**
 * Maps a state to its drawing parameters. Hover and selected both scale up (1.05);
 * selected adds the tick; locked shows a padlock. Scale is a static state cue, not an animation,
 * so it is the same with reduced motion on.
 */
export function visualFor(state: ButtonState, t: ButtonVisualTuning): ButtonVisual {
  return {
    scale: state === 'hover' || state === 'selected' ? t.selectedScale : 1,
    showTick: state === 'selected',
    showLock: state === 'locked',
    pressOffsetPx: state === 'pressed' ? t.pressDepthPx : 0,
  };
}

/**
 * State of all buttons on one situation card. `confirm` emits `ui:choiceSelected` exactly once;
 * afterwards every other button is locked and further input is ignored.
 */
export class ChoiceCardModel {
  private readonly _states: ButtonState[];
  private selected: number | null = null;
  private readonly listeners = new Set<() => void>();

  /** @param count number of buttons (4) @param bus only `emit` is used */
  constructor(private readonly sceneId: string, count: number, private readonly bus: Pick<EventBus<GameEvents>, 'emit'>) {
    this._states = Array.from({ length: count }, () => 'normal' as ButtonState);
  }

  /** Current states, a copy. */
  get states(): readonly ButtonState[] { return [...this._states]; }

  /** True once a choice was confirmed. */
  get done(): boolean { return this.selected !== null; }

  /** Calls `fn` whenever any state changed (the card marks itself dirty). */
  subscribe(fn: () => void): void { this.listeners.add(fn); }

  /** Pointer is over button `i`, or over none (null). Ignored after a selection. */
  hover(i: number | null): void {
    if (this.done) return;
    this.change((s, k) => (s === 'normal' || s === 'hover' ? (k === i ? 'hover' : 'normal') : s === 'pressed' ? (k === i ? 'pressed' : 'normal') : s));
  }

  /** Pointer down on button `i`. Ignored when locked/selected/out of range. */
  press(i: number): void {
    if (this.done || !this.valid(i)) return;
    this.change((s, k) => (k === i ? 'pressed' : s === 'pressed' ? 'normal' : s));
  }

  /**
   * Confirms button `i` (trigger, click or key 1-4). Returns true if it counted; false if out of
   * range or a choice was already made (nothing is emitted then).
   */
  confirm(i: number): boolean {
    if (this.done || !this.valid(i)) return false;
    this.selected = i;
    this.change((_s, k) => (k === i ? 'selected' : 'locked'));
    this.bus.emit('ui:choiceSelected', { sceneId: this.sceneId, choiceIndex: i });
    return true;
  }

  private valid(i: number): boolean { return Number.isInteger(i) && i >= 0 && i < this._states.length; }

  private change(f: (s: ButtonState, k: number) => ButtonState): void {
    let changed = false;
    this._states.forEach((s, k) => { const n = f(s, k); if (n !== s) { this._states[k] = n; changed = true; } });
    if (changed) for (const fn of this.listeners) fn();
  }
}
