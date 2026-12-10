// The game's rules: plain TypeScript with no browser in it, so Vitest can run
// them in Node (tests/unit/). Everything that touches the page is in main.ts.
//
// The dog walks the house and the yard freely; a door between them opens with Enter. Walking up to the owner starts the situation:
// the player picks one of four choices, the owner reacts, the choice's ending is
// shown, and Enter goes back to walking. The dog must walk away before the owner
// asks again.

/** One choice and where it leads, from data/config.json. */
export interface Choice {
  label: string;
  /** What the owner says while reacting. */
  react: string;
  /** The ending's title. */
  ending: string;
  /** The ending's line. */
  text: string;
  /** How full the bowl ends, in percent. */
  fullness: number;
}

/** The situation, from data/config.json. */
export interface Scenario {
  character: string;
  question: string;
  choices: Choice[];
}

/** A box on the floor the dog cannot enter, in metres. */
export interface Rect { minX: number; maxX: number; minZ: number; maxZ: number }

/** A door: a box that blocks while it is shut, toggled from within reach of its middle. */
export interface Door {
  rect: Rect;
  x: number;
  z: number;
  /** Metres from (x, z) within which Enter opens or shuts it. */
  reach: number;
}

/** The house and the yard, from data/config.json; main.ts adds the furniture's footprints. */
export interface Room {
  bounds: Rect;
  dogRadius: number;
  owner: { x: number; z: number; radius: number };
  /** Walls, fences, furniture: anything the dog cannot walk through. */
  obstacles: Rect[];
  door?: Door;
}

/** The values the rules read, from data/config.json. */
export interface Tuning {
  /** Seconds the owner reacts before the ending shows. */
  reactSeconds: number;
  /** Metres a second. */
  walkSpeed: number;
  /** Radians a second, for held turn keys. */
  turnSpeed: number;
  /** Metres from the owner at which the situation starts. */
  talkRadius: number;
  /** Metres a second upward at the start of a jump. */
  jumpSpeed: number;
  /** Metres a second squared, downward. */
  gravity: number;
}

/** Where the player is in the game. */
export type Phase = 'roam' | 'ask' | 'react' | 'end';

/** The game's own state; window.game.state reports it to the checks. */
export interface State {
  /** Seconds of play. */
  t: number;
  phase: Phase;
  /** The dog on the floor, in metres, and which way it faces (radians; 0 faces -z). */
  x: number;
  z: number;
  heading: number;
  doorOpen: boolean;
  /** Metres above the floor, and upward speed in metres a second: a jump. */
  y: number;
  vy: number;
  /** False after an ending until the dog walks away from the owner. */
  armed: boolean;
  /** The highlighted choice, 0-based. */
  cursor: number;
  /** The chosen choice, or -1 before one is chosen. */
  pick: number;
  /** Seconds spent in the current phase. */
  inPhase: number;
}

/** What the player did this step. */
export interface Input {
  /** -1 back, 1 forward. */
  forward: number;
  /** -1 left, 1 right. */
  strafe: number;
  /** -1 left, 1 right: held turn keys, at turnSpeed. */
  turn: number;
  /** Radians to add to the heading now (mouse, snap turn); positive turns left. */
  look: number;
  /** Radians the head is turned from the body (VR); walking follows the head. */
  headYaw: number;
  /** -1 left, 1 right, 0 none: moves the highlight one choice. */
  move: number;
  /** Confirms the highlight, or goes back to walking from the ending. */
  confirm: boolean;
  /** A choice picked directly (keys 1-4), 0-based, or -1. */
  direct: number;
  /** Jumps, when walking and on the floor. */
  jump: boolean;
}

/** An input with nothing pressed. */
export const IDLE: Input = { forward: 0, strafe: 0, turn: 0, look: 0, headYaw: 0, move: 0, confirm: false, direct: -1, jump: false };

/** Simulation step in seconds. */
export const STEP = 1 / 60;

/**
 * A seeded random number generator (mulberry32). Every gameplay random call
 * reads one of these, never Math.random, so a replay repeats exactly.
 */
export function makeRng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), s | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A new session's state: walking, at the door, facing the kitchen. */
export function newState(): State {
  return { t: 0, phase: 'roam', x: 0, z: 0, heading: 0, doorOpen: false, y: 0, vy: 0, armed: true, cursor: 0, pick: -1, inPhase: 0 };
}

