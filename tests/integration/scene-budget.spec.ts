// Playwright: every scene of the day, built in the real game, stays inside the Quest budget
// (story world-asset-loading/005, ADR-0008: <= scene_tri_budget triangles, <= scene_draw_budget draw calls).
// Counts come from the game's snapshot (src/engine/world/scene-budget.ts countObjectBudget on the built scene).
import { expect, test } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const config = JSON.parse(readFileSync('data/config.json', 'utf8'));
const scenes = ['kitchen', 'pettown', 'yard', 'livingroom'];

for (const id of scenes) {
  test(`${id} stays inside the triangle and draw-call budget`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(`${pathToFileURL(resolve('dist-single/index.html')).href}?boss=chanh-vang&scene=${id}`);
    await expect.poll(() => page.evaluate(() => (window.game?.state as { sceneId?: string } | undefined)?.sceneId), { timeout: 30000 }).toBe(id);
    const budget = await page.evaluate(() => (window.game!.state as { budget: { triangles: number; drawCalls: number } }).budget);
    console.log(`budget ${id}: ${budget.triangles} tris, ${budget.drawCalls} draw calls`);
    expect(budget.triangles).toBeLessThanOrEqual(config.scene_tri_budget.value);
    expect(budget.drawCalls).toBeLessThanOrEqual(config.scene_draw_budget.value);
    expect(errors).toEqual([]);
  });
}
