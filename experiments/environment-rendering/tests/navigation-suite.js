import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
const route='/experiments/environment-rendering/';
const read=page=>page.evaluate(()=>sandbox.navigation);
const location=page=>page.evaluate(()=>sandbox.player);
const point=async(page,x,y)=>page.evaluate(([x,y])=>{
 const r=document.querySelector('#scene').getBoundingClientRect(),c=sandbox.camera,z=sandbox.config.zoom;
 return {x:r.left+r.width/2+(x-c.x)*z,y:r.top+r.height/2+(y-c.y)*z}
},[x,y]);
const tap=async(page,info,x,y)=>{const p=await point(page,x,y);if(info.project.name.includes('mobile'))await page.touchscreen.tap(p.x,p.y);else await page.mouse.click(p.x,p.y);return p};
const ready=async(page)=>{await page.goto(route);await page.waitForFunction(()=>window.sandbox?.ready);await expect(page.locator('#bench-start')).toBeEnabled();};
const course=async(page)=>{await page.locator('#nav-course').click();await expect.poll(()=>read(page)).toMatchObject({lab:true});await page.locator('#panel > details').evaluate(e=>e.open=false);await page.evaluate(()=>sandbox.teleport(420,1100));};
export function registerNavigationTests(){
test('navigation laboratory: taps, running, redirection, manual and UI isolation',async({page},info)=>{
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));await ready(page);await course(page);
 await tap(page,info,540,1100);
 await expect.poll(()=>read(page)).toMatchObject({method:info.project.name.includes('mobile')?'touch':'mouse',route:{status:'exact'}});
 await expect.poll(async()=>Math.abs((await location(page)).x-540)).toBeLessThan(2);
 // Real double tap/click at identical CSS coordinates, with no first-tap timeout.
 await page.evaluate(()=>sandbox.teleport(420,1100));const p=await point(page,790,1100);
 if(info.project.name.includes('mobile')){await page.touchscreen.tap(p.x,p.y);await page.touchscreen.tap(p.x,p.y)}else await page.mouse.dblclick(p.x,p.y,{delay:20});
 await expect.poll(()=>read(page)).toMatchObject({state:'running'});
 await expect.poll(async()=> (await read(page)).speed).toBeGreaterThan(250);
 await tap(page,info,470,980);await expect.poll(async()=>Math.abs((await read(page)).target.y-980)).toBeLessThan(3);
 if(info.project.name.includes('mobile')){
  const pad=page.getByRole('button',{name:'Move right'});await pad.tap();
 }else{await page.locator('#scene').focus();await page.keyboard.down('ArrowRight');await page.keyboard.up('ArrowRight')}
 await expect.poll(()=>read(page)).toMatchObject({state:'idle',route:null,reason:'manual input'});
 await page.locator('#panel > details').evaluate(e=>e.open=true);
 await page.locator('#nav-debug').check();expect((await read(page)).target).toBeNull();
 await page.locator('#panel > details').evaluate(e=>e.open=false);
 await page.evaluate(()=>sandbox.setConfig({zoom:1.25}));
 await page.setViewportSize({width:880,height:420});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));await page.evaluate(()=>sandbox.teleport(420,1100));
 const xy=await point(page,550,1050);const actual=await page.evaluate(p=>sandbox.screenToWorld(p.x,p.y),xy);
 expect(actual.x).toBeCloseTo(550,3);expect(actual.y).toBeCloseTo(1050,3);
 await tap(page,info,550,1050);await expect.poll(()=>read(page)).toMatchObject({route:{status:'exact'}});
 await expect.poll(async()=>Math.hypot((await location(page)).x-550,(await location(page)).y-1050)).toBeLessThan(2);
 expect(errors).toEqual([]);
});
test('navigation laboratory: collision detour, nearby target, interaction completion and touch cancellation',async({page},info)=>{
 await ready(page);await course(page);
 await tap(page,info,750,1100);
 await expect.poll(()=>read(page)).toMatchObject({route:{status:'exact'}});
 const path=(await read(page)).route.path;expect(path.length).toBeGreaterThan(2);
 await expect.poll(async()=>Math.abs((await location(page)).x-750)).toBeLessThan(2);
 await page.evaluate(()=>sandbox.teleport(420,1100));await tap(page,info,620,1100);
 await expect.poll(()=>read(page)).toMatchObject({route:{status:'nearby'}});
 await expect.poll(()=>read(page)).toMatchObject({state:'idle'});
 expect(await page.evaluate(()=>sandbox.canOccupy(sandbox.player.x,sandbox.player.y))).toBe(true);
 await page.evaluate(()=>sandbox.teleport(700,980));await tap(page,info,830,980);
 await expect.poll(()=>read(page)).toMatchObject({interactionCount:1,state:'idle'});
 await page.evaluate(()=>sandbox.teleport(420,1100));
 // Capture pointer ID from genuine mouse input; cancel before release. Desktop
 // mouse cancellation uses the same Pointer Events handler as touch cancellation.
 await page.evaluate(()=>document.querySelector('#scene').addEventListener('pointerdown',e=>window.testPointer=e.pointerId,{once:true}));
 const p=await point(page,540,1100);await page.mouse.move(p.x,p.y);await page.mouse.down();
 await page.evaluate(()=>document.querySelector('#scene').dispatchEvent(new PointerEvent('pointercancel',{pointerId:window.testPointer,bubbles:true})));
 await page.mouse.up();expect((await read(page)).target).toBeNull();
 await page.mouse.down();await page.evaluate(()=>window.dispatchEvent(new PointerEvent('pointerdown',{pointerId:999,pointerType:'touch',bubbles:true})));
 await page.mouse.up();await page.evaluate(()=>window.dispatchEvent(new PointerEvent('pointercancel',{pointerId:999,pointerType:'touch',bubbles:true})));
 expect((await read(page)).target).toBeNull();
});
test('navigation laboratory: deterministic 30s benchmark, persistence and export',async({page},info)=>{
 test.setTimeout(90000);await ready(page);
 await page.locator('#bench-nav').click();
 await expect(page.locator('#bench-export')).toBeEnabled({timeout:60000});
 const r=await page.evaluate(()=>sandbox.deviceBenchmarkResults.at(-1));expect(r.protocol).toBe('paw-navigation-v1');expect(r.navigationEvents.length).toBe(10);expect(r.summary.maxEstimatedNavigationBytes).toBeGreaterThan(0);expect(r.summary.exact).toBeGreaterThan(0);expect(r.summary.frames).toBeGreaterThan(0);
 await writeFile(info.outputPath('navigation-benchmark.json'),JSON.stringify(r));
 console.log('PAWNAV '+JSON.stringify({project:info.project.name,summary:r.summary,events:r.navigationEvents,viewport:r.viewport}));
 await page.reload();await ready(page);await expect(page.locator('#bench-summary')).toContainText('30s-navigation');
 const download=page.waitForEvent('download');await page.locator('#bench-export').click();expect((await download).suggestedFilename()).toContain('30s-navigation');
 await expect(page.locator('#bench-traversal')).toBeEnabled();await expect(page.locator('#bench-start')).toBeEnabled();
});

}
