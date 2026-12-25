import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
export function registerExportTests(){
test('benchmark export reliability: diagnostic, real run and reload',async({page})=>{
 test.setTimeout(90000);
 await page.goto('/experiments/environment-rendering/?quality=balanced');
 const control=id=>page.locator('#bench-'+id);
 await expect(control('diagnostic')).toBeEnabled();
 await control('diagnostic').click();
 await expect(control('summary')).toContainText('Diagnostic export selected');
 const [small]=await Promise.all([page.waitForEvent('download'),control('export').click()]);
 expect(small.suggestedFilename()).toMatch(/^paw-quest-diagnostic-terrain-streaming-v2-.*\.json$/);
 const diagnostic=JSON.parse(await readFile(await small.path(),'utf8'));
 expect(diagnostic.diagnostic.kind).toBe('export-check');expect(diagnostic.runs).toEqual([]);
 await expect(control('feedback')).toContainText('Download requested');
 // Test the file-share and clipboard contracts without invoking OS UI.
 await page.evaluate(()=>{
  window.testShares=[];window.testCopies=[];
  Object.defineProperty(navigator,'canShare',{configurable:true,value:({files})=>files[0].type==='application/json'});
  Object.defineProperty(navigator,'share',{configurable:true,value:async ({files})=>window.testShares.push({name:files[0].name,text:await files[0].text()})});
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async text=>window.testCopies.push(text)}});
 });
 await control('share').click();await expect(control('feedback')).toContainText('Share completed');
 const shares=await page.evaluate(()=>window.testShares);expect(shares[0].name).toContain('diagnostic');expect(JSON.parse(shares[0].text).diagnostic.kind).toBe('export-check');
 await control('copy').click();await expect(control('feedback')).toContainText('copied');
 expect(JSON.parse(await page.evaluate(()=>window.testCopies[0])).diagnostic.kind).toBe('export-check');
 await page.evaluate(()=>{
  Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false});
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async()=>{throw Error('denied')}}});
 });
 await control('share').click();await expect(control('feedback')).toContainText('not supported');
 await control('copy').click();await expect(control('manual')).toBeVisible();expect(JSON.parse(await control('manual').inputValue()).diagnostic.kind).toBe('export-check');
 await control('diagnostic').click();await expect(control('export')).toBeDisabled();
 await control('start').click();await expect(control('storage')).toContainText('Saved locally',{timeout:30000});
 await expect(control('summary')).toContainText('15s-test / balanced');
 const before=await page.evaluate(()=>sandbox.deviceBenchmarkResults);
 expect(before).toHaveLength(1);expect(before[0].rendererVersion).toBe('terrain-streaming-v2');expect(before[0].frames.length).toBeGreaterThan(0);
 await page.reload();await expect(control('storage')).toContainText('Restored 1');
 expect(await page.evaluate(()=>sandbox.deviceBenchmarkResults)).toEqual(before);
 const [saved]=await Promise.all([page.waitForEvent('download'),control('export').click()]);
 expect(saved.suggestedFilename()).toMatch(/^paw-quest-15s-test-terrain-streaming-v2-.*\.json$/);
 expect(JSON.parse(await readFile(await saved.path(),'utf8')).runs).toEqual(before);
 page.once('dialog',dialog=>dialog.dismiss());await control('clear').click();expect(await page.evaluate(()=>sandbox.deviceBenchmarkResults.length)).toBe(1);
 page.once('dialog',dialog=>dialog.accept());await control('clear').click();await expect(control('feedback')).toContainText('Results cleared');
 await page.reload();await expect(control('storage')).toContainText('Completed runs are stored');await expect(control('export')).toBeDisabled();
});

test('benchmark export reliability: multi-megabyte raw traversal storage',async({page})=>{
 await page.goto('/experiments/environment-rendering/?quality=balanced');
 await expect(page.locator('#bench-diagnostic')).toBeEnabled();
 // Clearly labeled storage fixture only, not measured benchmark evidence.
 const bytes=await page.evaluate(async()=>{
  const {openHistory,persistRun}=await import('/experiments/environment-rendering/src/benchmark-export.js');
  const db=await openHistory(),fixture={runId:'storage-fixture',schemaVersion:1,protocol:'paw-traversal-v1',rendererVersion:'terrain-streaming-v2',timestamp:new Date().toISOString(),quality:'balanced',summary:{fps:0,p95MS:0,p99MS:0,delayedFrames:0},frames:Array.from({length:11000},(_,i)=>({interval:0,elapsedMS:i,fixture:'x'.repeat(600)})),diagnosticFixture:true};
  await persistRun(db,fixture);db.close();return JSON.stringify(fixture).length;
 });
 expect(bytes).toBeGreaterThan(6*1024*1024);
 await page.reload();await expect(page.locator('#bench-storage')).toContainText('Restored 1');
 const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#bench-export').click()]);
 expect(download.suggestedFilename()).toMatch(/^paw-quest-120s-traversal-terrain-streaming-v2-.*\.json$/);
 const exported=JSON.parse(await readFile(await download.path(),'utf8'));
 expect(exported.runs[0].diagnosticFixture).toBe(true);expect(exported.runs[0].frames).toHaveLength(11000);
});

}
