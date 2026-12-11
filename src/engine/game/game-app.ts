// The playable loop (story day-flow-scenes/004): title -> Boss select -> four scenes -> ending.
// three.js draws the dog's eye view; the pure modules in src/game/ hold every rule (ADR-0002).
//
// Debug / evidence queries (read from the page address, never shown to players):
//   ?boss=<chanh-vang|thay-do|banh-bao>   skip title and Boss select, start the day with that Boss
//   ?scene=<id or 0-3>                    start the day at that scene (earlier scenes count as missing)
//   ?autoplay=1                           a bot walks to the NPC / balls and picks choices
//   ?picks=3,3,0,3                        choice index per scene for the bot and for ?screen=ending
//   ?screen=title|boss|ending|collection             show that screen; "ending" plays a whole day headlessly first
//   ?timescale=N                          simulate N fixed steps per frame (fast-forward)
//   ?skipFetch=1                          the ball-fetch round lasts debug_skip_fetch_seconds (config) instead
//                                         of the scene's fetchSeconds, so autoplay reaches the ending fast
//   ?render=cheap                         half resolution, no antialiasing (page-shot default)
//   ?shadows=1|0                          real shadow map on/off (default: config shadow_map_desktop, 0 = blob shadows)
//   ?aa=1|0                               antialiasing on/off (default: config render_antialias_desktop)
//   ?perf=1                               window.game.perf = average CPU ms of draw() and last frame's draw calls

import * as THREE from 'three';
import theme from '../../../data/ui-theme.json';
import strings from '../../../data/ui-strings.json';
import { eyeY, resolveCameraHeight } from '../../game/input/camera-height';
import { EventBus } from '../../game/core/event-bus';
import { Rng } from '../../game/core/rng';
import type { GameEvents } from '../../game/core/events';
import { loadGameData, type GameData } from '../../game/data/load-game';
import { parseBosses, BOSS_IDS, type BossRecord } from '../../game/boss/boss-data';
import { interactRadiusFor, traitConfigFromConfig } from '../../game/boss/traits';
import { movementTuningFromConfig, stepDog, type MovementConfig } from '../../game/dog/movement';
import { createInteractZones, type InteractZones, type InteractZoneEvents } from '../../game/dog/interact-zone';
import { createGameSession, type GameSession, type SessionScene } from '../../game/day/game-session';
import { simulateDay } from '../../game/day/simulate';
import { createFetchRound, type FetchRound } from '../../game/fetch/fetch-round';
import { parseSceneSpec, type SceneSpec } from '../../game/world/scene-layout';
import { evaluateSceneBudget } from '../../game/world/scene-budget';
import { ChoiceCardModel } from '../../game/ui/button-state';
import { cardContentFor, layoutParamsFromConfig, type CardSceneData } from '../../game/ui/card-layout';
import { resolveReducedMotion } from '../../game/ui/motion-policy';
import { sceneInteractRadius, situationPitch } from '../../game/situation/look';
import { KeyboardMouse } from '../input/keyboard-mouse';
import { CardPointer } from '../ui/pointer';
import { UiCard } from '../ui/ui-card';
import { buildScene, tintAll, type BuiltScene, type BuildTuning } from './scene-builder';
import { instantiate, preloadModels, type ModelCache } from './models';
import { bundledReader } from './data-source';
import { createCollection } from '../../game/ending/collection';
import { createScreens, type Screens } from './screens';
import { FirstPersonPaws, pawTuningFrom } from './paws';

/** Fixed simulation step, seconds. */
export const STEP = 1 / 60;

/** Which screen the player is on. */
export type Phase = 'title' | 'boss' | 'play' | 'ending';

/** What a check can read about the running game. */
export interface GameSnapshot {
  phase: Phase;
  boss: string | null;
  sceneId: string | null;
  dayState: string | null;
  dog: { x: number; z: number; yaw: number } | null;
  locked: boolean;
  cardOpen: boolean;
  balls: number;
  ending: { endingId: string; tier: number; secret: boolean; dayScore: number } | null;
  /** Triangles and draw calls of the current scene. */
  budget: { triangles: number; drawCalls: number } | null;
}

