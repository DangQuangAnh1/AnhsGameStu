// Pure layout + hit-test math for the situation card (GDD ui-screens-hud, ADR-0004;
// look: design/art/reference/figma-moodboard.md "Thẻ lựa chọn").
// No three.js, no DOM: text measuring is injected. All rects are in card-local METRES,
// origin top-left of the card, y pointing down. UV (three.js) has origin bottom-left.

/** A rectangle in card-local metres (y down). */
export interface Rect { x: number; y: number; w: number; h: number }

/** Which font a measurement is for. */
export type TextRole = 'title' | 'body' | 'button';

/** Returns the width in PIXELS of `text` drawn at `fontPx`. Injected so tests need no canvas. */
export type Measure = (text: string, fontPx: number, role: TextRole) => number;

/** Everything the layout needs; built by {@link layoutParamsFromConfig}. */
export interface LayoutParams {
  distanceM: number;
  cardWidthM: number;
  bodyDeg: number;
  titleDeg: number;
  buttonDeg: number;
  buttonGapDeg: number;
  /** 1, 1.25 or 1.5 (accessibility text size). */
  textScale: number;
  canvasWidthPx: number;
  capHeightRatio: number;
  lineHeightRatio: number;
  paddingCapRatio: number;
}

/**
 * The text the card shows (figma moodboard: upper-case title, a question line, four rows A-D
 * each with a small icon). Built from data/story.json by {@link cardContentFor}.
 */
export interface CardContent {
  sceneId: string;
  /** Title, already upper-cased (e.g. "BÁNH BAO ĐÓI RỒI!"). */
  title: string;
  /** The question line under the title (e.g. "Làm sao để chủ cho ăn?"). */
  question: string;
  /** True: a red "!" box sits left of the title (the thief scene). */
  alert?: boolean;
  /** Icon id per choice (see the renderer's icon set); missing or unknown ids draw a paw. */
  icons?: string[];
  labels: string[];
}

/** A wrapped block of text. `y` is the block top; `x` is the left edge, or the centre when `align` is 'center'. */
export interface TextBlock { lines: string[]; fontPx: number; lineHeightM: number; x: number; y: number; align?: 'left' | 'center' }

/** One laid-out choice row. */
export interface ButtonLayout {
  rect: Rect;
  text: TextBlock;
  /** Left edge of the "A." letter column, metres. */
  letterX: number;
  /** Square icon box left of the letter, metres. */
  icon: Rect;
  /** True when the label still needs more than 2 lines at the smallest allowed size. */
  overflow: boolean;
}

/** Result of {@link computeCardLayout}. */
export interface CardLayout {
  widthM: number;
  heightM: number;
  canvasW: number;
  canvasH: number;
  pxPerM: number;
  bodyCapM: number;
  titleCapM: number;
  padM: number;
  /** The red "!" box (only when the content has `alert`). */
  alertRect: Rect | null;
  title: TextBlock;
  question: TextBlock;
  buttons: ButtonLayout[];
  /** Icon id per row (from the content; '' when none). */
  icons: string[];
}

/** The `ui_*` tuning objects of data/config.json (only what the layout reads). */
export interface UiConfig {
  ui_card_distance_m: { value: number };
  ui_card_width_m: { value: number };
  ui_body_text_deg: { value: number };
  ui_title_text_deg: { value: number };
  ui_button_deg: { value: number };
  ui_button_gap_deg: { value: number };
  ui_text_scale: { value: number };
  ui_canvas_width_px: { value: number };
}

/** The `layout` block of data/ui-theme.json. */
export interface ThemeLayout {
  cap_height_ratio: number;
  line_height_ratio: number;
  padding_cap_ratio: number;
}

/** Max label lines per button (GDD edge case: at most two lines). */
export const MAX_LABEL_LINES = 2;
/** Hard cap on canvas width (control manifest). */
export const MAX_CANVAS_WIDTH_PX = 1024;

/**
 * World height of something that subtends `angleDeg` at `distanceM`:
 * `2 * distance * tan(angle / 2)` (GDD Formulas). 1.5 deg at 2 m = 5.2 cm.
 */
export function heightWorld(distanceM: number, angleDeg: number): number {
  return 2 * distanceM * Math.tan((angleDeg * Math.PI) / 360);
}

