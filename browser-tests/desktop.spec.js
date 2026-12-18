import { readFile } from 'node:fs/promises';
import { test, expect, button, title, titleControls, drainDialogue, canvasDrawn, step, saveSlot, saved, saveKey } from './helpers.js';

test('new game, dialogue, real keyboard movement into Willowbrook, save and reload', async ({ page, diagnostics }) => {
  test.setTimeout(150_000);
  await title(page, diagnostics);
  await titleControls(page);
  await button(page, 'New Game').click();
  await expect(page.locator('#location')).toHaveText('Lyra’s home');
  expect((await drainDialogue(page)).length).toBeGreaterThan(1);
  await canvasDrawn(page);
  await expect.poll(async () => (await saved(page, 'auto'))?.game?.opening?.wakeSeen).toBe(true);

  // From the starting bed (3,3), approach Dad at (4,4).
  await step(page, 'ArrowDown');
  await step(page, 'ArrowRight');
  await expect(page.locator('#prompt')).toBeVisible();
  await expect(page.locator('#prompt')).toContainText('Dad');
  await page.keyboard.press('z');
  await expect(page.locator('#dialogue')).toBeVisible();
  const conversation = await drainDialogue(page);
  expect(conversation.join(' ')).toMatch(/Dad|dinner/i);
  expect(conversation.length).toBeGreaterThan(1);

  // Travel through the home door at (7,8).
  await step(page, 'ArrowUp');
  for (let i = 0; i < 4; i++) await step(page, 'ArrowRight');
  for (let i = 0; i < 5; i++) await step(page, 'ArrowDown');
  await expect(page.locator('#location')).toHaveText('Willowbrook Village');
  await expect(page.locator('#chapter-title')).toBeVisible();
  await page.locator('#skip-chapter').click();
  await expect(page.locator('#menu')).toBeVisible();
  await canvasDrawn(page);

  await page.keyboard.press('Tab');
  await expect(page.locator('#panel').getByRole('heading', { name: 'Menu', exact: true })).toBeVisible();
  await button(page, 'Party').click();
  await expect(page.locator('#panel')).toContainText('Lyra');
  await page.keyboard.press('Escape');
  await expect(button(page, 'Save')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#panel')).toBeHidden();

  const record = await saveSlot(page);
  expect(record.game).toMatchObject({ mapId: 'village', x: 20, y: 8 });
  // Real reload in the same disposable context, not a copied browser profile.
  await page.reload();
  await expect(button(page, 'Continue')).toBeVisible({ timeout: 45_000 });
  expect(await saved(page, 1)).toEqual(record);
  await button(page, 'Load').click();
  await page.locator('[data-save-slot="1"]').click();
  await button(page, 'Load').click();
  await expect(page.locator('#location')).toHaveText('Willowbrook Village');
  await expect(page.locator('#menu')).toBeVisible();
});

test('seeded encounter, audio, IndexedDB suspension/resume and Attack', async ({ page, diagnostics }) => {
  // Test-only observation of successful media starts. No autoplay policy override.
  await page.addInitScript(() => {
    window.__pawAudio = { starts: 0 };
    const original = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function (...args) {
      const result = original.apply(this, args);
      result?.then(() => window.__pawAudio.starts++, () => {});
      return result;
    };
    const source = window.AudioBufferSourceNode?.prototype;
    if (source) {
      const start = source.start;
      source.start = function (...args) {
        const result = start.apply(this, args);
        if (this.context.state === 'running') window.__pawAudio.starts++;
        return result;
      };
    }
  });
  await title(page, diagnostics);
  const fixture = JSON.parse(await readFile(new URL('../tests/fixtures/before-pr114-northern-crossroads.json', import.meta.url), 'utf8'));
  fixture.game = { ...fixture.game, x: 14, y: 9, facing: 'right' };
  fixture.game.encounter = { ...fixture.game.encounter, steps: 0, threshold: 1, seed: 42000 };
  await page.evaluate(({ key, fixture }) => {
    localStorage.setItem(key, JSON.stringify(fixture));
    localStorage.setItem('paw-quest.settings', JSON.stringify({ encounterIntroduction: 'classic', enemyAnnouncements: 'quick' }));
  }, { key: saveKey('auto'), fixture });
  await page.reload();
  await button(page, 'Continue').click({ timeout: 45_000 });
  await page.keyboard.press('ArrowRight');
  const battle = page.locator('.production-battle');
  const attack = battle.getByRole('button', { name: 'Attack', exact: true });
  await expect(attack).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => diagnostics.loaded.some(r => r.url.endsWith('/battle_forest_arranged.mp3'))).toBe(true);
  await expect.poll(() => page.evaluate(() => window.__pawAudio.starts)).toBeGreaterThan(0);
  await attack.click();
  const enemy = battle.locator('#fighters [data-target="enemy_0"]').first();
  await expect(enemy).toBeVisible();
  await expect(battle).toHaveAttribute('data-phase', 'target');
  // Exercise the game's real IndexedDB suspension rather than writing a fake
  // battle record. The selected attack target must survive a page reload.
  await battle.locator('#battle-settings').click();
  await battle.getByRole('button', { name: 'Suspend & Quit', exact: true }).click();
  await battle.getByRole('dialog', { name: 'Suspend & Quit?' }).getByRole('button', { name: 'Suspend & Quit', exact: true }).click();
  await expect(button(page, 'Resume Adventure')).toBeVisible();
  await page.reload();
  await button(page, 'Resume Adventure').click({ timeout: 45_000 });
  await expect(battle).toHaveAttribute('data-phase', 'target');
  await expect(enemy).toBeFocused();
  await enemy.click();
  await expect(battle).not.toHaveAttribute('data-phase', 'target');
  // An accepted target advances the battle state, not merely its visual display.
  await expect(battle.locator('#narration')).not.toContainText('Select target');
});

test('storage-denied session initializes and starts without corrupting saves', async ({ page, diagnostics }) => {
  // Simulates unavailable storage APIs, not every private-browsing mode.
  await page.addInitScript(() => {
    for (const name of ['localStorage', 'indexedDB']) {
      Object.defineProperty(window, name, { configurable: true, get() {
        throw new DOMException('Storage denied by browser test', 'SecurityError');
      } });
    }
  });
  await title(page, diagnostics);
  await button(page, 'New Game').click();
  await expect(page.locator('#location')).toHaveText('Lyra’s home');
  expect((await drainDialogue(page)).length).toBeGreaterThan(1);
  await canvasDrawn(page);
  await page.locator('#menu').click();
  await button(page, 'Save').click();
  await page.locator('[data-save-slot="1"]').click();
  await button(page, 'Save').click();
  await expect(page.locator('#notice')).toContainText('Couldn’t save in this browser');
});
