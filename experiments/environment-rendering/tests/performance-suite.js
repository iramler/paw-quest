import {test,expect} from '@playwright/test';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import os from 'node:os';
const base='/experiments/environment-rendering/';
const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
const q=(a,p)=>[...a].sort((x,y)=>x-y)[Math.max(0,Math.ceil(a.length*p)-1)];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const summary=s=>{
 const intervals=s.map(v=>v.interval),paint=s.map(v=>v.drawMS);
 return {frames:s.length,fps:1000/avg(intervals),meanMS:avg(intervals),medianMS:q(intervals,.5),p95MS:q(intervals,.95),p99MS:q(intervals,.99),delayedFrames:intervals.filter(v=>v>25).length,estimatedMissed60Hz:intervals.reduce((sum,v)=>sum+Math.max(0,Math.round(v/(1000/60))-1),0),meanPaintMS:avg(paint),p95PaintMS:q(paint,.95),meanGroundMS:avg(s.map(v=>v.groundMS)),meanShadowMS:avg(s.map(v=>v.shadowMS)),meanObjectsMS:avg(s.map(v=>v.objectsMS)),peakChunkBuildMS:Math.max(...s.map(v=>v.chunkBuildMS)),peakCacheMiB:Math.max(...s.map(v=>v.cachedMiB)),meanVisible:avg(s.map(v=>v.visible)),meanRevealed:avg(s.map(v=>v.faded)),last:s.at(-1)};
};
const defaults={seed:426,density:1,zoom:.9,shadowOpacity:.65,canopyTransparency:.19};
const viewport={width:1180,height:720};
const cases=[
 {id:'dpr1-standard',dpr:1},
 {id:'dpr1.5-standard',dpr:1.5},
 {id:'dpr2-standard',dpr:2},
 {id:'dpr1-dense',dpr:1,config:{density:2}},
 {id:'dpr1-half',dpr:1,config:{density:.5}},
 {id:'dpr2-no-shadow',dpr:2,config:{shadowOpacity:0}},
 {id:'dpr2-no-reveal',dpr:2,config:{canopyTransparency:1},reveal:true},
 {id:'dpr2-reveal',dpr:2,reveal:true},
 {id:'dpr1-close',dpr:1,config:{zoom:1.5}},
 {id:'dpr1-static',dpr:1,static:true},
];

async function setup(browser,info,variant,dpr,view=viewport,quality='balanced'){
 const context=await browser.newContext({baseURL:info.project.use.baseURL,viewport:view,deviceScaleFactor:dpr,reducedMotion:'reduce'});
 const page=await context.newPage();let errors=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 if(variant==='baseline')for(const file of ['assets','main','renderer','terrain']){
  const body=await readFile(new URL('./reference/'+file+'.js.txt',import.meta.url),'utf8');
  await page.route('**/experiments/environment-rendering/src/'+file+'.js',r=>r.fulfill({contentType:'application/javascript',body}));
 }
 await page.goto(base+'?quality='+quality);await page.waitForFunction(()=>window.sandbox?.ready);
 await page.locator('#panel > details').evaluate(e=>e.open=false);
 return {context,page,errors};
}
async function measure(page,c){
 const startup=await page.evaluate(({defaults,c})=>{sandbox.clearMetrics();sandbox.setConfig({...defaults,...c.config});let p=c.reveal?sandbox.revealProbe():{x:2460,y:420};if(!p)throw Error('No reveal probe');sandbox.benchmarkPath({...p,moving:!c.static&&!c.reveal});return {generationMS:sandbox.regenerateMS,asset:sandbox.assetInfo,dpr:devicePixelRatio,points:p,backing:[document.querySelector('#scene').width,document.querySelector('#scene').height]};},{defaults,c});
 await wait(1000);const warm=await page.evaluate(()=>sandbox.metrics); // Includes cache builds.
 await page.evaluate(()=>sandbox.clearMetrics());await wait(2500);
 const raw=await page.evaluate(()=>sandbox.metrics);expect(raw.length).toBeGreaterThan(3);
 return {...startup,warm,raw,summary:summary(raw)};
}
test('isolated environmental laboratory: matched performance confirmation',async({browser,browserName},info)=>{
 test.setTimeout(300000);
 const results=[],errors=[];
 // Same runner/block, alternate baseline/optimized order across replicates.
 // Native DPR 2 baseline versus each preset; DPR1/dense checks equal resolution.
 const conditions=[
  {id:'dpr1-standard',dpr:1,quality:'balanced'},
  {id:'dpr1-dense',dpr:1,config:{density:2},quality:'balanced'},
  {id:'dpr2-performance',dpr:2,quality:'performance'},
  {id:'dpr2-balanced',dpr:2,quality:'balanced'},
  {id:'dpr2-high',dpr:2,quality:'high'},
  {id:'dpr2-dense-performance',dpr:2,config:{density:2},quality:'performance'},
  {id:'mobile-high-dpr',dpr:3,view:{width:844,height:390},quality:'balanced'},
 ];
 const order=[4,1,5,0,6,3,2];
 for(let rep=0;rep<2;rep++)for(const i of rep?[...order].reverse():order){
  const c=conditions[i];
  for(const variant of rep?['optimized','baseline']:['baseline','optimized']){
   const {context,page,errors:err}=await setup(browser,info,variant,c.dpr,c.view??viewport,c.quality);
   try{
    const result={variant,rep,condition:c,...await measure(page,c)};results.push(result);
    console.log('PAWPERF '+JSON.stringify({variant,rep,id:c.id,...result.summary,asset:result.asset,backing:result.backing}));
    errors.push(...err);
   }finally{await context.close()}
  }
 }
 const report={browserName,version:browser.version(),platform:os.platform(),cpu:os.cpus()[0]?.model,logicalCores:os.cpus().length,ramBytes:os.totalmem(),viewport,results,errors};
 await writeFile(info.outputPath('controlled-performance.json'),JSON.stringify(report));
 expect(errors).toEqual([]);
});

