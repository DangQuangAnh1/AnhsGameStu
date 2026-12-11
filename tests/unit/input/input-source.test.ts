// Story 001: desktop input behind InputSource, and the 0.45 m camera height.
import { describe, expect, it } from 'vitest';
import config from '../../../data/config.json';
import { KeyboardMouse, type InputEventTarget } from '../../../src/engine/input/keyboard-mouse';
import type { InputSource } from '../../../src/engine/input/input-source';
import { eyeY, resolveCameraHeight } from '../../../src/game/input/camera-height';

/** Fake event target: no DOM. */
class FakeTarget implements InputEventTarget {
  readonly listeners = new Map<string, Array<(e: any) => void>>();
  addEventListener(type: string, fn: (e: any) => void): void {
    this.listeners.set(type, [...(this.listeners.get(type) ?? []), fn]);
  }
  removeEventListener(type: string, fn: (e: any) => void): void {
    this.listeners.set(type, (this.listeners.get(type) ?? []).filter((l) => l !== fn));
  }
  emit(type: string, event: object = {}): void {
    for (const fn of this.listeners.get(type) ?? []) fn(event);
  }
  count(): number {
    let n = 0;
    for (const l of this.listeners.values()) n += l.length;
    return n;
  }
  key(code: string, down = true, repeat = false): void {
    this.emit(down ? 'keydown' : 'keyup', { code, repeat });
  }
}

const SENS = 0.01;
function make(opts: { isLookActive?: () => boolean } = {}): { t: FakeTarget; input: InputSource } {
  const t = new FakeTarget();
  return { t, input: new KeyboardMouse(t, { mouseSensitivity: SENS, ...opts }) };
}

describe('camera height', () => {
  it('puts the eye at 0.45 m +/- 0.01 above the floor from config', () => {
    const h = resolveCameraHeight(config.camera_height);
    expect(Math.abs(eyeY(0, h) - 0.45)).toBeLessThanOrEqual(0.01);
  });
  it('measures from a raised floor, not from world zero', () => {
    expect(eyeY(2, 0.45)).toBeCloseTo(2.45, 10);
  });
  it('clamps an out-of-range config value into the safe range', () => {
    const entry = { value: 5, min: 0.35, max: 0.6 };
    expect(resolveCameraHeight(entry)).toBe(0.6);
    expect(resolveCameraHeight({ ...entry, value: 0 })).toBe(0.35);
  });
  it('falls back to the minimum when the value is not a number', () => {
    expect(resolveCameraHeight({ value: Number.NaN, min: 0.35, max: 0.6 })).toBe(0.35);
  });
});

describe('InputSource behind KeyboardMouse', () => {
  it('is usable through the InputSource interface alone', () => {
    const source: InputSource = make().input;
    const f = source.poll(0.016);
    expect(f.move).toEqual({ x: 0, y: 0 });
    expect(f.confirm).toBe(false);
    expect(f.choice).toBeNull();
  });
  it('reports a screen-centre pointing ray', () => {
    expect(make().input.poll(0).ray).toEqual({ space: 'screen', ndcX: 0, ndcY: 0 });
  });
});

