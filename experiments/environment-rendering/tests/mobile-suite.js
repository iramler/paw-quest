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

test('isolated environmental laboratory: touch pad, device benchmark cancellation and export',async({page})=>{
 test.setTimeout(90000);
 await page.goto('/experiments/environment-rendering/?quality=performance');
 await page.waitForFunction(()=>window.sandbox?.ready);
 const before=await page.evaluate(()=>sandbox.player);
 const pad=page.locator('#touch-pad [data-key=arrowright]');
 const box=await pad.boundingBox();
 await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
 await page.mouse.down();await page.waitForTimeout(350);await page.mouse.up();
 expect((await page.evaluate(()=>sandbox.player)).x).toBeGreaterThan(before.x);
 await page.locator('#bench-start').click();
 await expect(page.locator('#bench-status')).toContainText('Warming');
 await page.locator('#bench-cancel').click();
 await expect(page.locator('#bench-status')).toContainText('canceled');
 await page.locator('#bench-start').click();
 await expect(page.locator('#bench-export')).toBeEnabled({timeout:30000});
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#bench-export').click()]);
 expect(download.suggestedFilename()).toMatch(/^paw-quest-15s-test-terrain-streaming-v2-.*\.json$/);
});