/** The running game as the page and its hook see it. */
export interface GameApp {
  /** Runs one fixed step (STEP seconds). */
  step(): void;
  /** Draws the current frame. */
  draw(): void;
  snapshot(): GameSnapshot;
  /** Resolves when the models are loaded. */
  readonly ready: Promise<void>;
  /** Releases the card choice from outside (hook): picks choice i (0-based) if a card is open. */
  choose(i: number): boolean;
}

/** Options of {@link createGame}. */
export interface GameOptions {
  params: URLSearchParams;
  /** Mirrors ?render=cheap. */
  cheap?: boolean;
}

function num(data: GameData, key: string): number {
  const v = (data.config[key] as { value?: unknown } | undefined)?.value;
  if (typeof v !== 'number') throw new Error(`data/config.json: missing numeric "${key}.value"`);
  return v;
}

/**
 * Builds the whole game on the page canvas and shows the title screen (or the debug target).
 * @throws {LoadError} when a data file is missing or broken.
 */
export async function createGame(canvas: HTMLCanvasElement, options: GameOptions): Promise<GameApp> {
  const { params } = options;
  const data = await loadGameData(bundledReader);
  data.warnings.forEach((w) => console.info(w));
  const bossWarnings: string[] = [];
  const bosses = parseBosses(data.story.bosses, bossWarnings);
  bossWarnings.forEach((w) => console.info(w));
  const bossList: BossRecord[] = BOSS_IDS.map((id) => bosses[id]);
  const storyScenes = data.story.scenes as SessionScene[];
  const sceneIds = storyScenes.map((s) => s.id);
  const moveTuning = movementTuningFromConfig(data.config as unknown as MovementConfig);
  const traitCfg = traitConfigFromConfig(data.config);
  const eye = eyeY(0, resolveCameraHeight(data.config.camera_height as { value: number; min: number; max: number }));
  const pitchLimit = (num(data, 'camera_pitch_limit_deg') * Math.PI) / 180;
  const textScale = num(data, 'ui_text_scale');
  const reduced = resolveReducedMotion(undefined, matchMedia('(prefers-reduced-motion: reduce)').matches);
  const timescale = Math.max(1, Math.round(Number(params.get('timescale')) || 1));
  const autoplay = params.get('autoplay') === '1';
  const skipFetch = params.get('skipFetch') === '1';
  const picks = (params.get('picks') ?? '').split(',').filter((s) => s !== '').map(Number);
  const buildTuning: BuildTuning = {
    placeholderColor: data.config.placeholder_color as string,
    ballScale: num(data, 'fetch_ball_scale'),
    poseClips: data.owner.pose_clips ?? {},
    defaultPose: data.owner.default_pose,
    motion: { data: data.owner, reduced },
    glassOpacity: num(data, 'glass_opacity'),
    blob: {
      opacity: num(data, 'blob_shadow_opacity'), color: data.config.blob_shadow_color as string,
      npcRadiusM: num(data, 'blob_shadow_npc_radius_m'), minFootprintM: num(data, 'blob_shadow_min_footprint_m'),
      propRadiusScale: num(data, 'blob_shadow_prop_scale'),
    },
    shadowMap: { enabled: !options.cheap && (params.get('shadows') ?? String(num(data, 'shadow_map_desktop'))) === '1', size: num(data, 'shadow_map_size') },
    ballMarkers: num(data, 'fetch_visible_balls'),
  };

  // ---- three.js ---------------------------------------------------------------------------
  const antialias = !options.cheap && (params.get('aa') ?? String(num(data, 'render_antialias_desktop'))) === '1';
  const renderer = new THREE.WebGLRenderer({ canvas, antialias });
  renderer.setPixelRatio(options.cheap ? 0.5 : Math.min(devicePixelRatio || 1, num(data, 'render_pixel_ratio_max')));
  if (buildTuning.shadowMap.enabled) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap; // r182+: PCFSoftShadowMap is removed, PCFShadowMap is soft (docs/engine-reference/web/threejs.md)
  }
  const camera = new THREE.PerspectiveCamera(num(data, 'camera_fov_deg'), 1, 0.05, 100);
  camera.rotation.order = 'YXZ';
  const world = new THREE.Scene();
  world.add(camera);
  // The dog's front paws ride on the camera (figma moodboard); colour = Boss pawColor (story.json).
  const pawColorOf = (id: string): string =>
    (data.story.bosses as Record<string, { pawColor?: string }>)[id]?.pawColor ?? (bosses[id as keyof typeof bosses] ?? bossList[0]!).color;
  const paws = new FirstPersonPaws(pawTuningFrom((k) => num(data, k), reduced), pawColorOf(bossList[0]!.id));
  paws.setVisible(false);
  camera.add(paws.root);
  const stage = new THREE.Scene();
  stage.background = new THREE.Color('#FFE9A8');
  stage.add(new THREE.HemisphereLight('#ffffff', '#8a7a66', 2.2));
  const stageSun = new THREE.DirectionalLight('#ffffff', 1.6);
  stageSun.position.set(2, 3, 3);
  stage.add(stageSun);
  // Front fill from the camera side so the dark Boss (Thầy Đồ) reads on Boss select.
  const stageFill = new THREE.DirectionalLight('#ffffff', 1.4);
  stageFill.position.set(0, 1, 4);
  stage.add(stageFill);
  const stageCamera = new THREE.PerspectiveCamera(40, 1, 0.05, 20);
  const fit = (): void => {
    renderer.setSize(innerWidth, innerHeight);
    for (const c of [camera, stageCamera]) { c.aspect = innerWidth / Math.max(innerHeight, 1); c.updateProjectionMatrix(); }
  };
  addEventListener('resize', fit);
  fit();

  const screens: Screens = createScreens(document.body);
  const input = new KeyboardMouse(window, {
    mouseSensitivity: num(data, 'mouse_sensitivity'),
    isLookActive: () => document.pointerLockElement === canvas,
  });
  canvas.addEventListener('click', () => { if (phase === 'play' && !card) void canvas.requestPointerLock?.(); });
  addEventListener('keydown', (e) => { if (!e.repeat) screens.key(e.code); });

  // ---- models (loaded while the title shows) ------------------------------------------------
  let cache: ModelCache = new Map();
  const ready = preloadModels(num(data, 'asset_load_timeout_s') * 1000, (m) => console.info(m)).then((c) => {
    cache = c;
    if (phase === 'title') stageOf(bossId); // swap the placeholder for the dog model
    else if (phase === 'boss') stageAll();
  });

  // ---- state ------------------------------------------------------------------------------
  const collection = createCollection(data.endings, BOSS_IDS, (data.endings.bosses[BOSS_IDS[0]] ?? []).length || 4);
  let phase: Phase = 'title';
  let bossId: string = bossList[0]!.id;
  let session: GameSession | null = null;
  let built: BuiltScene | null = null;
  let zones: InteractZones | null = null;
  let round: FetchRound | null = null;
  let card: { ui: UiCard; model: ChoiceCardModel; pointer: CardPointer } | null = null;
  let cardHideAt = Infinity;
  let rng = new Rng(data.config.seed);
  let dog = { x: 0, z: 0 };
  let yaw = 0;
  let pitch = 0;
  let locked = false;
  let arrowOn = false;
  let leading = false;
  let botClock = 0;
  /** Interact radius of the current scene (Boss trait + behind-counter bonus). */
  let interactRadius = traitCfg.interactRadius;
  /** Preview models on the stage: one on the title, one per Boss (matched to its card) on Boss select. */
  let previews: { id: string; holder: THREE.Group }[] = [];
  let spin = 0;
  /** One Boss model in a holder group: feet on y = 0, centred on the holder's axis so it spins in place. */
  const bossModel = (id: string): THREE.Group => {
    // The Boss's own model (assets/models/char-boss-<id>.glb, else the older boss-<id>.glb) when the
    // catalog has it, else the tinted stand-in.
    const real = instantiate(cache, `char-boss-${id}`);
    const own = real ?? instantiate(cache, `boss-${id}`);
    const inst = own ?? instantiate(cache, 'char-chanh-vang');
    const obj = inst?.object ?? new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.6, 0.8), new THREE.MeshBasicMaterial({ color: data.config.placeholder_color as string }));
    if (inst && !own) tintAll(obj, (bosses[id as keyof typeof bosses] ?? bossList[0]!).tint);
    obj.position.y = obj instanceof THREE.Mesh ? 0.3 : 0;
    if (own) { // fit an unknown-size model to the stand-in's height, feet on y = 0, centred
      const box = new THREE.Box3().setFromObject(obj);
      const h = Math.max(box.max.y - box.min.y, 1e-3);
      if (!real) obj.scale.multiplyScalar(0.7 / h); // char-boss-* are true scale: Bánh Bao stays the shortest
      box.setFromObject(obj);
      const c = box.getCenter(new THREE.Vector3());
      obj.position.set(obj.position.x - c.x, obj.position.y - box.min.y, obj.position.z - c.z);
    }
    const holder = new THREE.Group();
    holder.add(obj);
    return holder;
  };
  const clearStage = (): void => { for (const p of previews) stage.remove(p.holder); previews = []; };
  const stageOf = (id: string): void => {
    clearStage();
    const holder = bossModel(id);
    previews = [{ id, holder }];
    stage.add(holder);
    stageCamera.position.set(0, 0.6, 2.8);
    stageCamera.lookAt(0, 0.12, 0);
  };
  /** Boss select: all three Bosses at once, each placed above its card in draw(). */
  const stageAll = (): void => {
    clearStage();
    previews = bossList.map((b) => ({ id: b.id, holder: bossModel(b.id) }));
    for (const p of previews) stage.add(p.holder);
    stageCamera.position.set(0, 0.6, 2.8);
    stageCamera.lookAt(0, 0.12, 0);
  };
  const ray = new THREE.Raycaster();
  const facePlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  /** Puts each Boss model above the centre of its card, feet just over the heading (DOM rects, so resize-safe). */
  const placeOverCards = (): void => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>('.pw .boss'));
    const heading = document.querySelector<HTMLElement>('.pw h2.panel');
    if (cards.length !== previews.length || !heading) return;
    const feetPx = heading.getBoundingClientRect().top - 10;
    previews.forEach((p, i) => {
      const r = cards[i]!.getBoundingClientRect();
      const ndc = new THREE.Vector2(((r.left + r.width / 2) / innerWidth) * 2 - 1, 1 - (feetPx / innerHeight) * 2);
      ray.setFromCamera(ndc, stageCamera);
      if (ray.ray.intersectPlane(facePlane, hit)) p.holder.position.copy(hit);
      p.holder.visible = true;
    });
  };

  // ---- screens ----------------------------------------------------------------------------
  function showTitle(): void {
    phase = 'title';
    paws.setVisible(false);
    stageOf(bossId);
    screens.showTitle(ready, showBossSelect, () => showCollection(showTitle));
  }
  function showBossSelect(): void {
    phase = 'boss';
    paws.setVisible(false);
    stageAll();
    screens.showBossSelect(bossList, (id) => startDay(id), (id) => { bossId = id; });
  }
  function showEnding(): void {
    const view = session?.ending;
    if (!view) return;
    phase = 'ending';
    paws.setVisible(false);
    document.exitPointerLock?.();
    hideCard();
    clearHud();
    collection.unlock(view.endingId);
    screens.showEnding(view, bosses[view.bossId as keyof typeof bosses]?.name ?? view.bossId, () => startDay(bossId), showBossSelect, () => showCollection(showEnding));
  }
  function showCollection(back: () => void): void {
    screens.showCollection(collection.view(), (id) => bosses[id as keyof typeof bosses]?.name ?? id, back);
    collection.markSeen();
  }
  function clearHud(): void {
    screens.hud.setChip(null); screens.hud.setObjective(null); screens.hud.setFetch(null);
    screens.hud.setReaction(null); screens.hud.setArrow(null);
  }

  // ---- a day ------------------------------------------------------------------------------
  function newSession(id: string, startIndex: number): GameSession {
    session?.dispose();
    const s = createGameSession({
      story: { scenes: storyScenes }, config: data.config, owner: data.owner, rules: data.rules, endings: data.endings,
      bossId: id, startIndex, warn: (m) => console.info(m),
    });
    wire(s);
    return s;
  }

  function startDay(id: string): void {
    bossId = id;
    rng = new Rng(Number(params.get('seed')) || data.config.seed);
    const q = params.get('scene');
    const idx = q === null ? 0 : Number.isInteger(Number(q)) ? Number(q) : Math.max(0, sceneIds.indexOf(q));
    session = newSession(id, idx);
    screens.hide();
    phase = 'play';
    paws.setColor(pawColorOf(id));
    paws.setVisible(true);
    session.start();
  }

  function wire(s: GameSession): void {
    const bus = s.bus;
    bus.on('day:sceneChanged', (p) => {
      loadScene(p.sceneId);
      const text = (strings.hud_objectives as Record<string, string>)[p.sceneId] ?? null;
      screens.hud.setObjective(text);
      const chip = storyScenes.find((x) => x.id === p.sceneId)?.chip ?? p.sceneId;
      screens.hud.setChip(strings.hud_counter.replace('{chip}', chip).replace('{n}', String(sceneIds.indexOf(p.sceneId) + 1)).replace('{total}', String(sceneIds.length)));
      screens.hud.setReaction(null);
      screens.hud.setArrow(null);
      screens.hud.setFetch(null);
      hideCard();
      locked = false; arrowOn = false; leading = false; round = null;
    });
    bus.on('day:handover', (p) => {
      if (!built) return;
      screens.hud.setObjective(null);
      if (p.kind === 'choice') openCard(p.sceneId);
      else {
        round = createFetchRound({
          seconds: skipFetch ? num(data, 'debug_skip_fetch_seconds')
            : (storyScenes.find((x) => x.id === p.sceneId)?.fetchSeconds as number | undefined) ?? 60,
          bonusSecondsPerBall: bosses[bossId as keyof typeof bosses]?.bonusSeconds ?? 0,
          thresholds: data.config.fetch_thresholds as number[],
          pickRadius: num(data, 'fetch_pick_radius_m'),
          minDogDistance: num(data, 'fetch_ball_min_dog_distance_m'),
          firstBalls: built.spec.fetchBalls,
        }, built.spec.fetchArea ?? built.spec.walkable, rng, dog);
      }
    });
    bus.on('dog:lock', (p) => { locked = p.locked; zones?.setLocked(p.locked); });
    bus.on('owner:reactionShown', (p) => {
      screens.hud.setReaction(s.lastReaction);
      built?.npc.setPose(p.pose);
      if (!built?.npc.react(p.pose, dog)) built?.npc.faceTowards(dog.x, dog.z);
      // Only a card that is open gets a hide time: the yard's fetch reaction has no card, and a stale
      // time left from it closed the living-room card the moment it opened (the day then stalled).
      if (card) cardHideAt = s.now + 0.8;
    });
    bus.on('hint:arrow', (p) => { arrowOn = p.visible; if (!p.visible) screens.hud.setArrow(null); });
    bus.on('hint:autoLead', () => { leading = true; });
    bus.on('day:ended', () => { queueMicrotask(showEnding); });
  }

  function loadScene(id: string): void {
    if (built) { world.remove(built.root); built.dispose(); }
    const spec: SceneSpec = parseSceneSpec(id, data.scenes);
    spec.warnings.forEach((w) => console.info(w));
    built = buildScene(spec, cache, buildTuning);
    world.add(built.root);
    // The yard's balls lie in view from the start (fixed spots, the round uses the same ones).
    if (spec.fetchBalls.length > 0) built.setBalls(spec.fetchBalls);
    world.background = new THREE.Color(spec.look.background);
    const fog = spec.look.lighting?.fog;
    world.fog = fog ? new THREE.Fog(new THREE.Color(fog.color), fog.near, fog.far) : null;
    const report = evaluateSceneBudget(built.counters, {
      maxTriangles: num(data, 'scene_tri_budget'), maxDrawCalls: num(data, 'scene_draw_budget'),
    }, id);
    report.warnings.forEach((w) => console.info(w));
    dog = { x: spec.dog.x, z: spec.dog.z };
    yaw = (spec.dog.yawDeg * Math.PI) / 180;
    pitch = 0;
    // The pet-shop NPC stands behind a counter: talk from farther so the glass does not fill the view.
    interactRadius = sceneInteractRadius(interactRadiusFor(bosses[bossId as keyof typeof bosses] ?? bossList[0]!, id, traitCfg),
      spec.npc, num(data, 'npc_behind_counter_radius_bonus_m'));
    zones = createInteractZones(session!.bus as unknown as EventBus<InteractZoneEvents>, interactRadius);
  }

  function openCard(sceneId: string): void {
    const sc = storyScenes.find((x) => x.id === sceneId);
    if (!sc?.choices || !built || !session) return;
    const content = cardContentFor(sc as unknown as CardSceneData, (bosses[bossId as keyof typeof bosses] ?? bossList[0]!).name);
    const model = new ChoiceCardModel(sceneId, content.labels.length, session.bus);
    const ui = new UiCard(content, model, {
      layout: { ...layoutParamsFromConfig(data.config as never, theme.layout), textScale },
      button: { selectedScale: num(data, 'ui_selected_scale'), pressDepthPx: num(data, 'ui_press_depth_px') },
      pop: { durationS: num(data, 'ui_pop_duration_s'), overshoot: num(data, 'ui_pop_overshoot') },
      reducedMotion: reduced,
    });
    // The card always draws on top of the room (UI, not world geometry) and rides on the camera.
    const mat = ui.mesh.material as THREE.MeshBasicMaterial;
    mat.depthTest = false;
    mat.fog = false; // the card is UI: scene fog must not wash it out
    ui.mesh.renderOrder = 999;
    ui.mesh.position.set(0, num(data, 'ui_card_offset_y_m'), -num(data, 'ui_card_distance_m'));
    camera.add(ui.mesh);
    const pointer = new CardPointer(canvas, camera, ui, model);
    pointer.attach();
    card = { ui, model, pointer };
    cardHideAt = Infinity;
    document.exitPointerLock?.();
    // The dog turns to the NPC, so the owner stays above the card.
    yaw = Math.atan2(-(built.npc.x - dog.x), -(built.npc.z - dog.z));
    pitch = situationPitch({
      eyeY: eye, npcTopY: built.npc.topY, distance: Math.hypot(built.npc.x - dog.x, built.npc.z - dog.z),
      maxPitch: (num(data, 'situation_look_pitch_deg') * Math.PI) / 180,
      headAboveCentre: (num(data, 'situation_head_above_centre_deg') * Math.PI) / 180,
      limit: pitchLimit,
    });
    canvas.setAttribute('aria-label', strings.card_aria.replace('{headline}', content.title));
  }

  function hideCard(): void {
    cardHideAt = Infinity;
    if (!card) return;
    card.pointer.detach();
    camera.remove(card.ui.mesh);
    card.ui.dispose();
    card = null;
    cardHideAt = Infinity;
  }

  // ---- one fixed step ---------------------------------------------------------------------
  function step(): void {
    if (phase === 'title' || phase === 'boss') { spin += num(data, 'boss_preview_spin_rad_s') * STEP; return; }
    const s = session;
    if (!s || !built || !zones) return;
    const dt = STEP;
    const frame = input.poll(dt);
    s.update(dt);
    if (phase !== 'play') return;

    let stick = frame.move;
    if (autoplay) {
      botClock += dt;
      const target = round ? round.ball : { x: built.npc.x, z: built.npc.z };
      if (!locked) {
        yaw = Math.atan2(-(target.x - dog.x), -(target.z - dog.z));
        stick = { x: 0, y: 1 };
      }
      if (card && !card.model.done && botClock > 1) {
        const idx = sceneIds.indexOf(s.scene?.id ?? '');
        card.model.confirm(picks[idx] ?? 0);
      }
    } else if (!locked) {
      yaw += frame.turn.yaw;
      pitch = Math.max(-pitchLimit, Math.min(pitchLimit, pitch + frame.turn.pitch));
    }
    if (!card) botClock = 0;

    const boss = bosses[bossId as keyof typeof bosses] ?? bossList[0]!;
    const before = dog;
    dog = stepDog(dog, { stick: zones.gateStick(stick), yaw, speedMultiplier: boss.speedMultiplier, bodyRadius: boss.bodyRadius },
      moveTuning, built.spec.colliders, dt, built.spec.walkable);
    paws.update(Math.hypot(dog.x - before.x, dog.z - before.z), dt);
    const st = s.day.state;
    if (st === 'SceneIntro' || st === 'Explore') zones.update(dog, [{ id: built.npc.id, x: built.npc.x, z: built.npc.z }]);

    if (leading && (st === 'SceneIntro' || st === 'Explore')) {
      const dx = dog.x - built.npc.x, dz = dog.z - built.npc.z, d = Math.hypot(dx, dz);
      if (d > interactRadius * 0.8) {
        const v = (num(data, 'npc_lead_speed_mps') * dt) / d;
        built.npc.x += dx * v; built.npc.z += dz * v;
        built.npc.faceTowards(dog.x, dog.z);
      }
    }
    if (st === 'SceneIntro' && s.day.sceneIndex >= 0) { /* objective stays during intro */ } else screens.hud.setObjective(null);

    if (round) {
      round.update(dt, dog);
      built.setBalls(round.balls);
      screens.hud.setFetch(strings.hud_fetch.replace('{n}', String(round.count)).replace('{s}', String(Math.ceil(round.timeLeft))));
      if (round.done) { const r = round; round = null; built.setBalls([]); screens.hud.setFetch(null); s.completeFetch(r.points); }
    }
    if (s.now >= cardHideAt) hideCard();
    built.update(dt);
    if (card) card.ui.update(dt);
    if (arrowOn) {
      const dx = built.npc.x - dog.x, dz = built.npc.z - dog.z;
      const want = Math.atan2(-dx, -dz);
      let a = yaw - want; // positive = target to the right
      a = Math.atan2(Math.sin(a), Math.cos(a));
      screens.hud.setArrow(a);
    }
  }

  const perfOn = params.get('perf') === '1';
  const perf = { frames: 0, drawMs: 0, intervalMs: 0, lastAt: 0 };
  function draw(): void {
    if (phase === 'title' || phase === 'boss') {
      if (phase === 'boss') placeOverCards();
      // Faces the player (models face -Z, so PI turns them to the camera) and sways instead of
      // spinning, so the face is always shown.
      for (const p of previews) p.holder.rotation.y = Math.PI + Math.sin(spin) * 0.6;
      renderer.render(stage, stageCamera);
      return;
    }
    if (!built) return;
    camera.position.set(dog.x, eye, dog.z);
    camera.rotation.set(pitch, yaw, 0);
    if (card) card.ui.update(0);
    if (!perfOn) { renderer.render(world, camera); return; }
    const t0 = performance.now();
    renderer.render(world, camera);
    const t1 = performance.now();
    perf.frames++; perf.drawMs += t1 - t0;
    if (perf.lastAt > 0) perf.intervalMs += t0 - perf.lastAt;
    perf.lastAt = t0;
    (window as unknown as { __perf?: unknown }).__perf = {
      frames: perf.frames, avgDrawMs: perf.drawMs / perf.frames, avgIntervalMs: perf.intervalMs / Math.max(1, perf.frames - 1),
      drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
      antialias, pixelRatio: renderer.getPixelRatio(), shadowMap: buildTuning.shadowMap.enabled,
    };
  }

  // ---- first screen / debug targets ---------------------------------------------------------
  const wantedBoss = params.get('boss');
  const wantedScreen = params.get('screen');
  if (wantedBoss && wantedBoss in bosses) bossId = wantedBoss;
  if (wantedScreen === 'ending' || wantedScreen === 'collection') {
    await ready;
    const s = newSession(bossId, 0);
    session = s;
    loadScene(sceneIds[0]!);
    simulateDay(s, sceneIds, picks.length > 0 ? picks : [0, 0, 0, 0], 2);
    if (wantedScreen === 'collection') {
      await new Promise((r) => setTimeout(r)); // let the queued day:ended -> showEnding run first
      collection.unlock(s.ending?.endingId ?? '');
      collection.unlock('secret');
      collection.unlock('banh-bao-2');
      showCollection(showTitle);
    } else showEnding();
  } else if (wantedScreen === 'boss') {
    showBossSelect();
  } else if (wantedBoss && wantedBoss in bosses && wantedScreen !== 'title') {
    await ready;
    startDay(bossId);
  } else {
    showTitle();
  }

  return {
    step,
    draw,
    ready,
    choose(i) { return card ? card.model.confirm(i) : false; },
    snapshot() {
      const s = session;
      return {
        phase, boss: phase === 'title' ? null : bossId,
        sceneId: s?.scene?.id ?? null, dayState: s?.day.state ?? null,
        dog: phase === 'play' ? { x: dog.x, z: dog.z, yaw } : null,
        locked, cardOpen: card !== null, balls: round?.count ?? 0,
        ending: s?.ending ? { endingId: s.ending.endingId, tier: s.ending.tier, secret: s.ending.secret, dayScore: s.ending.dayScore } : null,
        budget: built?.counters ?? null,
      };
    },
  };
}
