import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import os from 'node:os';
const route='/experiments/environment-rendering/';
const waitFrames=async page=>page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const quant=(a,q)=>{a=[...a].sort((x,y)=>x-y);return a[Math.min(a.length-1,Math.floor(a.length*q))]??0};
test('isolated environmental laboratory: initialization, camera, controls, screenshots and density benchmark',async({page,browserName,browser},info)=>{
 test.setTimeout(150000);
 let errors=[];page.on('pageerror',e=>errors.push(String(e)));page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text())});page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 await page.addInitScript(()=>{localStorage.setItem('paw-quest-test-sentinel','untouched');sessionStorage.setItem('paw-quest-test-sentinel','untouched')});
 const initial=await page.goto(route);expect(initial.status()).toBe(200);
 await page.waitForFunction(()=>window.sandbox?.ready);
 await expect(page.locator('#status')).not.toContainText('Loading');
 await waitFrames(page);
 // Avoid panel overlay in scene evidence. Reopen for interactive tests.
 const panel=page.locator('#panel > details');await panel.evaluate(e=>e.open=false);
 const shot=async name=>{await waitFrames(page);await page.screenshot({path:info.outputPath(name+'.jpg'),type:'jpeg',quality:86});};
 const scene=async(x,y)=>{await page.evaluate(([x,y])=>sandbox.teleport(x,y),[x,y]);await waitFrames(page)};
 const original=await page.evaluate(()=>sandbox.trees);expect(new Set(original.map(t=>t.species)).size).toBe(8);
 await page.evaluate(()=>sandbox.regenerate());expect(await page.evaluate(()=>sandbox.trees)).toEqual(original);
 await page.locator('#scene').focus();
 const p0=await page.evaluate(()=>sandbox.player);await page.keyboard.down('ArrowRight');await page.waitForTimeout(450);await page.keyboard.up('ArrowRight');await expect.poll(()=>page.evaluate(()=>sandbox.player.x)).toBeGreaterThan(p0.x+10);
 const p1=await page.evaluate(()=>sandbox.player);await expect.poll(()=>page.evaluate(()=>sandbox.camera.x)).toBeGreaterThan(p0.x+10);
 expect(p1.x).toBeGreaterThan(p0.x);
 // Test the same pixel neighborhood on either side of a cached chunk seam.
 let seam=await page.evaluate(()=>sandbox.terrainProbe());expect(seam.mean).toBeLessThan(3);
 await scene(380,360);await shot('01-open-meadow');
 await scene(1520,1100);await shot('02-winding-woodland-path');
 await scene(2480,390);await shot('03-mixed-woodland');
 await page.evaluate(()=>sandbox.setConfig({strength:4,range:380}));await scene(2480,390);await shot('04-clustered-woodland');
 await scene(655,1300);await shot('05-stone-paving');
 const probe=await page.evaluate(()=>sandbox.revealProbe());expect(probe).not.toBeNull();
 await page.evaluate(()=>sandbox.setConfig({canopyTransparency:1}));await scene(probe.x,probe.y);await shot('06-canopy-normal');
 await page.evaluate(()=>sandbox.setConfig({canopyTransparency:.15}));await expect.poll(()=>page.evaluate(()=>sandbox.render.faded)).toBeGreaterThan(0);await shot('07-canopy-reveal');
 await page.evaluate(()=>sandbox.setConfig({diagnostics:true,anchors:true,collisions:true,grid:true}));await panel.evaluate(e=>e.open=true);await page.locator('#mini').scrollIntoViewIfNeeded();await shot('08-diagnostics');
 await page.evaluate(()=>sandbox.setConfig({strength:0,diagnostics:true,anchors:false,collisions:false,grid:false}));await scene(2480,390);await page.locator('#mini').scrollIntoViewIfNeeded();await shot('09a-weak-spatial');
 await page.evaluate(()=>sandbox.setConfig({strength:4}));await page.locator('#mini').scrollIntoViewIfNeeded();await shot('09b-strong-spatial');
 await page.evaluate(()=>sandbox.setConfig({zoom:.72,diagnostics:false}));await panel.evaluate(e=>e.open=false);await shot('10a-village-zoom');
 await page.evaluate(()=>sandbox.setConfig({zoom:1.15}));await shot('10b-close-zoom');
 // Developer inputs and download/import use actual DOM controls.
 await panel.evaluate(e=>e.open=true);await page.locator('#seed').fill('908');await page.locator('#seed').press('Tab');await expect.poll(()=>page.evaluate(()=>sandbox.config.seed)).toBe(908);
 const settingsPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Export settings'}).click();let download=await settingsPromise;expect(download.suggestedFilename()).toBe('sandbox-settings.json');
 const csvPromise=page.waitForEvent('download');await page.getByRole('button',{name:'Export placements'}).click();expect((await csvPromise).suggestedFilename()).toBe('vegetation-placements.json');
 await page.locator('#import-settings').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({version:1,config:{seed:426,zoom:.9}}))});await expect.poll(()=>page.evaluate(()=>sandbox.config.seed)).toBe(426);
 await page.setViewportSize({width:844,height:390});await waitFrames(page);await expect.poll(()=>page.locator('#scene').evaluate(e=>{let d=Math.min(devicePixelRatio||1,1.15,Math.sqrt(1100000/(844*390)),1920/844,1920/390);return e.width===Math.floor(844*d)&&e.height===Math.floor(390*d)})).toBe(true);await page.setViewportSize({width:1180,height:720});
 await panel.evaluate(e=>e.open=false);
 const results=[];
 for(let density of [.5,1,2]){
  const regenerateMS=await page.evaluate(density=>{sandbox.clearMetrics();const start=performance.now();sandbox.setConfig({density,strength:2.3,zoom:.9});sandbox.teleport(2460,420);return performance.now()-start},density);
  await page.waitForTimeout(700);const startup=await page.evaluate(()=>sandbox.metrics);await page.evaluate(()=>sandbox.clearMetrics());
  await page.locator('#scene').focus();await page.keyboard.down('ArrowDown');await page.waitForTimeout(2000);await page.keyboard.up('ArrowDown');
  let samples=await page.evaluate(()=>sandbox.metrics),asset=await page.evaluate(()=>sandbox.assetInfo);
  expect(samples.length).toBeGreaterThan(0);const mean=samples.reduce((s,x)=>s+x.interval,0)/samples.length;
  results.push({density,regenerateMS,warmupPeakPaintMS:Math.max(0,...startup.map(s=>s.drawMS)),warmupPeakShadowBuildMS:Math.max(0,...startup.map(s=>s.shadowBuildMS)),warmupPeakChunkBuildMS:Math.max(0,...startup.map(s=>s.chunkBuildMS)),trees:samples.at(-1).total,frames:samples.length,meanFPS:1000/mean,p95IntervalMS:quant(samples.map(s=>s.interval),.95),p95PaintMS:quant(samples.map(s=>s.drawMS),.95),peakChunkBuildMS:Math.max(...samples.map(s=>s.chunkBuildMS)),peakCachedMiB:Math.max(...samples.map(s=>s.cachedMiB)),shadowMiB:samples.at(-1).shadowMiB,combinedMiB:samples.at(-1).combinedMiB,peakShadowBuildMS:Math.max(...samples.map(s=>s.shadowBuildMS)),asset});
 }
 expect(await page.evaluate(()=>({local:Object.entries(localStorage),session:Object.entries(sessionStorage)}))).toEqual({local:[['paw-quest-test-sentinel','untouched']],session:[['paw-quest-test-sentinel','untouched']]});
 const report={browserName,version:browser.version(),viewport:page.viewportSize(),devicePixelRatio:await page.evaluate(()=>devicePixelRatio),backingSize:await page.locator('#scene').evaluate(e=>[e.width,e.height]),platform:os.platform(),cpu:os.cpus()[0]?.model,logicalCores:os.cpus().length,ramBytes:os.totalmem(),seam,results,errors};
 await writeFile(info.outputPath('sandbox-browser-results.json'),JSON.stringify(report,null,2));
 expect(errors).toEqual([]);
});