test('isolated environmental laboratory: quality invariants and matched gallery',async({browser,browserName},info)=>{
 test.setTimeout(180000);
 const baseline=await setup(browser,info,'baseline',2);
 const original=await baseline.page.evaluate(()=>sandbox.trees),probe=await baseline.page.evaluate(()=>sandbox.revealProbe());
 expect(probe).not.toBeNull();
 const points=[
  {name:'meadow',x:380,y:360},
  {name:'path',x:1520,y:1100},
  {name:'woodland',x:2480,y:390},
  {name:'dense',x:2480,y:390,density:2},
  {name:'paving',x:655,y:1300},
  {name:'reveal',x:probe.x,y:probe.y,reveal:true},
  {name:'close',x:2480,y:390,zoom:1.5}
 ];
 const errors=[];
 async function gallery(page,variant){
  // Hide UI only for matched scene screenshots, ensure stable fixed view.
  await page.locator('#hud,#panel').evaluateAll(es=>es.forEach(e=>e.style.visibility='hidden'));
  for(const p of points){
   await page.evaluate(p=>{sandbox.setConfig({density:p.density??1,zoom:p.zoom??.9,canopyTransparency:p.reveal ? .15 : 1});sandbox.pause(false);sandbox.teleport(p.x,p.y)},p);
   await page.waitForTimeout(500);await page.evaluate(()=>sandbox.pause(true));
   if(browserName==='chromium'||p.name==='reveal'||p.name==='dense'){
    await page.screenshot({path:info.outputPath(variant+'-'+p.name+'.jpg'),type:'jpeg',quality:88,scale:'css'});
   }
   if(p.reveal)expect(await page.evaluate(()=>sandbox.render.faded)).toBeGreaterThan(0);
  }
 }
 try{await gallery(baseline.page,'baseline');errors.push(...baseline.errors)}finally{await baseline.context.close()}
 const optimized=await setup(browser,info,'optimized',2,viewport,'balanced');
 try{
  const p=optimized.page;
  for(const quality of ['performance','balanced','high']){
   await p.evaluate(async q=>{sandbox.setConfig({density:1,zoom:.9,canopyTransparency:.19});sandbox.teleport(420,1100);const before=sandbox.player;await sandbox.setQuality(q);if(JSON.stringify(before)!==JSON.stringify(sandbox.player))throw Error('Quality changed player');},quality);
   expect(await p.evaluate(()=>sandbox.trees)).toEqual(original);
   const geometry=await p.evaluate(()=>({quality:sandbox.quality,asset:sandbox.assetInfo,backing:sandbox.backing,collision:!sandbox.canOccupy(sandbox.trees[0].x,sandbox.trees[0].y),seam:sandbox.terrainProbe()}));
   expect(geometry.quality).toBe(quality);expect(geometry.asset.decodedMiB).toBeLessThan(32);expect(geometry.collision).toBe(true);expect(geometry.seam.mean).toBeLessThan(3);
   await gallery(p,quality);
   await p.setViewportSize({width:390,height:844});await p.waitForTimeout(500);
   const portrait=await p.evaluate(()=>sandbox.backing);expect(portrait.width).toBeGreaterThan(0);expect(portrait.height).toBeGreaterThan(portrait.width);
   await p.setViewportSize(viewport);await p.waitForTimeout(500);
   const render=await p.evaluate(()=>sandbox.render);expect(render.cacheEntries).toBeLessThanOrEqual(render.cacheLimit);
   console.log('PAWQUALITY '+JSON.stringify({quality,geometry,portrait,render}));
  }
  errors.push(...optimized.errors);
 }finally{await optimized.context.close()}
 expect(errors).toEqual([]);
});
