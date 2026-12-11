import { describe, expect, it, vi } from 'vitest';
import { ChoiceCardModel, visualFor } from '../../../src/game/ui/button-state';

const tuning = { selectedScale: 1.05, pressDepthPx: 4 };
const make = () => {
  const emit = vi.fn();
  return { emit, model: new ChoiceCardModel('kitchen', 4, { emit }) };
};

describe('ChoiceCardModel', () => {
  it('hovers one button at a time', () => {
    const { model } = make();
    model.hover(1); model.hover(2);
    expect(model.states).toEqual(['normal', 'normal', 'hover', 'normal']);
    model.hover(null);
    expect(model.states.every((s) => s === 'normal')).toBe(true);
  });
  it('presses then selects, locking the other three', () => {
    const { model } = make();
    model.press(0);
    expect(model.states[0]).toBe('pressed');
    expect(model.confirm(0)).toBe(true);
    expect(model.states).toEqual(['selected', 'locked', 'locked', 'locked']);
  });
  it('emits ui:choiceSelected exactly once', () => {
    const { model, emit } = make();
    model.confirm(2);
    expect(model.confirm(1)).toBe(false);
    expect(model.confirm(2)).toBe(false);
    expect(emit).toHaveBeenCalledTimes(1);
    expect(emit).toHaveBeenCalledWith('ui:choiceSelected', { sceneId: 'kitchen', choiceIndex: 2 });
  });
  it('ignores hover and press after a selection', () => {
    const { model } = make();
    model.confirm(0); model.hover(1); model.press(1);
    expect(model.states).toEqual(['selected', 'locked', 'locked', 'locked']);
  });
  it('rejects out-of-range indices', () => {
    const { model, emit } = make();
    expect(model.confirm(4)).toBe(false);
    expect(model.confirm(-1)).toBe(false);
    expect(emit).not.toHaveBeenCalled();
  });
  it('notifies subscribers only on a real change', () => {
    const { model } = make();
    const fn = vi.fn();
    model.subscribe(fn);
    model.hover(null);
    expect(fn).not.toHaveBeenCalled();
    model.hover(0);
    expect(fn).toHaveBeenCalledTimes(1);
  });
});

describe('visualFor', () => {
  it('selected has a tick and scale 1.05, not just a colour', () => {
    expect(visualFor('selected', tuning)).toMatchObject({ scale: 1.05, showTick: true });
  });
  it('hover scales to 1.05 without a tick; pressed sinks 4 px; locked shows the padlock', () => {
    expect(visualFor('hover', tuning)).toMatchObject({ scale: 1.05, showTick: false });
    expect(visualFor('pressed', tuning).pressOffsetPx).toBe(4);
    expect(visualFor('locked', tuning).showLock).toBe(true);
    expect(visualFor('normal', tuning)).toEqual({ scale: 1, showTick: false, showLock: false, pressOffsetPx: 0 });
  });
});
