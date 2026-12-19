import {test,expect} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import os from 'node:os';
const viewport={width:862,height:303},deviceScaleFactor=2.625;
test('isolated environmental laboratory: repeated 120-second traversal',async({browser,browserName},info)=>{
 test.setTimeout(360000);
 const results=[],errors=[];
 for(let rep=0;rep<2;rep++){
  const context=await browser.newContext({baseURL:info.project.use.baseURL,viewport,deviceScaleFactor,reducedMotion:'reduce'});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(String(e)));
  try{
   await page.goto('/experiments/environment-rendering/?quality=balanced');
   await page.waitForFunction(()=>window.sandbox?.ready);
   await page.locator('#bench-traversal').click();
   await expect(page.locator('#bench-export')).toBeEnabled({timeout:150000});
   const run=await page.evaluate(()=>sandbox.deviceBenchmarkResults[0]);
   expect(run.protocol).toBe('paw-traversal-v1');
   expect(run.frames.at(-1).elapsedMS).toBeGreaterThanOrEqual(120000);
   expect(run.summary.forcedEvictions).toBeGreaterThan(0);
   results.push({rep,...run});
   console.log('PAWTRAVERSAL '+JSON.stringify({rep,quality:run.quality,summary:run.summary,phases:run.phases,viewport:run.viewport}));
  }finally{await context.close()}
  await writeFile(info.outputPath('traversal-raw.json'),JSON.stringify({browserName,version:browser.version(),platform:os.platform(),cpu:os.cpus()[0]?.model,logicalCores:os.cpus().length,viewport,deviceScaleFactor,results,errors}));
 }
 expect(errors).toEqual([]);
});

test('isolated environmental laboratory: fractional backing terrain boundaries',async({browser,browserName},info)=>{
 test.setTimeout(120000);
 const context=await browser.newContext({baseURL:info.project.use.baseURL,viewport,deviceScaleFactor,reducedMotion:'reduce'});
 const page=await context.newPage(),errors=[],results=[];
 page.on('pageerror',e=>errors.push(String(e)));
 try{
  await page.goto('/experiments/environment-rendering/?quality=balanced');await page.waitForFunction(()=>window.sandbox?.ready);
  await page.locator('#hud,#panel,#touch-pad').evaluateAll(es=>es.forEach(e=>e.style.visibility='hidden'));
  for(const quality of ['performance','balanced','high']){
   await page.evaluate(q=>sandbox.setQuality(q),quality);
   for(const [i,zoom] of [.72,.9,1.25].entries()){
    await page.evaluate(zoom=>{sandbox.setConfig({zoom});sandbox.teleport(1152.23,1152.37);sandbox.pause(true)},zoom);
    await page.waitForTimeout(350);
    const p=await page.evaluate(async ({zoom,i})=>{
     const canvas=document.querySelector('#scene'),sx=canvas.width/canvas.clientWidth*zoom,sy=canvas.height/canvas.clientHeight*zoom;
     return sandbox.seamComparison(sx,sy,[.17,.49,.83][i],[.63,.38,.91][i]);
    },{zoom,i});
    const {png,...stats}=p;results.push({quality,zoom,...stats});
    expect(p.registered.backgroundPixels).toBe(0);
    // Readback compares the real backing pixels to a contiguous reference,
    // rather than claiming exact cross-browser raster equivalence.
    expect(p.registered.seamMean).toBeLessThan(3);
    if(i===1){
     await writeFile(info.outputPath('seam-'+quality+'.png'),Buffer.from(png.split(',')[1],'base64'));
     await page.screenshot({path:info.outputPath('scene-'+quality+'.jpg'),type:'jpeg',quality:90,scale:'css'});
    }
   }
  }
  console.log('PAWSEAMS '+JSON.stringify({browserName,results}));
  await writeFile(info.outputPath('seam-metrics.json'),JSON.stringify({browserName,results,errors}));
  expect(errors).toEqual([]);
 }finally{await context.close()}
});
