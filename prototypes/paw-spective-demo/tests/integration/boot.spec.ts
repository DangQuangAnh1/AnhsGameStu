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

test('boots walking, with no errors @boot', async ({ page }) => {
  const errors = await open(page, 'manual=1');
  expect(await page.evaluate(() => window.game!.scene)).toBe('roam');
  const size = await page.locator('#game').boundingBox();
  expect(size && size.width > 0 && size.height > 0).toBe(true);
  expect(errors).toEqual([]);
});

test('a scripted run walks to the owner, picks the third choice, reaches its ending, and repeats exactly', async ({ page }) => {
  // ?manual=1 stops the loop, so only step() moves the game: one mechanism, no fake clock.
  async function run(): Promise<{ asked: string; scene: string; state: unknown }> {
    await open(page, 'manual=1&seed=7');
    return page.evaluate((react: number) => {
      const g = window.game!;
      g.hold('KeyW', true);
      for (let i = 0; i < 300 && g.scene === 'roam'; i++) g.step(1, false);
      g.hold('KeyW', false);
      const asked = g.scene;
      g.press('ArrowRight'); g.step();
      g.press('ArrowRight'); g.step();
      g.press('Enter'); g.step();
      g.step(Math.ceil(react * 60) + 1);
      return { asked, scene: g.scene, state: g.state };
    }, config.reactSeconds.value);
  }
  const first = await run();
  expect(first.asked).toBe('ask');
  expect(first.scene).toBe('end');
  expect((first.state as { pick: number }).pick).toBe(2);
  expect(await run()).toEqual(first);
});
