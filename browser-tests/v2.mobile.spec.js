import {point} from './v2-input.js';
import {readFile} from 'node:fs/promises';
import {test,expect,title,button,drainDialogue,canvasDrawn} from './helpers.js';
test.setTimeout(150_000);

const portrait={width:390,height:844},landscape={width:844,height:390};
async function capture(page,info,name) {
  await page.screenshot({path:info.outputPath(name+'.jpg'),type:'jpeg',quality:85,scale:'css'});
}
async function rotate(page,viewport) {
  await page.setViewportSize(viewport);
  await expect.poll(()=>page.locator('#world').evaluate(c=>Math.abs(c.width/c.height-c.clientWidth/c.clientHeight))).toBeLessThan(.015);
}

test('V2 dialogue, exploration and party survive multiple rotations',async({page,diagnostics},info)=>{
  await page.setViewportSize(portrait);
  await title(page,diagnostics,'/v2/');
  await button(page,'New Game').tap();
  await expect(page.locator('#dialogue')).toBeVisible();
  const text=await page.locator('#line').innerText();
  await capture(page,info,'dialogue');
  await rotate(page,landscape);
  await expect(page.locator('#line')).toHaveText(text);
  await rotate(page,portrait);
  await drainDialogue(page,true);
  for(const size of [portrait,landscape]){
    await rotate(page,size);
    await canvasDrawn(page);
    await expect(page.locator('.touch,#restore-touch,[data-dir]')).toHaveCount(0);
    await expect(page.locator('#menu')).toBeInViewport();
    const bounds=await page.locator('#world').boundingBox();
    expect(bounds.height).toBeGreaterThan(size.height*.8);
    expect(bounds.width).toBeGreaterThan(size.width*.94);
    await capture(page,info,'home-'+size.width);
  }
  await page.locator('#menu').tap();
  await button(page,'Party').tap();
  await rotate(page,portrait);
  await expect(page.locator('#panel')).toContainText('Lyra');
  const portraitButton=page.locator('#panel .portrait-cycle');
  const image=portraitButton.locator('img');
  await expect(image).toBeVisible();
  const original=await image.getAttribute('src');
  await portraitButton.tap();
  await expect(image).not.toHaveAttribute('src',original);
  await page.getByRole('button',{name:'Previous expression'}).tap();
  await expect(image).toHaveAttribute('src',original);
  await capture(page,info,'party');
  await rotate(page,landscape);
  await expect(page.locator('#panel')).toContainText('Lyra');
});

test('V2 seeded encounter keeps party, commands and target across rotation',async({page,diagnostics},info)=>{
  await page.setViewportSize(portrait);
  await title(page,diagnostics,'/v2/');
  const fixture=JSON.parse(await readFile(new URL('../tests/fixtures/before-pr114-northern-crossroads.json',import.meta.url),'utf8'));
  Object.assign(fixture.game,{x:14,y:9,facing:'right'});
  Object.assign(fixture.game.encounter,{steps:0,threshold:1,seed:42000});
  await page.evaluate(f=>{
    localStorage.setItem('paw-quest.v2.save.auto',JSON.stringify(f));
    localStorage.setItem('paw-quest.v2.settings',JSON.stringify({encounterIntroduction:'classic'}));
  },fixture);
  await page.reload();
  await button(page,'Continue').tap();
  await page.waitForFunction(()=>document.querySelector('#world').fieldMap==='gathering_grounds');
  await rotate(page,portrait);
  await page.touchscreen.tap(...await point(page,15,9));
  const battle=page.locator('.production-battle');
  const attack=battle.getByRole('button',{name:'Attack',exact:true});
  await expect(attack).toBeInViewport({timeout:30000});
  await expect(battle.locator('#party')).toBeInViewport();
  expect((await battle.locator('#narration').boundingBox()).y).toBeGreaterThanOrEqual(await battle.locator('#toolbar').evaluate(el=>el.getBoundingClientRect().bottom));
  await capture(page,info,'battle-portrait');
  await attack.tap();
  await expect(battle).toHaveAttribute('data-phase','target');
  await rotate(page,landscape);
  await expect(battle).toHaveAttribute('data-phase','target');
  await capture(page,info,'battle-landscape');
  await rotate(page,portrait);
  const back=battle.locator('#commands .battle-back');
  await expect(back).toHaveText('Back');
  await expect(battle.locator('#commands [data-pick]')).toHaveCount(2);
  await back.tap();
  await expect(battle).toHaveAttribute('data-phase','command');
  await attack.tap();
  await battle.locator('#fighters [data-target="enemy_0"]').first().tap();
  await expect(battle.locator('#party .queued').first()).toContainText('Attack →');
  await battle.locator('[data-command="defend"]').tap();
  await expect(battle).toHaveAttribute('data-phase','review');
  await battle.locator('#commands .choices button').first().tap();
  await attack.tap();
  await battle.locator('[data-pick="enemy_1"]').tap();
  await expect(battle).toHaveAttribute('data-phase','review');
  await expect(battle.locator('#commands .choices button').last()).toContainText('Defend');
  await expect(battle.locator('#commands .confirm-button')).toHaveText('Resolve Round');
});



