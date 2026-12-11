// Playwright: the single-file build opened from disk, driven through the
// game-state hook (src/hook.ts). npm run smoke runs only the @boot test.
import { expect, test, type Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const config = JSON.parse(readFileSync('data/config.json', 'utf8'));
const build = (query: string): string => `${pathToFileURL(resolve('dist-single/index.html')).href}?${query}`;

/** Opens the build and collects every page error and console error. */
async function open(page: Page, query: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(build(query));
  // Until the game installs its hook, window.game is the canvas (an element's id is a window
  // property), so wait for the hook itself: a library may start after the page has loaded.
  await expect.poll(() => page.evaluate(() => typeof window.game?.step)).toBe('function');
  return errors;
}

test('boots to the title screen with no errors @boot', async ({ page }) => {
  const errors = await open(page, 'manual=1');
  expect(await page.evaluate(() => window.game!.scene)).toBe('title');
  const size = await page.locator('#game').boundingBox();
  expect(size && size.width > 0 && size.height > 0).toBe(true);
  expect(errors).toEqual([]);
});

test('title -> Boss select -> kitchen with a card, driven by keys', async ({ page }) => {
  const errors = await open(page, 'seed=7');
  await expect.poll(() => page.evaluate(() => window.game!.scene)).toBe('title');
  // Start waits for the models; Enter works once they are in.
  await expect.poll(async () => { await page.keyboard.press('Enter'); return page.evaluate(() => window.game!.scene); }).toBe('boss');
  await page.keyboard.press('Digit1');
  await expect.poll(() => page.evaluate(() => window.game!.scene)).toBe('play');
  const snap = () => page.evaluate(() => window.game!.state as { sceneId: string; cardOpen: boolean; dog: { x: number; z: number }; budget: { triangles: number; drawCalls: number } });
  expect((await snap()).sceneId).toBe('kitchen');
  const z0 = (await snap()).dog.z;
  await page.keyboard.down('KeyW');
  await expect.poll(async () => (await snap()).cardOpen, { timeout: 20000 }).toBe(true);
  await page.keyboard.up('KeyW');
  const s = await snap();
  expect(s.dog.z).toBeLessThan(z0);
  expect(s.budget.triangles).toBeLessThanOrEqual(config.scene_tri_budget.value);
  expect(s.budget.drawCalls).toBeLessThanOrEqual(config.scene_draw_budget.value);
  await page.keyboard.press('Digit2');
  await expect.poll(() => page.evaluate(() => (window.game!.state as { locked: boolean }).locked), { timeout: 20000 }).toBe(false);
  expect(errors).toEqual([]);
});
