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
