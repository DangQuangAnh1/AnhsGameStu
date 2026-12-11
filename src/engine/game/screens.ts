// DOM overlay of the playable loop: title, Boss select, HUD and ending screen (story day-flow-scenes/004).
// All visible text is Vietnamese and comes from data/ui-strings.json and data/story.json; colours from
// data/ui-theme.json. The situation card itself is a canvas in the 3D scene (ADR-0004), not here.

import theme from '../../../data/ui-theme.json';
import strings from '../../../data/ui-strings.json';
import type { BossRecord } from '../../game/boss/boss-data';
import type { CollectionView } from '../../game/ending/collection';
import type { EndingView, ReactionView } from '../../game/day/game-session';

const C = theme.colors;
const fill = (s: string, v: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));

const CSS = `
.pw{position:fixed;inset:0;pointer-events:none;font-family:"Be Vietnam Pro","Baloo 2",system-ui,sans-serif;color:${C.ink}}
.pw *{box-sizing:border-box}
.pw .panel{pointer-events:auto;background:${C.card};border:6px solid ${C.border};border-radius:28px;box-shadow:0 6px 0 ${C.sun_shadow};padding:22px 30px}
.pw .full{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;text-align:center}
.pw h1{margin:0;font-size:64px;font-weight:800;color:${C.accent};text-shadow:0 4px 0 ${C.sun}}
.pw h2{margin:0;font-size:36px;font-weight:800}
.pw p{margin:0;font-size:20px}
.pw .btn{pointer-events:auto;cursor:pointer;font:inherit;font-size:26px;font-weight:700;color:${C.ink};background:${C.sun};border:5px solid ${C.sun_border};border-radius:22px;box-shadow:0 6px 0 ${C.sun_shadow};padding:10px 26px;white-space:nowrap}
.pw .btn:hover{transform:scale(1.05)}
.pw .btn:disabled{opacity:.6;cursor:wait}
.pw .bosses{display:flex;gap:22px;margin-top:10px}
.pw .boss{width:300px;cursor:pointer;text-align:left;font:inherit;color:inherit;display:flex;flex-direction:column;gap:6px}
.pw .boss:hover{transform:translateY(-4px)}
.pw .boss b{font-size:28px}
.pw .tag{display:inline-block;background:${C.beige};border-radius:12px;padding:2px 10px;margin:2px 4px 2px 0;font-size:15px}
.pw .hint{font-size:16px;opacity:.85;background:rgba(255,248,236,.85);border-radius:12px;padding:4px 12px}
.pw .hud-top{position:absolute;left:18px;top:14px;display:flex;flex-direction:column;gap:8px;align-items:flex-start}
.pw .chip{background:${C.card};border:4px solid ${C.border};border-radius:18px;padding:4px 16px;font-size:20px;font-weight:700}
.pw .objective{background:${C.sun};border:4px solid ${C.sun_border};border-radius:18px;padding:6px 18px;font-size:20px;font-weight:600;max-width:70vw}
.pw .fetch{position:absolute;right:18px;top:14px;background:${C.card};border:4px solid ${C.border};border-radius:18px;padding:6px 18px;font-size:24px;font-weight:700}
.pw .reaction{position:absolute;left:50%;bottom:28px;transform:translateX(-50%);width:min(760px,90vw);text-align:left}
.pw .reaction .who{font-size:14px;font-weight:700;color:${C.accent};text-transform:uppercase}
.pw .reaction .line{font-size:26px;font-weight:700;margin:2px 0 6px}
.pw .reaction .card-title{font-size:18px;font-weight:700}
.pw .reaction .card-text{font-size:16px}
.pw .arrow{position:absolute;left:50%;top:60px;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;font-size:18px;font-weight:700}
.pw .arrow i{font-style:normal;font-size:46px;color:${C.accent};text-shadow:0 3px 0 ${C.card}}
.pw .tier{font-size:96px;font-weight:800;color:${C.accent};line-height:1}
.pw .secret{color:${C.sun_shadow};font-weight:800;font-size:26px}
.pw .ending{max-width:640px;display:flex;flex-direction:column;gap:10px;align-items:center}
.pw .row{display:flex;gap:16px;margin-top:8px}
.pw .grid{display:flex;flex-direction:column;gap:10px;align-items:stretch}
.pw .grid .brow{display:flex;gap:10px;align-items:stretch}
.pw .slot{position:relative;width:200px;min-height:84px;border:4px solid ${C.border};border-radius:16px;background:${C.beige};display:flex;align-items:center;justify-content:center;padding:8px;font-size:17px;font-weight:700}
.pw .slot.open{background:${C.card}}
.pw .slot.locked{color:#8f8576;font-size:34px;background:#d8d2c6;border-color:#b5ad9e}
.pw .slot .new{position:absolute;top:-12px;right:-8px;background:${C.accent};color:#fff;border-radius:10px;padding:1px 8px;font-size:14px;transform:rotate(8deg)}
.pw .rowlabel{width:120px;display:flex;align-items:center;font-weight:800;font-size:20px}
`;

