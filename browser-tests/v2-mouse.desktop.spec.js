import {readFile} from 'node:fs/promises';
import {point} from './v2-input.js';
import {test,expect,button,title,drainDialogue,saveSlot} from './helpers.js';

test.setTimeout(150_000);
const world=page=>page.locator('#world');
const stopped=page=>expect(world(page)).not.toHaveAttribute('data-navigation',/.+/);
const click=async(page,x,y,options)=>page.mouse.click(...await point(page,x,y),options);
const saveGame=async(page,slot=1)=>{
  await saveSlot(page,slot);
  const record=await page.evaluate(slot=>JSON.parse(localStorage.getItem('paw-quest.v2.save.'+slot)),slot);
  await page.locator('#menu').click();
  await expect(page.locator('#panel')).toBeHidden();
  return record.game;
};
async function home(page,diagnostics,touch=false){
  await title(page,diagnostics,'/v2/');
  if(touch)await button(page,'New Game').tap();else await button(page,'New Game').click();
  await drainDialogue(page,touch);
  await page.waitForFunction(()=>document.querySelector('#world').fieldMap==='home');
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
}

test.describe('High-density mouse',()=>{
  test.use({deviceScaleFactor:2});
  test('Mouse navigates around furniture, rejects auxiliary and captured UI clicks, and targets after resize',async({page,diagnostics})=>{
    await home(page,diagnostics);
    expect(await page.evaluate(()=>devicePixelRatio)).toBe(2);
    const pos=await point(page,7,4);
    for(const button of ['right','middle']){
      await page.mouse.click(...pos,{button});
      await stopped(page);
    }
    await page.mouse.move(...pos);
    await page.mouse.down();
    await page.evaluate(([x,y])=>{
      const el=document.createElement('button');
      el.id='release-overlay';
      el.style.cssText='position:fixed;z-index:9999;left:'+ (x-8)+'px;top:'+ (y-8)+'px;width:16px;height:16px;padding:0';
      document.body.append(el);
    },pos);
    await page.mouse.up();
    await page.locator('#release-overlay').evaluate(el=>el.remove());
    await stopped(page);

    // The direct diagonal crosses Dad's tile and furniture. Only legal
    // steps around the obstacles should lead to the opposite corner.
    await click(page,12,7);
    await expect(world(page)).toHaveAttribute('data-navigation','walk');
    await stopped(page);
    const first=await saveGame(page);
    expect(first).toMatchObject({mapId:'home',x:12,y:7});
    expect(first.steps).toBeGreaterThanOrEqual(9);
    expect(first.steps).toBeLessThan(13);
    await page.setViewportSize({width:700,height:960});
    await page.evaluate(()=>{document.documentElement.style.zoom='1.15';});
    await expect.poll(()=>world(page).evaluate(c=>Math.abs(c.width/c.height-c.clientWidth/c.clientHeight))).toBeLessThan(.015);
    await click(page,9,7);
    await expect(world(page)).toHaveAttribute("data-navigation","walk");
    await stopped(page);
    const second=await saveGame(page,2);
    expect(second).toMatchObject({mapId:'home',x:9,y:7});
    expect(second.steps-first.steps).toBe(3);

    // A menu click suspends an active route. The menu's contents, including
    // Party, must not dispatch an additional destination.
    await click(page,9,3);
    await page.locator('#menu').click();
    await button(page,'Party').click();
    await expect(page.locator('#panel')).toContainText('Lyra');
    await stopped(page);
  });
});

test('Mouse-only dialogue, contextual interaction and Chapter 1 doorway',async({page,diagnostics})=>{
  await home(page,diagnostics);
  await page.mouse.move(...await point(page,4,4),{steps:3});
  await expect(world(page)).toHaveCSS('cursor','pointer');
  await stopped(page);
  await page.mouse.move(...await point(page,2,2),{steps:3});
  await expect(world(page)).toHaveCSS('cursor','pointer');
  await page.mouse.move(...await point(page,7,7));
  await expect(world(page)).toHaveCSS('cursor','default');
  await page.mouse.move(...await point(page,6,2));
  await expect(world(page)).toHaveCSS('cursor','default');
  await click(page,4,4);
  await expect(page.locator('#dialogue')).toBeVisible();
  await expect(world(page)).toHaveCSS('cursor','default');
  expect((await drainDialogue(page)).join(' ')).toMatch(/Dad|dinner/i);
  const prompt=page.locator('#prompt');
  await expect(prompt).toHaveText('Interact: Dad');
  await prompt.click();
  await expect(page.locator('#dialogue')).toBeVisible();
  await stopped(page);
  // The completed interaction must not queue a second conversation.
  await drainDialogue(page);
  await page.mouse.dblclick(...await point(page,7,8));
  await expect(world(page)).toHaveAttribute('data-navigation','run');
  await expect(page.locator('#chapter-title')).toBeVisible();
  await stopped(page);
  await expect(page.locator('#skip-chapter')).toBeVisible();
  const intro=await page.locator('#chapter-title').boundingBox();
  await page.mouse.move(intro.x+20,intro.y+20);
  await page.mouse.down();
  await page.mouse.move(intro.x+100,intro.y+20);
  await page.mouse.move(intro.x+20,intro.y+20);
  await page.mouse.up();
  await expect(page.locator('#chapter-title')).toBeVisible();
  await page.locator('#chapter-title').click({position:{x:20,y:20}});
  await stopped(page);
  await expect(page.locator('#location')).toHaveText('Willowbrook Village');
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('paw-quest.v2.save.auto')).game.mapId)).toBe('village');
});

