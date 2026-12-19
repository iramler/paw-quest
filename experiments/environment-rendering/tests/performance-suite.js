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
const variants=['baseline']; // Optimized phase adds matched confirmation cases.
async function setup(browser,info,variant,dpr,view=viewport){
 const context=await browser.newContext({baseURL:info.project.use.baseURL,viewport:view,deviceScaleFactor:dpr,reducedMotion:'reduce'});
 const page=await context.newPage();let errors=[];
 page.on('pageerror',e=>errors.push(String(e)));page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())});
 if(variant==='baseline')for(const file of ['assets','main','renderer','terrain']){
  const body=await readFile(new URL('./reference/'+file+'.js.txt',import.meta.url),'utf8');
  await page.route('**/experiments/environment-rendering/src/'+file+'.js',r=>r.fulfill({contentType:'application/javascript',body}));
 }
 await page.goto(base);await page.waitForFunction(()=>window.sandbox?.ready);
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
test('isolated environmental laboratory: controlled performance screening',async({browser,browserName},info)=>{
 test.setTimeout(240000);
 const results=[],errors=[];
 // Fixed pseudo-random order across runs, repeat in reverse order to balance drift.
 const order=[2,4,7,0,5,9,3,1,6,8];
 for(let rep=0;rep<2;rep++)for(const i of rep?[...order].reverse():order){
  const c=cases[i];
  for(const variant of variants){
   const {context,page,errors:err}=await setup(browser,info,variant,c.dpr);
   try{const result={variant,rep,condition:c,...await measure(page,c)};results.push(result);console.log('PAWPERF '+JSON.stringify({variant,rep,id:c.id,...result.summary,asset:result.asset,backing:result.backing}));errors.push(...err);}
   finally{await context.close()}
  }
 }
 const report={browserName,version:browser.version(),platform:os.platform(),cpu:os.cpus()[0]?.model,logicalCores:os.cpus().length,ramBytes:os.totalmem(),viewport,results,errors};
 await writeFile(info.outputPath('controlled-performance.json'),JSON.stringify(report));
 expect(errors).toEqual([]);
});