/** Builds {@link LayoutParams} from data/config.json and data/ui-theme.json; canvas width is clamped to 1024. */
export function layoutParamsFromConfig(c: UiConfig, t: ThemeLayout): LayoutParams {
  return {
    distanceM: c.ui_card_distance_m.value,
    cardWidthM: c.ui_card_width_m.value,
    bodyDeg: c.ui_body_text_deg.value,
    titleDeg: c.ui_title_text_deg.value,
    buttonDeg: c.ui_button_deg.value,
    buttonGapDeg: c.ui_button_gap_deg.value,
    textScale: c.ui_text_scale.value,
    canvasWidthPx: Math.min(c.ui_canvas_width_px.value, MAX_CANVAS_WIDTH_PX),
    capHeightRatio: t.cap_height_ratio,
    lineHeightRatio: t.line_height_ratio,
    paddingCapRatio: t.padding_cap_ratio,
  };
}

/**
 * Greedy word wrap. Never cuts text: a single word wider than `maxWidthPx` is split by characters.
 * Empty text gives no lines.
 */
export function wrapText(text: string, maxWidthPx: number, fontPx: number, role: TextRole, measure: Measure): string[] {
  const words = text.split(/\s+/).filter((w) => w.length > 0);
  const lines: string[] = [];
  let cur = '';
  const push = (w: string): void => {
    const trial = cur ? `${cur} ${w}` : w;
    if (measure(trial, fontPx, role) <= maxWidthPx) { cur = trial; return; }
    if (cur) { lines.push(cur); cur = ''; }
    if (measure(w, fontPx, role) <= maxWidthPx) { cur = w; return; }
    for (const ch of w) {
      if (cur && measure(cur + ch, fontPx, role) > maxWidthPx) { lines.push(cur); cur = ''; }
      cur += ch;
    }
  };
  for (const w of words) push(w);
  if (cur) lines.push(cur);
  return lines;
}

/** Row letters shown before each label (keys 1-4 still pick rows 1-4). */
export const ROW_LETTERS = ['A', 'B', 'C', 'D'];

/**
 * Lays out the card top to bottom: centred title (with the optional "!" box), centred question,
 * then four stacked rows [icon] "A." label. Text size is the angular size at `distanceM` times
 * `textScale`. Row labels wrap to at most two lines, shrinking down to the unscaled body size
 * before reporting `overflow` (never cut).
 */
