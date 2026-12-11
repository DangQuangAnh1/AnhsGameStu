// The situation card as a world-anchored quad with a CanvasTexture (ADR-0004). Redraws only when dirty.
// three.js 0.186.1: CanvasTexture and `colorSpace` are NOT covered by docs/engine-reference/web/threejs.md
// (UNVERIFIED); colour space moved to `texture.colorSpace = SRGBColorSpace` in r152+, used here as such.

import * as THREE from 'three';
import { computeCardLayout, hitTest, type CardContent, type CardLayout, type LayoutParams } from '../../game/ui/card-layout';
import type { ChoiceCardModel, ButtonVisualTuning } from '../../game/ui/button-state';
import { isPopping, popScale } from '../../game/ui/motion-policy';
import { canvasMeasure, drawCard } from './card-renderer';

/** Pop animation tuning (config `ui_pop_*`). */
export interface PopTuning { durationS: number; overshoot: number }

/** Options of {@link UiCard}. */
export interface UiCardOptions {
  layout: LayoutParams;
  button: ButtonVisualTuning;
  pop: PopTuning;
  reducedMotion: boolean;
}

/** A situation card: `mesh` goes into the scene; call {@link UiCard.update} every frame. */
export class UiCard {
  /** The quad; its `scale` carries the appear pop. */
  readonly mesh: THREE.Mesh;
  /** Computed layout (metres). */
  readonly layout: CardLayout;
  /** True when the canvas must be redrawn on the next update. */
  dirty = true;
  /** Number of canvas redraws so far (for the "redraw only when dirty" check). */
  redraws = 0;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly texture: THREE.CanvasTexture;
  private elapsed = 0;

  constructor(content: CardContent, private readonly model: ChoiceCardModel, private readonly opts: UiCardOptions) {
    const canvas = document.createElement('canvas');
    canvas.width = opts.layout.canvasWidthPx;
    canvas.height = 8;
    const measureCtx = canvas.getContext('2d')!;
    this.layout = computeCardLayout(content, opts.layout, canvasMeasure(measureCtx));
    canvas.width = this.layout.canvasW; // resizing resets the context
    canvas.height = this.layout.canvasH;
    this.ctx = canvas.getContext('2d')!;
    this.texture = new THREE.CanvasTexture(canvas);
    this.texture.colorSpace = THREE.SRGBColorSpace;
    this.texture.generateMipmaps = false;
    this.texture.minFilter = THREE.LinearFilter;
    this.mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(this.layout.widthM, this.layout.heightM),
      new THREE.MeshBasicMaterial({ map: this.texture, transparent: true, toneMapped: false }),
    );
    model.subscribe(() => { this.dirty = true; });
    this.show();
    // Fonts load late: redraw (layout stays; a late font only changes glyph widths slightly).
    void document.fonts?.ready.then(() => { this.dirty = true; });
  }

  /** (Re)starts the appear animation; with reduced motion the card is at full size at once. */
  show(): void { this.elapsed = 0; this.mesh.scale.setScalar(this.scaleNow()); }

  /** Button index at texture coords `u,v` (three.js uv), or -1. */
  hitTest(u: number, v: number): number { return hitTest(this.layout, u, v); }

  /** Advances the pop and redraws the canvas if dirty. Cheap when nothing changed. */
  update(dtS: number): void {
    if (isPopping(this.elapsed, this.opts.pop.durationS, this.opts.reducedMotion)) {
      this.elapsed += dtS;
      this.mesh.scale.setScalar(this.scaleNow());
    }
    if (this.dirty) {
      drawCard(this.ctx, this.layout, this.model.states, this.opts.button);
      this.texture.needsUpdate = true;
      this.dirty = false;
      this.redraws++;
    }
  }

  /** Releases GPU resources. */
  dispose(): void {
    this.texture.dispose();
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }

  private scaleNow(): number {
    // popScale is 0 at t=0 (invisible, tiny but non-zero to keep the matrix invertible).
    return Math.max(0.0001, popScale(this.elapsed, this.opts.pop.durationS, this.opts.pop.overshoot, this.opts.reducedMotion));
  }
}
