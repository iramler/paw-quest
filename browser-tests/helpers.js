import { test as base, expect } from '@playwright/test';

// Playwright creates a fresh non-persistent context for every test. Do not
// attach a user profile or import real player saves.
export const test = base.extend({
  diagnostics: [async ({ page }, use, info) => {
    const log = [], failures = [], loaded = [];
    page.on('console', message => {
      const line = { kind: 'console', level: message.type(), text: message.text(), location: message.location() };
      log.push(line);
      // Chromium can report expected media autoplay rejection as a warning.
      // A console error is otherwise treated as a real regression.
      if (message.type() === 'error' && !message.location().url.endsWith('/favicon.ico')) failures.push(line);
    });
    page.on('pageerror', error => {
      const line = { kind: 'pageerror', text: error.stack ?? error.message };
      log.push(line); failures.push(line);
    });
    page.on('requestfailed', request => {
      const error = request.failure()?.errorText ?? 'unknown';
      const line = { kind: 'requestfailed', url: request.url(), resource: request.resourceType(), error };
      log.push(line);
      // Navigation and intentional music cancellation are not failed assets.
      if (!/ERR_ABORTED|NS_BINDING_ABORTED|cancelled|canceled/i.test(error)) failures.push(line);
    });
    page.on('response', response => {
      const line = { kind: 'response', status: response.status(), url: response.url(), resource: response.request().resourceType() };
      if (response.ok() || response.status() === 304) loaded.push(line);
      if (response.status() >= 400) {
        log.push(line);
        if (!new URL(response.url()).pathname.endsWith('/favicon.ico')) failures.push(line);
      }
    });
    await use({ loaded, log });
    await info.attach('browser-diagnostics', { body: JSON.stringify({ log, failures, loaded }, null, 2), contentType: 'application/json' });
    expect(failures, 'Unexpected browser errors (see browser-diagnostics attachment)').toEqual([]);
  }, { auto: true }],
});

export { expect };
export const button = (page, name) => page.locator('#panel').getByRole('button', { name, exact: true });
export const saveKey = slot => 'paw-quest.chapter1.save.' + slot;
export const saved = (page, slot) => page.evaluate(key => JSON.parse(localStorage.getItem(key)), saveKey(slot));