test('Mouse-triggered encounter clears route and battle controls do not click through',async({page,diagnostics})=>{
  await title(page,diagnostics,'/v2/');
  const fixture=JSON.parse(await readFile(new URL('../tests/fixtures/before-pr114-northern-crossroads.json',import.meta.url),'utf8'));
  Object.assign(fixture.game,{x:14,y:9,facing:'right'});
  Object.assign(fixture.game.encounter,{steps:0,threshold:1,seed:42000});
  await page.evaluate(f=>{
    localStorage.setItem('paw-quest.v2.save.auto',JSON.stringify(f));
    localStorage.setItem('paw-quest.v2.settings',JSON.stringify({encounterIntroduction:'classic'}));
  },fixture);
  await page.reload();
  await button(page,'Continue').click();
  await page.waitForFunction(()=>document.querySelector('#world').fieldMap==='gathering_grounds');
  await click(page,15,9);
  const battle=page.locator('.production-battle');
  const attack=battle.getByRole('button',{name:'Attack',exact:true});
  await expect(attack).toBeVisible({timeout:30000});
  await stopped(page);
  await attack.click();
  await expect(battle).toHaveAttribute('data-phase','target');
  await battle.locator('#fighters [data-target="enemy_0"]').first().click();
  await stopped(page);
});

test.describe('Hybrid pointer input',()=>{
  test.use({hasTouch:true,deviceScaleFactor:2});
  test('Touch and mouse share route replacement on a high-density viewport',async({page,diagnostics,browserName})=>{
    await page.addInitScript(()=>{
      window.pointerEvidence=[];
      for(const type of ['pointerdown','pointerup','pointercancel','lostpointercapture','resize']){
        addEventListener(type,event=>{
          const c=document.getElementById('world');
          window.pointerEvidence.push({
            type,id:event.pointerId,pointer:event.pointerType,primary:event.isPrimary,
            button:event.button,buttons:event.buttons,x:event.clientX,y:event.clientY,
            target:event.target.id,hit:Number.isFinite(event.clientX)?document.elementFromPoint(event.clientX,event.clientY)?.id:null,
            view:c?.fieldView,active:c?.dataset.navigation
          });
        },true);
      }
    });
    await home(page,diagnostics,true);
    await page.evaluate(()=>window.pointerEvidence=[]);
    await page.touchscreen.tap(...await point(page,12,4));
    await expect(world(page)).toHaveAttribute('data-navigation','walk');
    // Firefox's forced touch emulation may suppress Playwright mouse input
    // at the browser boundary after dispatchTapEvent. Try a settled handoff
    // and only skip if the page receives no mouse pointer gesture at all.
    if(browserName==='firefox') {
      await page.waitForTimeout(450);
      await page.mouse.move(...await point(page,4,4),{steps:2});
    }
    await click(page,4,4);
    const events=await page.evaluate(()=>window.pointerEvidence);
    if(browserName==='firefox'&&!events.some(e=>e.pointer==='mouse'&&e.type==='pointerdown')){
      console.log('Firefox emulated input boundary:',JSON.stringify(events));
      test.skip(true,'Firefox forced touch emulation did not deliver a mouse pointerdown; standalone mouse and touch are verified separately.');
    }
    try {await expect(page.locator('#dialogue')).toBeVisible();}
    catch(error){
      console.log('Hybrid pointer evidence:',JSON.stringify(await page.evaluate(()=>window.pointerEvidence)));
      throw error;
    }
    await stopped(page);
    await drainDialogue(page);
    expect(await page.evaluate(()=>devicePixelRatio)).toBe(2);
    await click(page,7,8);
    await expect(world(page)).toHaveAttribute('data-navigation','walk');
    await page.keyboard.press('ArrowUp');
    await stopped(page);
  });

  test('Firefox touch emulation navigates and interacts independently',async({page,diagnostics,browserName})=>{
    test.skip(browserName!=='firefox','The mobile projects already test touch in Chromium and WebKit.');
    await home(page,diagnostics,true);
    await page.touchscreen.tap(...await point(page,12,4));
    await expect(world(page)).toHaveAttribute('data-navigation','walk');
    await page.touchscreen.tap(...await point(page,4,4));
    await expect(page.locator('#dialogue')).toBeVisible();
    await stopped(page);
    await drainDialogue(page,true);
  });
});
