// Keys 1-4 map to the same confirm as a click (ux situation-card; story 002). Pure TypeScript.

/**
 * Maps a KeyboardEvent.key to a 0-based choice index, or -1. Digit and numpad digits both
 * give key "1".."9", so "3" returns 2. Digits above `count` give -1.
 */
export function choiceFromKey(key: string, count: number): number {
  if (!/^[1-9]$/.test(key)) return -1;
  const i = Number(key) - 1;
  return i < count ? i : -1;
}
