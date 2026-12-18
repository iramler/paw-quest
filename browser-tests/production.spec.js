import { test, expect, title, titleControls, button } from './helpers.js';

test('public root loads the official game and read-only title navigation', async ({ page, diagnostics }) => {
  await title(page, diagnostics, './');
  expect(page.url()).toBe('https://iramler.github.io/paw-quest/');
  await expect(button(page, 'Playtest tools')).toHaveCount(0);
  await expect(button(page, 'Continue')).toHaveCount(0);
  const keys = () => page.evaluate(() => Object.keys(localStorage).filter(key => key.includes('.save.')).sort());
  const before = await keys();
  expect(before).toEqual([]);
  await titleControls(page);
  expect(await keys()).toEqual(before);
  // Deliberately never start, save, load, import, change settings or use a
  // persistent browser profile against production.
});