/** The HUD part of the overlay. Every setter takes null to hide its element. */
export interface Hud {
  setChip(text: string | null): void;
  setObjective(text: string | null): void;
  setFetch(text: string | null): void;
  setReaction(r: ReactionView | null): void;
  /** Arrow toward the NPC: angle in radians, 0 = straight ahead, positive = to the right. */
  setArrow(angleRad: number | null): void;
}

/** The overlay's screens. Each show* replaces the previous one; hide() clears the screens. */
export interface Screens {
  readonly hud: Hud;
  /** `ready` resolves when models are loaded; the button waits for it. */
  showTitle(ready: Promise<unknown>, onStart: () => void, onCollection?: () => void): void;
  showBossSelect(bosses: BossRecord[], onPick: (id: string) => void, onHover: (id: string) => void): void;
  showEnding(view: EndingView, bossName: string, onReplay: () => void, onChangeBoss: () => void, onCollection?: () => void): void;
  /** The 13-slot ending collection; `bossName` maps a Boss id to its display name. */
  showCollection(view: CollectionView, bossName: (id: string) => string, onBack: () => void): void;
  hide(): void;
  /** Forwards a key to the screen currently shown (Enter, Space, Digit1-3). */
  key(code: string): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string, parent?: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  parent?.appendChild(e);
  return e;
}

