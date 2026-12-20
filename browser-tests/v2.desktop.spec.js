import {test,expect,button,title,drainDialogue,canvasDrawn,saveSlot} from './helpers.js';

test('V2 starts Chapter 1, writes independent saves and reloads',async({page,diagnostics})=>{
  await title(page,diagnostics,'/v2/');
  await page.evaluate(()=>localStorage.setItem('paw-quest.chapter1.save.1','"Christmas"'));
  await button(page,'New Game').click();
  await drainDialogue(page);
  await canvasDrawn(page);
  await saveSlot(page);
  const keys=await page.evaluate(()=>({...localStorage}));
  expect(keys['paw-quest.chapter1.save.1']).toBe('"Christmas"');
  expect(JSON.parse(keys['paw-quest.v2.save.1']).game.opening.wakeSeen).toBeTruthy();
  expect(keys['paw-quest.v2.save.auto']).toBeTruthy();
  expect(Object.keys(keys).filter(key=>!key.startsWith('paw-quest.v2.'))).toEqual(['paw-quest.chapter1.save.1']);
  await page.reload();
  await button(page,'Load').click();
  await page.locator('[data-save-slot="1"]').click();
  await button(page,'Load').click();
  await expect(page.locator('#location')).toHaveText('Lyra’s home');
});
