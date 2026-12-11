// THROWAWAY debug view for stories ui-001..003 (activated by ?view=ui): the kitchen scene's card
// as a world-anchored quad at dog eye height; mouse hover/click and keys 1-4 choose.
// ?reduce=1 turns reduced motion on. Exposes window.__ui for the Playwright check.

import * as THREE from 'three';
import config from '../../../data/config.json';
import story from '../../../data/story.json';
import theme from '../../../data/ui-theme.json';
import strings from '../../../data/ui-strings.json';
import { eyeY, resolveCameraHeight } from '../../game/input/camera-height';
import { EventBus } from '../../game/core/event-bus';
import type { GameEvents } from '../../game/core/events';
import { ChoiceCardModel } from '../../game/ui/button-state';
import { buttonCenterLocal, cardContentFor, layoutParamsFromConfig, type CardSceneData } from '../../game/ui/card-layout';
import { resolveReducedMotion } from '../../game/ui/motion-policy';
import { CardPointer } from '../ui/pointer';
import { UiCard } from '../ui/ui-card';


/** Test hook shape on `window.__ui`. */
export interface UiViewHook {
  lastChoice: number | null;
  choiceCount: number;
  redraws: () => number;
  /** Client-pixel centre of button i. */
  buttonClientPos: (i: number) => { x: number; y: number };
}

/**
 * Builds the debug scene on the page canvas and starts its render loop.
 *
 * @example
 * startUiView(document.querySelector<HTMLCanvasElement>('#game')!);
 */
export function startUiView(canvas: HTMLCanvasElement): void {
  const params = new URLSearchParams(location.search);
  const scene3 = story.scenes.find((s) => s.id === 'kitchen') as unknown as CardSceneData;
  const content = cardContentFor(scene3, story.bosses['banh-bao'].name);
  const textScale = Number(params.get('scale') ?? config.ui_text_scale.value);
  const layoutParams = { ...layoutParamsFromConfig(config, theme.layout), textScale };
  const reduced = resolveReducedMotion(params.has('reduce') ? params.get('reduce') === '1' : undefined,
    matchMedia('(prefers-reduced-motion: reduce)').matches);

  const bus = new EventBus<GameEvents>();
  const model = new ChoiceCardModel(content.sceneId, content.labels.length, bus);
  const card = new UiCard(content, model, {
    layout: layoutParams,
    button: { selectedScale: config.ui_selected_scale.value, pressDepthPx: config.ui_press_depth_px.value },
    pop: { durationS: config.ui_pop_duration_s.value, overshoot: config.ui_pop_overshoot.value },
    reducedMotion: reduced,
  });

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(devicePixelRatio || 1);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#8fb8de');
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(12, 12), new THREE.MeshBasicMaterial({ color: '#b08968' }));
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  const eye = eyeY(0, resolveCameraHeight(config.camera_height));
  const camera = new THREE.PerspectiveCamera(70, 1, 0.05, 100);
  camera.position.set(0, eye, 0);
  // Card centre at eye height, lifted only as far as needed to stay above the floor; faces the eye.
  const dist = config.ui_card_distance_m.value;
  card.mesh.position.set(0, Math.max(eye, card.layout.heightM / 2 + 0.02), -dist);
  card.mesh.lookAt(camera.position);
  camera.lookAt(card.mesh.position);
  scene.add(card.mesh);

  const fit = (): void => {
    renderer.setSize(innerWidth, innerHeight);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  };
  addEventListener('resize', fit);
  fit();

  canvas.setAttribute('aria-label', strings.card_aria.replace('{headline}', content.title));
  const pointer = new CardPointer(canvas, camera, card, model);
  pointer.attach();

  const hook: UiViewHook = {
    lastChoice: null,
    choiceCount: content.labels.length,
    redraws: () => card.redraws,
    buttonClientPos: (i) => {
      const c = buttonCenterLocal(card.layout, i);
      const v = card.mesh.localToWorld(new THREE.Vector3(c.x, c.y, 0)).project(camera);
      const r = canvas.getBoundingClientRect();
      return { x: r.left + ((v.x + 1) / 2) * r.width, y: r.top + ((1 - v.y) / 2) * r.height };
    },
  };
  (window as unknown as { __ui: UiViewHook }).__ui = hook;
  bus.on('ui:choiceSelected', (p) => { hook.lastChoice = p.choiceIndex; });

  const timer = new THREE.Timer();
  timer.connect(document);
  renderer.setAnimationLoop((now: number) => {
    timer.update(now);
    card.update(Math.min(timer.getDelta(), 0.1));
    renderer.render(scene, camera);
  });
}