test('V2 touch approaches Dad once, then runs through the home door',async({page,diagnostics})=>{
  await page.setViewportSize(portrait);
  await title(page,diagnostics,'/v2/');
  await button(page,'New Game').tap();
  await drainDialogue(page,true);
  const world=page.locator('#world');
  await rotate(page,portrait);
  await page.touchscreen.tap(...await point(page,4,4));
  await expect(page.locator('#dialogue')).toBeVisible();
  expect((await drainDialogue(page,true)).join(' ')).toMatch(/Dad|dinner/i);
  await rotate(page,portrait);
  const door=await point(page,7,8);
  await page.touchscreen.tap(...door);
  await page.touchscreen.tap(...door);
  await expect(world).toHaveAttribute('data-navigation','run');
  await rotate(page,landscape);
  await expect(page.locator('#chapter-title')).toBeVisible();
  await expect(world).not.toHaveAttribute('data-navigation',/.+/);
  await expect(page.locator('#skip-chapter')).toBeVisible();
  await page.locator('#chapter-title').tap({position:{x:20,y:20}});
  await expect(world).not.toHaveAttribute('data-navigation',/.+/);
  await expect(page.locator('#location')).toHaveText('Willowbrook Village');
  await expect.poll(()=>page.evaluate(()=>JSON.parse(localStorage.getItem('paw-quest.v2.save.auto')).game.mapId)).toBe('village');
});

test('V2 touch dialogue advances from the field and panel without moving the button',async({page,diagnostics})=>{
  await page.setViewportSize(portrait);
  await title(page,diagnostics,'/v2/');
  await button(page,'New Game').tap();
  const next=page.locator('#next'),line=page.locator('#line');
  await expect(line).toContainText('wakes');
  await expect(next).toBeVisible();
  const initial=await next.boundingBox();
  const tapField=async()=>{
    const field=await page.locator('#world').boundingBox();
    await page.touchscreen.tap(field.x+field.width/2,field.y+field.height*.2);
  };
  await tapField();
  await expect(line).toContainText('what adventures');
  await expect(page.locator('#portrait')).toBeVisible();
  const changed=await next.boundingBox();
  expect(Math.abs(changed.x-initial.x)).toBeLessThanOrEqual(1);
  expect(Math.abs(changed.y-initial.y)).toBeLessThanOrEqual(1);
  await line.tap();
  await expect(line).toContainText('glances');
  await rotate(page,landscape);
  await expect(next).toBeVisible();
  await next.tap();
  await expect(line).toContainText('how challenging');
  await expect(next).toBeVisible();
  await tapField();
  await expect(line).toContainText('sparkles');
  await expect(next).toBeVisible();
  await tapField();
  await expect(page.locator('#menu')).toBeVisible();
  await expect(page.locator('#world')).not.toHaveAttribute('data-navigation',/.+/);
});

