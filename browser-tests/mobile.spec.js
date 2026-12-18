import { test, expect, button, title, titleControls, canvasDrawn, seedEntrance, saved } from './helpers.js';

test('landscape touch: title, canvas, movement, menu and no horizontal overflow', async ({ page, diagnostics }) => {
  test.setTimeout(150_000);
  await title(page, diagnostics);
  await titleControls(page, true);
  await button(page, 'New Game').tap();
  await expect(page.locator('#dialogue')).toBeVisible();
  await canvasDrawn(page);
  // Seed a deterministic map boundary so a single real tap has a semantic
  // movement assertion; do not simulate movement by mutating live game state.
  await page.reload();
  await expect(button(page, 'New Game')).toBeVisible({ timeout: 45_000 });
  await seedEntrance(page);
  await page.reload();
  await button(page, 'Continue').tap({ timeout: 45_000 });
  await expect(page.locator('#location')).toHaveText('Woodland Entrance');

  for (const control of ['.touch-left', '.touch-right', '#screen', '[data-dir="right"]', '#confirm', '#cancel', '.touch-right [data-action="menu"]']) {
    await expect(page.locator(control)).toBeVisible();
    const fits = await page.locator(control).evaluate(el => {
      const r = el.getBoundingClientRect();
      return r.left >= -1 && r.right <= innerWidth + 1 && r.top >= -1 && r.bottom <= innerHeight + 1;
    });
    expect(fits, control + ' fits viewport').toBe(true);
  }
  expect(await page.evaluate(() => {
    const [left, world, right] = ['.touch-left','#screen','.touch-right'].map(s => document.querySelector(s).getBoundingClientRect());
    return left.right <= world.left + 1 && world.right <= right.left + 1 &&
      document.documentElement.scrollWidth <= innerWidth + 1;
  })).toBe(true);
  await page.locator('[data-dir="right"]').tap();
  await expect(page.locator('#location')).toHaveText('Ranger Encampment');
  expect((await saved(page, 'auto')).game.mapId).toBe('ranger_encampment');
  await page.locator('.touch-right [data-action="menu"]').tap();
  await expect(button(page, 'Party')).toBeVisible();
  await page.locator('#cancel').tap();
  await expect(page.locator('#panel')).toBeHidden();
});
