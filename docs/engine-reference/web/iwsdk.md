# Immersive Web SDK (IWSDK) — What a Game Needs

Last verified: 2026-12-04 | Pinned: `@iwsdk/core` 1.1.0, `iwer` 2.8.0

IWSDK is Meta's WebXR framework: an ECS (`elics`) over three.js, with
controller and hand input, locomotion, grabbing, spatial UI and physics. It was
first released on 2026-09-24 (1.0.0), after every model's training cutoff
(`VERSION.md`): **no call below comes from memory.** Each was read in the
package's own type declarations (`node_modules/@iwsdk/core/dist/**/*.d.ts`).

**Grades:** **[S]** sourced — read in the package's declarations or code on the
date above; **[J]** judgment.

## Setup

- One package: `@iwsdk/core`. It re-exports three.js (`export * from
  './runtime/index.js'`), so `World`, `Mesh`, `Color`, `Group`… all import from
  `@iwsdk/core`. **[S]**
- Its three.js is `super-three` 0.185.0 under the name `three`. Do not add a
  `three` of your own: two copies break `instanceof`. **[S]** (dependency) **[J]** (effect)
- `@iwsdk/vite-plugin-dev` (emulator, dev tools) needs Vite `^7`; the template
  is on Vite 8, so the starter installs the emulator, `iwer`, by hand
  (below). **[S]**
- Node `>=20.19 <21 || >=22.12 <23 || >=24`. **[S]**

## The world

```ts
import { World } from '@iwsdk/core';
const world = await World.create(container, {
  xr: { offer: 'none' },           // or 'once' | 'always'; false = browser only
  render: { camera: { position: [0, 1.6, 0], lookAt: [0, 0, -2] } },
});
world.launchXR();                  // on a user gesture; world.exitXR() to leave
```

- `World.create(container, options)` makes its own `WebGLRenderer`, sizes it to
  the window and appends its canvas to `container`. **[S]**
- Fields a game reads: `world.scene`, `world.camera`, `world.renderer`,
  `world.player` (the XR origin), `world.session` (undefined outside VR),
  `world.input`. **[S]**
- `options.xr.offer`: `'always'` (the default) calls `navigator.xr.offerSession`
  after start-up and again when a session ends. **[S]**
- Other options: `assets` (a manifest preloaded before the first frame),
  `level` (a scene JSON URL), `components`, `input.canvasPointerEvents`. **[S]**

## The loop

- `World.create` starts `renderer.setAnimationLoop(render)`, where `render`
  runs `world.update(delta, elapsed)`, then `world.runXRFrameCallbacks(frame,
  delta, elapsed)` when an XR frame exists, then
  `renderer.render(world.scene, world.camera)`. **[S]** (`init/world-initializer.js`)
- A game with a fixed step replaces it: `renderer.setAnimationLoop(null)`, then
  its own loop doing the same three calls. `world.update` must run every
  frame, or controller and head poses stop updating. The `iwsdk` starter does
  this. **[S]** (code) **[J]** (pattern)

## Input

```ts
const pad = world.input.xr.gamepads.right;   // or .left; undefined when none
pad?.getButtonDown('xr-standard-trigger');   // true for the frame it went down
pad?.getButtonPressed('a-button');           // held
pad?.getAxesValues('xr-standard-thumbstick'); // { x, y } in -1..1, or undefined
```

- Button ids (`InputComponent`): `xr-standard-trigger`, `xr-standard-squeeze`,
  `xr-standard-thumbstick`, `xr-standard-touchpad`, `a-button`, `b-button`,
  `x-button`, `y-button`, `thumbrest`, `menu`. **[S]**
- Also: `getButtonUp`, `getButtonValue`, `getSelectStart`, `getSelecting`. **[S]**
- `world.input.gamepads` is deprecated; use `world.input.xr.gamepads`. **[S]**

## The emulator (iwer)

```ts
const { XRDevice, metaQuest3 } = await import('iwer');
new XRDevice(metaQuest3).installRuntime({ forceInstall: true });
// before World.create
```

- Without `forceInstall`, `installRuntime` does nothing when the browser has a
  native `navigator.xr`, as desktop Chrome does even with no headset. **[S]**
- Headsets: `metaQuest2`, `metaQuest3`, `metaQuestPro`. Controllers take
  `updateAxes(id, x, y)` and `updateButtonValue(id, value)`, for a check
  that drives input in VR. **[S]**
- Checked 2026-12-04 in headless Chromium (SwiftShader): the starter's
  single-file build enters an emulated session, draws the controllers, and
  logs no errors. **[S]** (run)

## On the headset

- WebXR opens only in a secure context: HTTPS, or `localhost` over
  `adb reverse tcp:5173 tcp:5173`. **[J]**
- Quest runs at 72 Hz or more; keep draw calls and shadows low, as on any
  mobile GPU. Measure on the headset, not in the emulator. **[J]**
- Text in the headset needs IWSDK's spatial UI (`PanelUI`, `ScreenSpace`,
  `Follower`); an HTML layer is not drawn in VR. **[S]** (exports) **[J]** (use)
