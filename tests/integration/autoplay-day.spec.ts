// Playwright: the autoplay bot plays a whole day for each Boss and reaches the ending screen
// (?autoplay=1&skipFetch=1, debug queries in src/engine/game/game-app.ts).
// Hồi quy: phản ứng của chủ ở sân (cảnh nhặt bóng, không có thẻ) để lại giờ ẩn thẻ cũ, nên thẻ
// phòng khách đóng ngay khi mở và ngày kẹt ở Situation; ở pettown thì kính phủ kín màn.
import { expect, test } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const build = (query: string): string => `${pathToFileURL(resolve('dist-single/index.html')).href}?${query}`;
/** Fixed steps the bot may use for one whole day (60 per game second). */
const MAX_STEPS = 60 * 180;
const CHUNK = 60;

for (const [boss, picks] of [['chanh-vang', '0,0,0,0'], ['thay-do', '1,1,1,1'], ['banh-bao', '3,2,3,3']] as const) {
  test(`autoplay plays a whole ${boss} day to the ending without NaN`, async ({ page }) => {
    test.setTimeout(120000);
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(build(`boss=${boss}&manual=1&render=cheap&autoplay=1&skipFetch=1&picks=${picks}`));
    await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
    let phase = '';
    for (let i = 0; i < MAX_STEPS && phase !== 'ending'; i += CHUNK) {
      const s = await page.evaluate((n) => { window.game!.step(n, false); return window.game!.state as { phase: string; dog: { x: number; z: number; yaw: number } | null }; }, CHUNK);
      phase = s.phase;
      if (s.dog) expect([s.dog.x, s.dog.z, s.dog.yaw].every(Number.isFinite)).toBe(true);
    }
    expect(phase).toBe('ending');
    const ending = await page.evaluate(() => (window.game!.state as { ending: { endingId: string } | null }).ending);
    expect(ending?.endingId).toBeTruthy();
    expect(errors).toEqual([]);
  });
}