export async function title(page, diagnostics, path = '/chapter1/') {
  const response = await page.goto(path, { waitUntil: 'domcontentloaded' });
  expect(response?.ok(), 'HTTP document loaded').toBe(true);
  await expect(page.locator('#panel').getByRole('heading', { name: 'Paw Quest', exact: true })).toBeVisible({ timeout: 45_000 });
  await expect(button(page, 'New Game')).toBeEnabled();
  await expect(button(page, 'Load')).toBeVisible();
  await expect(button(page, 'Accessibility')).toBeVisible();
  // All six required JSON fetches are part of the initialization barrier.
  for (const name of ['characters', 'balance', 'skills', 'enemies', 'encounters', 'combos']) {
    expect(diagnostics.loaded.some(r => new URL(r.url).pathname.endsWith('/data/' + name + '.json')), 'Loaded ' + name).toBe(true);
  }
  expect(diagnostics.loaded.some(r => r.resource === 'image' && /\/assets\//.test(r.url)), 'Game artwork loaded').toBe(true);
}

export async function titleControls(page, tap = false) {
  const activate = locator => tap ? locator.tap() : locator.click();
  await activate(button(page, 'Load'));
  await expect(page.locator('[data-save-slot="1"]')).toBeVisible();
  await expect(page.locator('[data-save-slot="1"]')).toBeDisabled();
  await activate(page.locator('#panel [data-menu-back]'));
  await activate(button(page, 'Accessibility'));
  await expect(page.locator('#panel').getByRole('heading', { name: 'Accessibility', exact: true })).toBeVisible();
  await activate(page.locator('#panel [data-menu-back]'));
  await expect(button(page, 'New Game')).toBeVisible();
}

export async function drainDialogue(page, tap = false) {
  const lines = [];
  const dialogue = page.locator('#dialogue');
  for (let i = 0; i < 30; i++) {
    if (await page.locator('#menu').evaluate(el => !el.hidden)) return lines;
    await expect(dialogue).toBeVisible();
    const line = await page.locator('#line').innerText();
    lines.push(line);
    const next = page.locator('#next');
    await expect(next).toBeEnabled();
    if (tap) await next.tap(); else await next.click();
    // Wait for a new dialogue page or the field, not a guessed cinematic delay.
    await expect.poll(async () => (await page.locator('#menu').evaluate(el => !el.hidden)) ||
      (await dialogue.isVisible() && await page.locator('#line').innerText() !== line)).toBe(true);
  }
  throw new Error('Dialogue did not finish within 30 pages');
}

export async function canvasDrawn(page) {
  await expect(page.locator('#world')).toBeVisible();
  await expect.poll(() => page.locator('#world').evaluate(canvas => {
    const ctx = canvas.getContext('2d');
    if (!ctx || canvas.width < 100 || canvas.height < 100) return 0;
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    const colors = new Set();
    for (let i = 0; i < pixels.length; i += 4 * 97) {
      if (pixels[i + 3]) colors.add(pixels[i] + ',' + pixels[i + 1] + ',' + pixels[i + 2]);
      if (colors.size > 20) break;
    }
    return colors.size;
  }), { message: 'Canvas contains painted pixels, not a blank surface' }).toBeGreaterThan(20);
}

// A single key press queues a tile. The documented walk cadence is 215ms;
// pace inputs so the game can consume each queue entry. Assertions below
// use saved coordinates/map changes, never this pause as proof of movement.
export async function step(page, key) {
  await page.keyboard.press(key);
  // Start the cooldown after the first rendered frame, not the key event:
  // a heavily loaded WebKit runner can delay consuming the queued input.
  await page.evaluate(() => new Promise(resolve => {
    requestAnimationFrame(first => {
      const settle = now => now - first >= 260 ? resolve() : requestAnimationFrame(settle);
      requestAnimationFrame(settle);
    });
  }));
}

export async function saveSlot(page, slot = 1) {
  await page.locator('#menu').click();
  await button(page, 'Save').click();
  await page.locator('[data-save-slot="' + slot + '"]').click();
  await button(page, 'Save').click();
  await expect(page.locator('#notice')).toContainText('Saved to slot ' + slot);
  return saved(page, slot);
}

// Generate an isolated test fixture using existing playtest helpers; this
// follows the repository's staged Pages smoke checker. No production code
// is modified, and the normal UI still processes the resulting save.
export async function seedEntrance(page) {
  await page.evaluate(async key => {
    const entry = document.querySelector('script[type="module"][src$="/willowbrook.js"]').src;
    const source = path => new URL('../' + path, entry).href;
    const { dataForEdition } = await import(source('data/game-editions.js'));
    const { woodlandEdition } = await import(source('data/woodland-phase1.js'));
    const { serializeSave } = await import(source('engine/willowbrook.js'));
    const { woodlandPlaytestFixture, placeWoodlandPlaytest } = await import(source('ui/woodland-playtest.js'));
    const keys = ['characters','balance','skills','enemies','encounters','combos'];
    const data = Object.fromEntries(await Promise.all(keys.map(async name =>
      [name, (await (await fetch(source('data/' + name + '.json'))).json()).records])));
    let game = woodlandPlaytestFixture(dataForEdition(data, woodlandEdition), 'entrance');
    game = placeWoodlandPlaytest(game, 'woodland_entrance', [46,13,'right']);
    game.encounter = { ...game.encounter, seed: 42, threshold: 900 };
    localStorage.setItem(key, serializeSave(game));
  }, saveKey('auto'));
}
