import {test,expect} from '@playwright/test';
test('isolated environmental laboratory: mobile emulation quality and resize',async({page},info)=>{
 test.setTimeout(90000);
 await page.goto('/experiments/environment-rendering/?quality=performance');
 await page.waitForFunction(()=>window.sandbox?.ready);
 const placements=await page.evaluate(()=>sandbox.trees);
 for(const [width,height] of [[390,844],[844,390]]){
  await page.setViewportSize({width,height});
  await expect.poll(()=>page.evaluate(()=>sandbox.backing.width)).toBe(width);
  await expect.poll(()=>page.evaluate(()=>sandbox.backing.height)).toBe(height);
 }
 const panel=page.locator('#panel > details');await panel.evaluate(e=>e.open=true);
 await page.getByLabel('Graphics quality').selectOption('balanced');
 await expect.poll(()=>page.evaluate(()=>sandbox.quality)).toBe('balanced');
 expect(await page.evaluate(()=>sandbox.trees)).toEqual(placements);
 await page.screenshot({path:info.outputPath('mobile-balanced.jpg'),type:'jpeg',quality:85,scale:'css'});
});
