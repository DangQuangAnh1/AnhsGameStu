// Playwright: the situation card in ?view=ui (single-file build). Keys 1-4 and the mouse choose.
// Requires `?view=ui` wired in src/main.ts. Writes the retained evidence screenshots.
import { expect, test, type Page } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

type Hook = { lastChoice: number | null; choiceCount: number; redraws: () => number; buttonClientPos: (i: number) => { x: number; y: number } };
const url = (q: string): string => `${pathToFileURL(resolve('dist-single/index.html')).href}?${q}`;
const EVIDENCE = 'production/qa/evidence/ui-screens-hud';

async function open(page: Page, q: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(url(`view=ui&${q}`));
  await expect.poll(() => page.evaluate(() => Boolean((window as unknown as { __ui?: Hook }).__ui))).toBe(true);
  return errors;
}

test('key 3 chooses choiceIndex 2 without WebXR', async ({ page }) => {
  const errors = await open(page, 'reduce=1');
  await page.keyboard.press('3');
  expect(await page.evaluate(() => (window as unknown as { __ui: Hook }).__ui.lastChoice)).toBe(2);
  await page.keyboard.press('1'); // a second choice is ignored
  expect(await page.evaluate(() => (window as unknown as { __ui: Hook }).__ui.lastChoice)).toBe(2);
  expect(errors).toEqual([]);
});

test('a mouse click on button 2 chooses choiceIndex 1 and the card redraws only when dirty', async ({ page }) => {
  await open(page, 'reduce=1');
  const pos = await page.evaluate(() => (window as unknown as { __ui: Hook }).__ui.buttonClientPos(1));
  await page.mouse.move(pos.x, pos.y);
  const before = await page.evaluate(() => (window as unknown as { __ui: Hook }).__ui.redraws());
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => (window as unknown as { __ui: Hook }).__ui.redraws())).toBe(before);
  mkdirSync(EVIDENCE, { recursive: true });
  await page.screenshot({ path: `${EVIDENCE}/card-hover.png` });
  await page.mouse.down();
  await page.screenshot({ path: `${EVIDENCE}/card-pressed.png` });
  await page.mouse.up();
  expect(await page.evaluate(() => (window as unknown as { __ui: Hook }).__ui.lastChoice)).toBe(1);
  await page.screenshot({ path: `${EVIDENCE}/card-selected.png` });
});

test('150% text keeps the card readable', async ({ page }) => {
  await open(page, 'reduce=1&scale=1.5');
  mkdirSync(EVIDENCE, { recursive: true });
  await page.screenshot({ path: `${EVIDENCE}/card-150.png` });
});