export function computeCardLayout(content: CardContent, p: LayoutParams, measure: Measure): CardLayout {
  const pxPerM = p.canvasWidthPx / p.cardWidthM;
  const bodyCapM = heightWorld(p.distanceM, p.bodyDeg) * p.textScale;
  const titleCapM = heightWorld(p.distanceM, p.titleDeg) * p.textScale;
  const toPx = (capM: number): number => (capM * pxPerM) / p.capHeightRatio;
  const lineM = (fontPx: number): number => (fontPx / pxPerM) * p.lineHeightRatio;
  const bodyPx = toPx(bodyCapM);
  const titlePx = toPx(titleCapM);
  const pad = bodyCapM * p.paddingCapRatio;
  const innerW = p.cardWidthM - 2 * pad;
  const centre = p.cardWidthM / 2;

  let y = pad;
  const titleLine = lineM(titlePx);
  const alertSide = titleLine * 0.9;
  const alertW = content.alert ? alertSide + pad * 0.5 : 0;
  const titleLines = wrapText(content.title, (innerW - alertW) * pxPerM, titlePx, 'title', measure);
  const titleWidest = Math.max(0, ...titleLines.map((l) => measure(l, titlePx, 'title') / pxPerM));
  // The "!" box and the title are centred together as one group.
  const groupLeft = centre - (alertW + titleWidest) / 2;
  const alertRect: Rect | null = content.alert ? { x: groupLeft, y: y + (titleLine - alertSide) / 2, w: alertSide, h: alertSide } : null;
  const title: TextBlock = {
    lines: titleLines, fontPx: titlePx, lineHeightM: titleLine, x: groupLeft + alertW + titleWidest / 2, y, align: 'center',
  };
  y += titleLines.length * titleLine + pad * 0.3;
  const question: TextBlock = {
    lines: wrapText(content.question, innerW * pxPerM, bodyPx, 'body', measure), fontPx: bodyPx, lineHeightM: lineM(bodyPx), x: centre, y, align: 'center',
  };
  y += question.lines.length * question.lineHeightM + pad * 0.8;

  const gap = heightWorld(p.distanceM, p.buttonGapDeg);
  const minPx = bodyPx / p.textScale;
  const iconSide = lineM(bodyPx) * 1.05;
  const letterW = Math.max(...ROW_LETTERS.map((l) => measure(`${l}.`, bodyPx, 'button'))) / pxPerM + pad * 0.35;
  const buttons: ButtonLayout[] = content.labels.map((label) => {
    const iconX = pad + pad * 0.6;
    const letterX = iconX + iconSide + pad * 0.5;
    const textX = letterX + letterW;
    const textW = p.cardWidthM - pad - textX - pad * 0.5 - pad * 1.2; // room for the key tag / tick on the right
    let px = bodyPx;
    let lines = wrapText(label, textW * pxPerM, px, 'button', measure);
    while (lines.length > MAX_LABEL_LINES && px > minPx) {
      px = Math.max(minPx, px * 0.92);
      lines = wrapText(label, textW * pxPerM, px, 'button', measure);
    }
    const lh = lineM(px);
    const h = Math.max(lines.length * lh + pad * 0.7, iconSide + pad * 0.6);
    const rect: Rect = { x: pad, y, w: innerW, h };
    const text: TextBlock = { lines, fontPx: px, lineHeightM: lh, x: textX, y: y + (h - lines.length * lh) / 2 };
    const icon: Rect = { x: iconX, y: y + (h - iconSide) / 2, w: iconSide, h: iconSide };
    y += h + gap;
    return { rect, text, letterX, icon, overflow: lines.length > MAX_LABEL_LINES };
  });
  y += pad - gap;
  const heightM = Math.max(y, pad * 2);
  return {
    widthM: p.cardWidthM, heightM, pxPerM, bodyCapM, titleCapM, padM: pad,
    canvasW: Math.round(p.canvasWidthPx), canvasH: Math.ceil(heightM * pxPerM),
    alertRect, title, question, buttons, icons: content.labels.map((_, i) => content.icons?.[i] ?? ''),
  };
}

/** The card fields of one story.json choice scene (all optional; the card falls back to headline / intro). */
export interface CardSceneData {
  id: string;
  headline?: string;
  intro?: string;
  cardTitle?: string;
  cardQuestion?: string;
  cardAlert?: boolean;
  choices?: Array<{ label: string; icon?: string }>;
}

/**
 * Builds {@link CardContent} for `scene` and the Boss named `bossName`: `{boss}` in `cardTitle` /
 * `cardQuestion` becomes the name, the title is upper-cased (Vietnamese locale). Without
 * `cardTitle` the headline is used; without `cardQuestion` the intro.
 */
export function cardContentFor(scene: CardSceneData, bossName: string): CardContent {
  const fill = (t: string): string => t.split('{boss}').join(bossName);
  const choices = scene.choices ?? [];
  return {
    sceneId: scene.id,
    title: fill(scene.cardTitle ?? scene.headline ?? '').toLocaleUpperCase('vi-VN'),
    question: fill(scene.cardQuestion ?? scene.intro ?? ''),
    alert: scene.cardAlert === true,
    icons: choices.map((c) => c.icon ?? ''),
    labels: choices.map((c) => c.label),
  };
}

/**
 * Which button a card-local point hits, or -1. `u,v` are three.js uv (0..1, origin bottom-left),
 * as returned by a raycast hit on the card quad. The test is geometry only; locked state is the model's job.
 */
export function hitTest(layout: CardLayout, u: number, v: number): number {
  const x = u * layout.widthM;
  const y = (1 - v) * layout.heightM;
  return layout.buttons.findIndex((b) => x >= b.rect.x && x <= b.rect.x + b.rect.w && y >= b.rect.y && y <= b.rect.y + b.rect.h);
}

/** Card-local centre (metres from the card centre, y up) of button `i`; used to aim a ray at it. */
export function buttonCenterLocal(layout: CardLayout, i: number): { x: number; y: number } {
  const r = layout.buttons[i].rect;
  return { x: r.x + r.w / 2 - layout.widthM / 2, y: layout.heightM / 2 - (r.y + r.h / 2) };
}
