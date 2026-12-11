// Vitest: EventBus (typed, synchronous) for story world-asset-loading/001.
import { describe, expect, it } from 'vitest';
import { EventBus } from '../../../src/game/core/event-bus';

type Events = { ping: { n: number }; done: { ok: boolean } };

describe('EventBus', () => {
  it('delivers the payload to a listener synchronously', () => {
    const bus = new EventBus<Events>();
    const got: number[] = [];
    bus.on('ping', (p) => got.push(p.n));
    bus.emit('ping', { n: 3 });
    expect(got).toEqual([3]);
  });

  it('calls listeners in subscription order', () => {
    const bus = new EventBus<Events>();
    const order: string[] = [];
    bus.on('ping', () => order.push('a'));
    bus.on('ping', () => order.push('b'));
    bus.emit('ping', { n: 0 });
    expect(order).toEqual(['a', 'b']);
  });

  it('only calls listeners of the emitted event', () => {
    const bus = new EventBus<Events>();
    let calls = 0;
    bus.on('done', () => calls++);
    bus.emit('ping', { n: 1 });
    expect(calls).toBe(0);
  });

  it('stops calling a listener after off', () => {
    const bus = new EventBus<Events>();
    let calls = 0;
    const h = () => { calls++; };
    bus.on('ping', h);
    bus.off('ping', h);
    bus.emit('ping', { n: 1 });
    expect(calls).toBe(0);
  });

  it('ignores off for an unknown handler and emit with no listeners', () => {
    const bus = new EventBus<Events>();
    expect(() => bus.off('ping', () => {})).not.toThrow();
    expect(() => bus.emit('ping', { n: 1 })).not.toThrow();
  });

  it('calls a handler subscribed twice only once', () => {
    const bus = new EventBus<Events>();
    let calls = 0;
    const h = () => { calls++; };
    bus.on('ping', h);
    bus.on('ping', h);
    bus.emit('ping', { n: 1 });
    expect(calls).toBe(1);
  });

  it('applies a listener removed during emit from the next emit', () => {
    const bus = new EventBus<Events>();
    const order: string[] = [];
    const b = () => order.push('b');
    bus.on('ping', () => { order.push('a'); bus.off('ping', b); });
    bus.on('ping', b);
    bus.emit('ping', { n: 0 });
    bus.emit('ping', { n: 0 });
    expect(order).toEqual(['a', 'b', 'a']);
  });
});
