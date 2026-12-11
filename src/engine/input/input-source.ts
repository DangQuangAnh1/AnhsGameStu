// InputSource: the one input path of the dog controller (TR-input-004, ADR-0001).
// Adapters (keyboard + mouse now, WebXR controllers in story 004) sit behind this
// interface. Deliberately free of three.js and DOM types so it is unit-testable in Node.
// Design: design/gdd/dog-controller-xr-input.md (Core Rules 4 and 7).

/** A 2D vector. */
export interface Vec2 {
  x: number;
  y: number;
}

/** A 3D vector (plain data, not a three.js type). */
export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/**
 * Pointing ray. Desktop: `screen` space, NDC coordinates (0,0 is the screen centre).
 * XR: `world` space, origin and unit direction.
 */
export type InputRay =
  | { space: 'screen'; ndcX: number; ndcY: number }
  | { space: 'world'; origin: Vec3; direction: Vec3 };

/** What one poll() reports. All values are for the time since the previous poll. */
export interface InputFrame {
  /** Locomotion intent. x: strafe right is +1; y: forward is +1. Length is at most 1. */
  move: Vec2;
  /** Head turn since the last poll, in radians. yaw: left is +; pitch: up is +. */
  turn: { yaw: number; pitch: number };
  /** True for exactly one poll after a confirm press. Two confirm inputs in one poll count once. */
  confirm: boolean;
  /** Direct card pick, 1 to 4 (GDD Core Rule 7), or null. At most one per poll (the last pressed). */
  choice: number | null;
  /** Pointing ray, or null when the source has none. */
  ray: InputRay | null;
}

/**
 * The input path every controller reads, whatever the device.
 *
 * Not thread-safe: call from the main loop only.
 *
 * @example
 * const frame = source.poll(dt);
 * if (frame.confirm) selectUnderRay(frame.ray);
 * dog.move(frame.move.x, frame.move.y, dt);
 */
export interface InputSource {
  /**
   * Reads and consumes the input gathered since the last call.
   * @param dt seconds since the last poll (adapters may ignore it)
   */
  poll(dt: number): InputFrame;
  /** Detaches every listener. The source must not be polled afterwards. */
  dispose(): void;
}
