// Ending collection state. Implements design/gdd/ending-collection.md (Core Rule 9, ShowingCollection)
// - story ending-collection/story-003. Pure logic, session-only (persistence belongs to Save/Settings, ADR-0007).

import { lookupEnding, type EndingsData } from './endings';
import { SECRET_ENDING_ID } from './tier';

/** One slot of the grid. `title` is null while locked so a locked slot never leaks its text. */
export interface CollectionCell {
  id: string;
  bossId: string | null;
  tier: number;
  unlocked: boolean;
  title: string | null;
  isNew: boolean;
}

/** What the collection screen draws. */
export interface CollectionView {
  /** One row per Boss, tiers 0..n-1, best first. */
  rows: { bossId: string; cells: CollectionCell[] }[];
  secret: CollectionCell;
  unlockedCount: number;
  total: number;
}

/** Tracks which endings were seen and which still carry the "new" badge. */
export interface Collection {
  /** Marks an ending unlocked. Returns true when it was not unlocked before. */
  unlock(id: string): boolean;
  /** Builds the grid. */
  view(): CollectionView;
  /** The player has seen the grid: every "new" badge is shown only once. */
  markSeen(): void;
}

/** Creates a collection for the Bosses present in `data` (order given by `bossIds`) and `tierCount` tiers each. */
export function createCollection(data: EndingsData, bossIds: readonly string[], tierCount: number): Collection {
  const unlocked = new Set<string>();
  const fresh = new Set<string>();
  const cell = (id: string, bossId: string | null, tier: number): CollectionCell => {
    const open = unlocked.has(id);
    return { id, bossId, tier, unlocked: open, title: open ? lookupEnding(data, id).ending.title : null, isNew: fresh.has(id) };
  };
  return {
    unlock(id) {
      if (unlocked.has(id)) return false;
      unlocked.add(id);
      fresh.add(id);
      return true;
    },
    view() {
      const rows = bossIds.map((bossId) => ({
        bossId,
        cells: Array.from({ length: tierCount }, (_, t) => cell(`${bossId}-${t}`, bossId, t)),
      }));
      return { rows, secret: cell(SECRET_ENDING_ID, null, -1), unlockedCount: unlocked.size, total: bossIds.length * tierCount + 1 };
    },
    markSeen() { fresh.clear(); },
  };
}
