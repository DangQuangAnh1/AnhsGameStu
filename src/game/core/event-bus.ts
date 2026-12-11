// Typed synchronous event bus (ADR-0002). Pure TypeScript, no three import.
// Systems get a bus injected; there is no global instance.

/** Maps event name to payload type, e.g. `{ 'scene:ready': { id: string } }`. */
export type EventMap = Record<string, unknown>;

/** A listener for one event. */
export type Handler<P> = (payload: P) => void;

/**
 * Typed, synchronous publish/subscribe. `emit` calls every listener before it
 * returns, in subscription order. Not thread-safe (single JS thread only).
 *
 * @example
 * const bus = new EventBus<{ 'scene:ready': { id: string } }>();
 * const onReady = (p: { id: string }) => console.log(p.id);
 * bus.on('scene:ready', onReady);
 * bus.emit('scene:ready', { id: 'park' });
 * bus.off('scene:ready', onReady);
 */
export class EventBus<E extends EventMap> {
  private readonly handlers = new Map<keyof E, Set<Handler<never>>>();

  /** Subscribes `handler` to `event`. Subscribing the same handler twice is a no-op. */
  on<K extends keyof E>(event: K, handler: Handler<E[K]>): void {
    let set = this.handlers.get(event);
    if (!set) {
      set = new Set();
      this.handlers.set(event, set);
    }
    set.add(handler as Handler<never>);
  }

  /** Removes `handler` from `event`. Unknown handlers are ignored. */
  off<K extends keyof E>(event: K, handler: Handler<E[K]>): void {
    const set = this.handlers.get(event);
    if (!set) return;
    set.delete(handler as Handler<never>);
    if (set.size === 0) this.handlers.delete(event);
  }

  /**
   * Calls every current listener of `event` with `payload`, synchronously.
   * Listeners added or removed during the emit take effect from the next emit.
   * An exception in a listener propagates to the caller of `emit`.
   */
  emit<K extends keyof E>(event: K, payload: E[K]): void {
    const set = this.handlers.get(event);
    if (!set) return;
    for (const handler of [...set]) (handler as Handler<E[K]>)(payload);
  }
}
