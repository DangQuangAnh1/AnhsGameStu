// Pointing at the card: mouse/pointer ray and keys 1-4 (ADR-0004; story 002).
// THREE.Raycaster is NOT covered by docs/engine-reference/web/threejs.md (UNVERIFIED): used per its
// long-stable API (setFromCamera, set, intersectObject -> hit.uv). WebXR controller rays: feed
// origin/direction to castRay() from the InputSource layer (story 004 of input); not wired here.

import * as THREE from 'three';
import type { ChoiceCardModel } from '../../game/ui/button-state';
import { choiceFromKey } from '../../game/ui/key-map';
import type { UiCard } from './ui-card';

/** Routes pointer and keyboard input to a card's model. */
export class CardPointer {
  private readonly raycaster = new THREE.Raycaster();
  private readonly ndc = new THREE.Vector2();
  private hovered = -1;

  constructor(
    private readonly dom: HTMLElement,
    private readonly camera: THREE.Camera,
    private readonly card: UiCard,
    private readonly model: ChoiceCardModel,
    private readonly keyTarget: Pick<Window, 'addEventListener' | 'removeEventListener'> = window,
  ) {}

  /** Starts listening. */
  attach(): void {
    this.dom.addEventListener('pointermove', this.onMove);
    this.dom.addEventListener('pointerdown', this.onDown);
    this.dom.addEventListener('pointerup', this.onUp);
    this.keyTarget.addEventListener('keydown', this.onKey as EventListener);
  }

  /** Stops listening. */
  detach(): void {
    this.dom.removeEventListener('pointermove', this.onMove);
    this.dom.removeEventListener('pointerdown', this.onDown);
    this.dom.removeEventListener('pointerup', this.onUp);
    this.keyTarget.removeEventListener('keydown', this.onKey as EventListener);
  }

  /**
   * Casts a world ray at the card and returns the button hit, or -1. Works for a mouse ray and for
   * a controller ray alike.
   */
  castRay(origin: THREE.Vector3, direction: THREE.Vector3): number {
    this.raycaster.set(origin, direction);
    return this.hitFromRaycaster();
  }

  private hitFromRaycaster(): number {
    this.card.mesh.updateWorldMatrix(true, false);
    const hit = this.raycaster.intersectObject(this.card.mesh, false)[0];
    if (!hit || !hit.uv) return -1;
    return this.card.hitTest(hit.uv.x, hit.uv.y);
  }

  private pick(e: PointerEvent): number {
    const r = this.dom.getBoundingClientRect();
    this.ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.raycaster.setFromCamera(this.ndc, this.camera);
    return this.hitFromRaycaster();
  }

  private readonly onMove = (e: PointerEvent): void => {
    this.hovered = this.pick(e);
    this.model.hover(this.hovered >= 0 ? this.hovered : null);
  };
  private readonly onDown = (e: PointerEvent): void => {
    const i = this.pick(e);
    if (i >= 0) this.model.press(i);
  };
  private readonly onUp = (e: PointerEvent): void => {
    const i = this.pick(e);
    if (i >= 0) this.model.confirm(i); // a click that began elsewhere still counts only on a button
    else this.model.hover(null);
  };
  private readonly onKey = (e: KeyboardEvent): void => {
    if (e.repeat) return;
    const i = choiceFromKey(e.key, this.model.states.length);
    if (i >= 0) this.model.confirm(i);
  };
}
