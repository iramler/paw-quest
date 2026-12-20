import {point} from './v2-input.js';
import {test,expect,button,title,drainDialogue,saveSlot} from './helpers.js';

test.setTimeout(150_000);
const world=page=>page.locator('#world');
const next=page=>page.locator('#next');
const line=page=>page.locator('#line');

async function seedVillage(page,x,y,targetX,targetY){
  await page.evaluate(async({x,y})=>{
    const {dataForEdition}=await import('/src/data/game-editions.js');
    const {woodlandEdition}=await import('/src/data/woodland-phase1.js');
    const {serializeSave}=await import('/src/engine/willowbrook.js');
    const {woodlandPlaytestFixture}=await import('/src/ui/woodland-playtest.js');
    const keys=['characters','balance','skills','enemies','encounters','combos'];
    const data=Object.fromEntries(await Promise.all(keys.map(async key=>
      [key,(await (await fetch('/src/data/'+key+'.json')).json()).records])));
    const state=woodlandPlaytestFixture(dataForEdition(data,woodlandEdition),'entrance');
    localStorage.setItem('paw-quest.v2.save.auto',serializeSave({...state,mapId:'village',x,y,followers:[]}));
  },{x,y});
  await page.reload();
  await button(page,'Continue').click();
  // The title screen itself paints the village; fieldMap alone can still
  // be the title camera on WebKit immediately after Continue.
  await expect(page.locator('#menu')).toBeVisible();
  await expect(page.locator('#panel')).toBeHidden();
  await page.waitForFunction(({targetX,targetY})=>{
    const c=document.querySelector('#world'),v=c.fieldView;
    return c.fieldMap==='village'&&v&&targetX+.5>=v.x&&targetX+.5<v.x+v.width&&
      targetY+.5>=v.y&&targetY+.5<v.y+v.height;
  },{targetX,targetY});
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
}

test('V2 pointer accepts off-tile cottage and woodland entrances',async({page,diagnostics})=>{
  await title(page,diagnostics,'/v2/');
  await seedVillage(page,37,9,36,6);
  await page.mouse.move(...await point(page,36,6),{steps:3});
  await expect(world(page)).toHaveCSS('cursor','pointer');
  await expect(world(page)).not.toHaveAttribute('data-navigation',/.+/);
  await page.mouse.move(...await point(page,37,8));
  await expect(world(page)).toHaveCSS('cursor','default');
  await page.mouse.click(...await point(page,36,6));
  await expect(page.locator('#location')).toHaveText('Whiskerpaw’s cottage');
  await seedVillage(page,44,14,47,14);
  await page.mouse.move(...await point(page,47,14),{steps:3});
  await expect(world(page)).toHaveCSS('cursor','pointer');
  await page.mouse.click(...await point(page,47,14));
  await expect(world(page)).toHaveJSProperty('fieldMap','woodland_entrance');
  await expect(world(page)).not.toHaveAttribute('data-navigation',/.+/);
});

test('V2 dialogue advances across the viewport, preserves anchor and isolates choices',async({page,diagnostics})=>{
  await page.addInitScript(()=>{
    const pad={index:0,connected:true,mapping:'standard',axes:[0,0],buttons:Array.from({length:16},()=>({pressed:false}))};
    window.testPad=pad;
    Object.defineProperty(navigator,'getGamepads',{value:()=>[pad]});
  });
  await title(page,diagnostics,'/v2/');
  await button(page,'New Game').click();
  await expect(next(page)).toBeEnabled();
  await expect(next(page)).toBeVisible();
  await expect(line(page)).toContainText('wakes');
  const anchor=await next(page).boundingBox();
  const field=await world(page).boundingBox();
  const x=field.x+field.width/2,y=field.y+field.height*.2;
  await page.mouse.move(x,y);
  await page.mouse.down();
  await page.mouse.move(x+30,y);
  await page.mouse.move(x,y);
  await page.mouse.up();
  await expect(line(page)).toContainText('wakes');
  await page.mouse.click(x,y);
  await expect(line(page)).toContainText('what adventures');
  await expect(page.locator('#portrait')).toBeVisible();
  let box=await next(page).boundingBox();
  expect(Math.abs(box.x-anchor.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(box.y-anchor.y)).toBeLessThanOrEqual(1);
  await line(page).click();
  await expect(line(page)).toContainText('glances');
  box=await next(page).boundingBox();
  expect(Math.abs(box.x-anchor.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(box.y-anchor.y)).toBeLessThanOrEqual(1);
  await next(page).click();
  await expect(line(page)).toContainText('how challenging');
  await expect(next(page)).toBeVisible();
  await page.keyboard.press('z');
  await expect(line(page)).toContainText('sparkles');
  await expect(next(page)).toBeVisible();
  await page.evaluate(()=>{window.testPad.buttons[0].pressed=true;});
  await expect(page.locator('#menu')).toBeVisible();
  await page.evaluate(()=>{window.testPad.buttons[0].pressed=false;});
  await expect(world(page)).not.toHaveAttribute('data-navigation',/.+/);
  await page.waitForFunction(()=>document.querySelector('#world').fieldMap==='home');
  await page.mouse.click(...await point(page,3,1));
  const choices=page.locator('#dialogue-choices');
  await expect(choices).toBeVisible();
  const choiceLine=await line(page).innerText();
  await page.mouse.click(x,y);
  await expect(choices).toBeVisible();
  await expect(line(page)).toHaveText(choiceLine);
  await choices.getByRole('button',{name:/Normal/}).click();
  await expect(choices).toBeHidden();
});

test('V2 mouse hold walks, redirects, releases and double-press hold runs',async({page,diagnostics})=>{
  await title(page,diagnostics,'/v2/');
  await button(page,'New Game').click();
  await drainDialogue(page);
  await page.waitForFunction(()=>document.querySelector('#world').fieldMap==='home');
  await page.mouse.move(...await point(page,12,7));
  await page.mouse.down();
  await expect(world(page)).toHaveAttribute('data-navigation','walk');
  await page.mouse.move(...await point(page,10,7));
  await page.waitForTimeout(400);
  await page.mouse.up();
  await expect(world(page)).not.toHaveAttribute('data-navigation',/.+/);
  await page.waitForTimeout(350);
  const target=await point(page,12,3);
  await page.mouse.click(...target);
  await page.mouse.down();
  await expect(world(page)).toHaveAttribute('data-navigation','run');
  await page.keyboard.press('ArrowUp');
  await expect(world(page)).not.toHaveAttribute('data-navigation',/.+/);
  await page.mouse.up();
  // A stale release cannot re-arm a route after the keyboard interrupted it.
  await expect(world(page)).not.toHaveAttribute('data-navigation',/.+/);
  await saveSlot(page);
});