/** Creates the overlay under `host` (normally document.body). */
export function createScreens(host: HTMLElement): Screens {
  const style = el('style', '');
  style.textContent = CSS;
  document.head.appendChild(style);
  const root = el('div', 'pw', undefined, host);
  const screen = el('div', '', undefined, root);
  const hudRoot = el('div', '', undefined, root);
  let keyFn: (code: string) => void = () => {};

  const top = el('div', 'hud-top', undefined, hudRoot);
  const chip = el('div', 'chip', undefined, top);
  const objective = el('div', 'objective', undefined, top);
  const fetchBox = el('div', 'fetch', undefined, hudRoot);
  const reaction = el('div', 'panel reaction', undefined, hudRoot);
  const arrow = el('div', 'arrow', undefined, hudRoot);
  const arrowIcon = el('i', '', '▲', arrow);
  el('span', 'hint', strings.hud_arrow, arrow);
  for (const e of [chip, objective, fetchBox, reaction, arrow]) e.style.display = 'none';

  const setText = (e: HTMLElement, text: string | null): void => {
    e.style.display = text === null ? 'none' : '';
    if (text !== null && e.textContent !== text) e.textContent = text;
  };

  const hud: Hud = {
    setChip: (t) => setText(chip, t),
    setObjective: (t) => setText(objective, t),
    setFetch: (t) => setText(fetchBox, t),
    setReaction(r) {
      reaction.style.display = r ? '' : 'none';
      if (!r) { reaction.replaceChildren(); return; }
      if (reaction.dataset.key === r.sceneId) return;
      reaction.dataset.key = r.sceneId;
      reaction.replaceChildren();
      el('div', 'who', strings.hud_reaction_owner, reaction);
      el('div', 'line', r.line, reaction);
      if (r.bossTitle) el('div', 'card-title', r.bossTitle, reaction);
      if (r.bossText) el('div', 'card-text', r.bossText, reaction);
    },
    setArrow(a) {
      arrow.style.display = a === null ? 'none' : '';
      if (a !== null) arrowIcon.style.transform = `rotate(${a}rad)`;
    },
  };

  const clearScreen = (): void => { screen.replaceChildren(); keyFn = () => {}; };

  return {
    hud,
    hide: clearScreen,
    key: (code) => keyFn(code),
    showTitle(ready, onStart, onCollection) {
      clearScreen();
      const full = el('div', 'full', undefined, screen);
      full.style.justifyContent = 'flex-end';
      full.style.paddingBottom = '36px';
      const panel = el('div', 'panel', undefined, full);
      panel.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:14px';
      el('h1', '', strings.title_name, panel);
      el('h2', '', strings.title_tagline, panel);
      const btn = el('button', 'btn', strings.title_loading, panel);
      btn.disabled = true;
      if (onCollection) el('button', 'btn', strings.collection_button, panel).onclick = onCollection;
      el('p', '', strings.title_controls, panel);
      el('span', 'hint', strings.title_look_hint, panel);
      let loaded = false;
      void ready.then(() => { loaded = true; btn.disabled = false; btn.textContent = strings.title_start; });
      const go = (): void => { if (loaded) onStart(); };
      btn.onclick = go;
      keyFn = (code) => { if (code === 'Enter' || code === 'Space') go(); };
    },
    showBossSelect(bosses, onPick, onHover) {
      clearScreen();
      const full = el('div', 'full', undefined, screen);
      full.style.justifyContent = 'flex-end';
      full.style.paddingBottom = '28px';
      el('h2', 'panel', strings.boss_heading, full).style.padding = '6px 28px';
      const row = el('div', 'bosses', undefined, full);
      bosses.forEach((b, i) => {
        const card = el('button', 'panel boss', undefined, row);
        card.setAttribute('aria-label', fill(strings.boss_pick, { name: b.name }));
        el('b', '', `${i + 1}. ${b.name}`, card);
        el('span', '', b.breed, card);
        el('span', '', b.personality, card);
        const tags = el('div', '', undefined, card);
        b.tags.forEach((t) => el('span', 'tag', t, tags));
        el('span', '', b.perk, card).style.fontWeight = '600';
        card.style.borderColor = b.color;
        card.onclick = () => onPick(b.id);
        card.onmouseenter = () => onHover(b.id);
      });
      el('span', 'hint', strings.boss_hint, full);
      keyFn = (code) => {
        const m = /^Digit([1-9])$/.exec(code);
        const b = m ? bosses[Number(m[1]) - 1] : undefined;
        if (b) onPick(b.id);
      };
    },
    showEnding(view, bossName, onReplay, onChangeBoss, onCollection) {
      clearScreen();
      const full = el('div', 'full', undefined, screen);
      full.style.background = 'rgba(46,33,24,.55)';
      const panel = el('div', 'panel ending', undefined, full);
      el('p', '', fill(strings.ending_boss, { name: bossName }), panel);
      el('h2', '', strings.ending_heading, panel);
      el('div', 'tier', fill(strings.ending_tier, { tier: strings.ending_tier_names[view.tier] ?? String(view.tier + 1) }), panel).style.fontSize = '64px';
      if (view.secret) el('div', 'secret', strings.ending_secret, panel);
      el('h2', '', view.title, panel).style.color = C.accent;
      el('p', '', view.text, panel);
      el('p', '', fill(strings.ending_score, { score: view.dayScore }), panel);
      el('p', '', fill(strings.ending_affinity, { label: view.affinityLabel, affinity: view.affinity }), panel);
      const row = el('div', 'row', undefined, panel);
      const replay = el('button', 'btn', strings.ending_replay, row);
      const change = el('button', 'btn', strings.ending_change_boss, row);
      if (onCollection) el('button', 'btn', strings.collection_button, row).onclick = onCollection;
      replay.onclick = onReplay;
      change.onclick = onChangeBoss;
      keyFn = (code) => { if (code === 'Enter' || code === 'Space') onReplay(); };
    },
    showCollection(view, bossName, onBack) {
      clearScreen();
      const full = el('div', 'full', undefined, screen);
      full.style.background = 'rgba(46,33,24,.55)';
      const panel = el('div', 'panel', undefined, full);
      panel.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:12px';
      el('h2', '', strings.collection_heading, panel);
      el('p', '', fill(strings.collection_counter, { n: view.unlockedCount, total: view.total }), panel).style.fontWeight = '800';
      const grid = el('div', 'grid', undefined, panel);
      const slot = (c: { unlocked: boolean; title: string | null; isNew: boolean }, parent: HTMLElement): void => {
        const d = el('div', c.unlocked ? 'slot open' : 'slot locked', c.unlocked ? (c.title ?? '') : strings.collection_locked, parent);
        if (!c.unlocked) d.setAttribute('aria-label', strings.collection_locked);
        if (c.isNew) el('span', 'new', strings.collection_new, d);
      };
      for (const r of view.rows) {
        const row = el('div', 'brow', undefined, grid);
        el('div', 'rowlabel', bossName(r.bossId), row);
        r.cells.forEach((c) => slot(c, row));
      }
      const srow = el('div', 'brow', undefined, grid);
      el('div', 'rowlabel', strings.collection_secret_row, srow);
      slot(view.secret, srow);
      el('button', 'btn', strings.collection_back, panel).onclick = onBack;
      keyFn = (code) => { if (code === 'Enter' || code === 'Space' || code === 'Escape') onBack(); };
    },
  };
}