/** Metres from the dog to the owner. */
export function ownerDistance(state: State, room: Room): number {
  return Math.hypot(room.owner.x - state.x, room.owner.z - state.z);
}

/** True when a dog at (x, z) would overlap a wall, an obstacle, the shut door or the owner. */
export function blocked(x: number, z: number, room: Room, doorOpen = false): boolean {
  const r = room.dogRadius, b = room.bounds;
  if (x - r < b.minX || x + r > b.maxX || z - r < b.minZ || z + r > b.maxZ) return true;
  const hits = (o: Rect): boolean => x + r > o.minX && x - r < o.maxX && z + r > o.minZ && z - r < o.maxZ;
  if (room.obstacles.some(hits)) return true;
  if (room.door && !doorOpen && hits(room.door.rect)) return true;
  return Math.hypot(room.owner.x - x, room.owner.z - z) < room.owner.radius + r;
}

/** True when the dog is close enough to the door to open or shut it. */
export function nearDoor(state: State, room: Room): boolean {
  return !!room.door && Math.hypot(room.door.x - state.x, room.door.z - state.z) <= room.door.reach;
}

/** One step of play. */
export function update(state: State, input: Input, scenario: Scenario, room: Room, tuning: Tuning, dt: number): void {
  state.t += dt;
  state.inPhase += dt;
  fall(state, tuning, dt);
  if (state.phase === 'roam') roam(state, input, scenario, room, tuning, dt);
  else if (state.phase === 'ask') ask(state, input, scenario);
  else if (state.phase === 'react') { if (state.inPhase >= tuning.reactSeconds - 1e-9) enter(state, 'end'); } // 1e-9: steps of 1/60 s sum just under
  else if (input.confirm) { state.armed = false; state.cursor = 0; enter(state, 'roam'); }
}

function roam(state: State, input: Input, scenario: Scenario, room: Room, tuning: Tuning, dt: number): void {
  if (input.jump && state.y === 0) state.vy = tuning.jumpSpeed; // from the floor only: no double jump
  if (input.confirm && nearDoor(state, room)) { // shut only when the dog is not standing in the doorway
    if (!state.doorOpen) state.doorOpen = true;
    else if (!blocked(state.x, state.z, room, false)) state.doorOpen = false;
  }
  state.heading = wrapAngle(state.heading + input.look - input.turn * tuning.turnSpeed * dt);
  const len = Math.hypot(input.forward, input.strafe);
  if (len > 0) {
    const k = tuning.walkSpeed * dt / Math.max(1, len), h = state.heading + input.headYaw;
    const dx = (-Math.sin(h) * input.forward + Math.cos(h) * input.strafe) * k;
    const dz = (-Math.cos(h) * input.forward - Math.sin(h) * input.strafe) * k;
    if (!blocked(state.x + dx, state.z, room, state.doorOpen)) state.x += dx; // each axis alone: the dog slides along walls
    if (!blocked(state.x, state.z + dz, room, state.doorOpen)) state.z += dz;
  }
  const d = ownerDistance(state, room);
  if (!state.armed && d > tuning.talkRadius + 0.3) state.armed = true;
  if (state.armed && d <= tuning.talkRadius && scenario.choices.length) {
    state.heading = Math.atan2(-(room.owner.x - state.x), -(room.owner.z - state.z)); // face the owner
    state.cursor = 0; state.pick = -1;
    enter(state, 'ask');
  }
}

function ask(state: State, input: Input, scenario: Scenario): void {
  const n = scenario.choices.length;
  if (input.move) state.cursor = (state.cursor + input.move + n) % n;
  const chosen = input.direct >= 0 && input.direct < n ? input.direct : input.confirm ? state.cursor : -1;
  if (chosen >= 0) { state.cursor = chosen; state.pick = chosen; enter(state, 'react'); }
}

/** Gravity, in every phase, so a dog asked in mid-air still lands. */
function fall(state: State, tuning: Tuning, dt: number): void {
  if (state.y === 0 && state.vy === 0) return;
  state.vy -= tuning.gravity * dt;
  state.y += state.vy * dt;
  if (state.y <= 0) { state.y = 0; state.vy = 0; }
}

function enter(state: State, phase: Phase): void {
  state.phase = phase;
  state.inPhase = 0;
}

function wrapAngle(a: number): number {
  return Math.atan2(Math.sin(a), Math.cos(a));
}