test('V2 readable consequences support phone touch and tablet keyboard',async({page,diagnostics})=>{
  await page.setViewportSize(portrait);
  await title(page,diagnostics,'/v2/');
  const fixture=JSON.parse(await readFile(new URL('../tests/fixtures/before-pr114-northern-crossroads.json',import.meta.url),'utf8'));
  Object.assign(fixture.game,{x:14,y:9,facing:'right'});
  Object.assign(fixture.game.encounter,{steps:0,threshold:1,seed:42000});
  await page.evaluate(f=>{
    localStorage.setItem('paw-quest.v2.save.auto',JSON.stringify(f));
    localStorage.setItem('paw-quest.v2.settings',JSON.stringify({encounterIntroduction:'classic',enemyAnnouncements:'off'}));
  },fixture);
  await page.reload();
  await button(page,'Continue').tap();
  await page.waitForFunction(()=>document.querySelector('#world').fieldMap==='gathering_grounds');
  await rotate(page,portrait);
  await page.touchscreen.tap(...await point(page,15,9));
  const battle=page.locator('.production-battle');
  const attack=battle.getByRole('button',{name:'Attack',exact:true});
  await expect(attack).toBeInViewport({timeout:30000});
  const settings=battle.locator('#battle-settings');
  await settings.tap();
  const speed=battle.getByLabel('Battle speed',{exact:true});
  await expect(speed.locator('option')).toHaveText(['Slow','Normal','Fast']);
  await expect(speed).toHaveValue('1');
  const mode=battle.getByLabel('Combat Notifications',{exact:true});
  await expect(mode).toHaveValue('standard');
  await mode.selectOption('detailed');
  await speed.selectOption('1.5');
  await battle.locator('dialog').getByRole('button',{name:'Done',exact:true}).tap();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('paw-quest.v2.settings')).battleSpeed)).toBe(1.5);
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('paw-quest.v2.settings')).combatNotifications)).toBe('detailed');
  await attack.tap();
  await battle.locator('#fighters [data-target="enemy_0"]').first().tap();
  await expect(battle.locator('#party .queued').first()).toContainText('Attack →');
  await battle.locator('[data-command="defend"]').tap();
  await battle.locator('#commands .confirm-button').tap();
  const panel=battle.locator('.enemy-announcement');
  await expect(panel).toBeVisible({timeout:12000});
  await expect(panel).not.toHaveText('');
  await expect(battle.locator('.battle-continue:visible')).toHaveCount(0);
  // No tap, key or timeout dismissal should be required to finish this round.
  await expect(attack).toBeVisible({timeout:30000});
  await expect(page.locator('#fullscreen')).toBeInViewport();
  await expect(battle.locator('#battle-fullscreen')).toHaveCount(0);
});

test('V2 Gaunt holds the captive warning above a single lower Continue across rotations',async({page,diagnostics})=>{
  test.setTimeout(150000);
  await page.addInitScript(()=>localStorage.setItem('paw-quest.v2.settings',JSON.stringify({reducedMotion:true,enemyAnnouncements:'off',combatNotifications:'minimal'})));
  await page.setViewportSize(portrait);
  await title(page,diagnostics,'/v2/?dev=1&xmas05=1');
  await button(page,'Playtest tools').tap();
  await page.getByRole('button',{name:/automatic confrontation/}).tap();
  await page.waitForFunction(()=>!!document.querySelector('#world').fieldMap);
  await expect(page.locator('#menu')).toBeVisible();
  await page.keyboard.down('ArrowUp');
  await expect(page.locator('#next')).toBeVisible({timeout:45000});
  await page.keyboard.up('ArrowUp');
  const battle=page.locator('.production-battle');
  for(let i=0;i<20;i++){
    const next=page.locator('#next');
    await expect(next.or(battle).filter({visible:true}).first()).toBeVisible();
    if(await battle.isVisible())break;
    await expect(next).toBeEnabled();
    await next.tap();
  }
  const defend=battle.locator('[data-command="defend"]');
  await defend.tap();
  await defend.tap();
  await battle.locator('#commands .confirm-button').tap();
  const notice=battle.locator('.scripted-battle-dialogue'),advance=battle.locator('.battle-continue:visible');
  await expect(notice).toContainText('wibbles nervously',{timeout:30000});
  for(const size of [portrait,landscape,{width:1180,height:720}]){
    await page.setViewportSize(size);
    await expect(advance).toHaveCount(1);
    await expect(advance).toBeInViewport({ratio:1});
    await expect(page.locator('#fullscreen')).toBeInViewport();
    await expect(battle.locator('#battle-fullscreen')).toHaveCount(0);
    const box=await advance.boundingBox(),message=await notice.boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(44);
    expect(box.y).toBeGreaterThan(message.y+message.height);
    await advance.tap({trial:true});
  }
  await advance.tap();
  await expect(advance).toHaveCount(0);
  await expect(defend).toBeVisible();
});
