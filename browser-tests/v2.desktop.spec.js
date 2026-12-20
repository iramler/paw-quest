import {point} from './v2-input.js';
import {test,expect,button,title,drainDialogue,canvasDrawn,saveSlot} from './helpers.js';
test.setTimeout(150_000);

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
  // Like title(), await the document and then the actual game controls.
  // WebKit may keep the load event pending on unrelated media resources.
  const reloaded=await page.reload({waitUntil:'domcontentloaded'});
  expect(reloaded?.ok()).toBe(true);
  await expect(button(page,'New Game')).toBeEnabled({timeout:45_000});
  await button(page,'Load').click();
  await page.locator('[data-save-slot="1"]').click();
  await button(page,'Load').click();
  await expect(page.locator('#location')).toHaveText('Lyra’s home');
});



test('V2 click, replacement, double-click, keyboard and controller cancellation',async({page,diagnostics})=>{
  await page.addInitScript(()=>{
    const pad={index:0,connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
    window.testPad=pad;
    Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
  });
  await title(page,diagnostics,'/v2/');
  await button(page,'New Game').click();
  await drainDialogue(page);
  const world=page.locator('#world');
  const click=async(x,y)=>page.mouse.click(...await point(page,x,y));
  await click(12,4);
  await expect(world).toHaveAttribute('data-navigation','walk');
  await click(4,4);
  await expect(page.locator('#dialogue')).toBeVisible();
  await drainDialogue(page);
  await page.mouse.dblclick(...await point(page,12,4));
  await expect(world).toHaveAttribute('data-navigation','run');
  await page.keyboard.press('ArrowDown');
  await expect(world).not.toHaveAttribute('data-navigation',/.+/);
  await page.waitForTimeout(350);
  await click(12,4);
  await expect(world).toHaveAttribute('data-navigation','walk');
  await page.evaluate(()=>{window.testPad.buttons[14].pressed=true;});
  await expect(world).not.toHaveAttribute('data-navigation',/.+/);
  await page.evaluate(()=>{window.testPad.buttons[14].pressed=false;});
  await page.waitForTimeout(350);
  const pos=await point(page,7,4);
  await page.mouse.move(...pos);
  await page.mouse.down();
  await page.mouse.move(pos[0]+40,pos[1]);
  await page.mouse.up();
  await expect(world).not.toHaveAttribute('data-navigation',/.+/);
});

test('V2 cancels navigation for a menu and preserves scripted spring discovery on resize',async({page,diagnostics})=>{
  await title(page,diagnostics,'/v2/');
  await page.evaluate(async()=>{
    const {dataForEdition}=await import('/src/data/game-editions.js');
    const {woodlandEdition}=await import('/src/data/woodland-phase1.js');
    const {serializeSave}=await import('/src/engine/willowbrook.js');
    const {woodlandPlaytestFixture}=await import('/src/ui/woodland-playtest.js');
    const keys=['characters','balance','skills','enemies','encounters','combos'];
    const data=Object.fromEntries(await Promise.all(keys.map(async key=>
      [key,(await (await fetch('/src/data/'+key+'.json')).json()).records])));
    const state=woodlandPlaytestFixture(dataForEdition(data,woodlandEdition),'cave-spring');
    localStorage.setItem('paw-quest.v2.save.auto',serializeSave(state));
  });
  await page.reload();
  await button(page,'Continue').click();
  await page.waitForFunction(()=>document.querySelector('#world').fieldMap==='gaunts_cave');
  const world=page.locator('#world');
  await page.mouse.click(...await point(page,16,19));
  await page.keyboard.press('Tab');
  await expect(button(page,'Party')).toBeVisible();
  await expect(world).not.toHaveAttribute('data-navigation',/.+/);
  await page.keyboard.press('Escape');
  await page.mouse.click(...await point(page,5,16));
  await expect(page.locator('#dialogue')).toBeVisible();
  const line=await page.locator('#line').innerText();
  await page.setViewportSize({width:412,height:850});
  await expect(page.locator('#line')).toHaveText(line);
  await expect(world).not.toHaveAttribute('data-navigation',/.+/);
});