describe('WASD and mouse without WebXR', () => {
  it('moves forward on W and back on S', () => {
    const { t, input } = make();
    t.key('KeyW');
    expect(input.poll(0).move).toEqual({ x: 0, y: 1 });
    t.key('KeyW', false);
    t.key('KeyS');
    expect(input.poll(0).move).toEqual({ x: 0, y: -1 });
  });
  it('strafes right on D and left on A', () => {
    const { t, input } = make();
    t.key('KeyD');
    expect(input.poll(0).move.x).toBe(1);
    t.key('KeyD', false);
    t.key('KeyA');
    expect(input.poll(0).move.x).toBe(-1);
  });
  it('cancels opposite keys', () => {
    const { t, input } = make();
    t.key('KeyW');
    t.key('KeyS');
    expect(input.poll(0).move.y).toBe(0);
  });
  it('does not make diagonal movement faster than straight', () => {
    const { t, input } = make();
    t.key('KeyW');
    t.key('KeyD');
    const m = input.poll(0).move;
    expect(Math.hypot(m.x, m.y)).toBeCloseTo(1, 10);
  });
  it('keeps moving while the key stays held across polls and stops on release', () => {
    const { t, input } = make();
    t.key('KeyW');
    input.poll(0);
    expect(input.poll(0).move.y).toBe(1);
    t.key('KeyW', false);
    expect(input.poll(0).move.y).toBe(0);
  });
  it('clears held keys on window blur', () => {
    const { t, input } = make();
    t.key('KeyW');
    t.emit('blur');
    expect(input.poll(0).move.y).toBe(0);
  });
  it('turns with the mouse: right is negative yaw, up is positive pitch', () => {
    const { t, input } = make();
    t.emit('mousemove', { movementX: 10, movementY: -5 });
    const f = input.poll(0);
    expect(f.turn.yaw).toBeCloseTo(-0.1, 10);
    expect(f.turn.pitch).toBeCloseTo(0.05, 10);
  });
  it('accumulates mouse movement between polls and consumes it', () => {
    const { t, input } = make();
    t.emit('mousemove', { movementX: 3, movementY: 0 });
    t.emit('mousemove', { movementX: 2, movementY: 0 });
    expect(input.poll(0).turn.yaw).toBeCloseTo(-0.05, 10);
    expect(input.poll(0).turn).toEqual({ yaw: 0, pitch: 0 });
  });
  it('ignores mouse movement while look is inactive', () => {
    const { t, input } = make({ isLookActive: () => false });
    t.emit('mousemove', { movementX: 50, movementY: 50 });
    expect(input.poll(0).turn).toEqual({ yaw: 0, pitch: 0 });
  });
});

describe('confirm and card choice', () => {
  it('confirms once on Enter, then not on the next poll', () => {
    const { t, input } = make();
    t.key('Enter');
    expect(input.poll(0).confirm).toBe(true);
    expect(input.poll(0).confirm).toBe(false);
  });
  it('confirms on left mouse button but not on other buttons', () => {
    const { t, input } = make();
    t.emit('mousedown', { button: 2 });
    expect(input.poll(0).confirm).toBe(false);
    t.emit('mousedown', { button: 0 });
    expect(input.poll(0).confirm).toBe(true);
  });
  it('does not count a click as confirm while look is inactive', () => {
    let active = false;
    const { t, input } = make({ isLookActive: () => active });
    t.emit('mousedown', { button: 0 });
    expect(input.poll(0).confirm).toBe(false);
    active = true;
    t.emit('mousedown', { button: 0 });
    expect(input.poll(0).confirm).toBe(true);
  });
  it('counts Enter and click in the same poll as one confirm', () => {
    const { t, input } = make();
    t.key('Enter');
    t.emit('mousedown', { button: 0 });
    expect(input.poll(0).confirm).toBe(true);
    expect(input.poll(0).confirm).toBe(false);
  });
  it('ignores OS key repeat for confirm', () => {
    const { t, input } = make();
    t.key('Enter');
    input.poll(0);
    t.key('Enter', true, true);
    expect(input.poll(0).confirm).toBe(false);
  });
  it('picks card 1 to 4 on the digit keys, once', () => {
    const { t, input } = make();
    t.key('Digit3');
    expect(input.poll(0).choice).toBe(3);
    expect(input.poll(0).choice).toBeNull();
  });
  it('ignores digit 5', () => {
    const { t, input } = make();
    t.key('Digit5');
    expect(input.poll(0).choice).toBeNull();
  });
});

describe('dispose', () => {
  it('removes every listener it added', () => {
    const { t, input } = make();
    expect(t.count()).toBeGreaterThan(0);
    input.dispose();
    expect(t.count()).toBe(0);
  });
});
