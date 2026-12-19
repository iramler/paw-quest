import test from 'node:test';
import assert from 'node:assert/strict';
import {RENDERER_VERSION,exportPayload,exportFilename,exportJSON,openHistory,benchmarkType} from '../src/benchmark-export.js';
const now=new Date('2026-12-19T21:30:45.123Z');
const run=(protocol)=>({protocol,rendererVersion:RENDERER_VERSION,frames:[{interval:11.2}]});
test('diagnostic export does not mingle with measured runs',()=>{
 const payload=exportPayload([run('paw-traversal-v1')],true,now);
 assert.equal(payload.diagnostic.kind,'export-check');
 assert.deepEqual(payload.runs,[]);
 assert.equal(exportFilename(payload),'paw-quest-diagnostic-terrain-streaming-v2-2026-12-19T21-30-45-123Z.json');
});
test('timestamped protocol filenames and complete raw runs',()=>{
 const short=run('paw-device-v1'),long=run('paw-traversal-v1');
 assert.equal(benchmarkType(short),'15s-test');
 assert.equal(benchmarkType(long),'120s-traversal');
 for(const r of [short,long]){
  const payload=exportPayload([r],false,now);
  assert.ok(exportFilename(payload).includes(benchmarkType(r)));
  assert.deepEqual(JSON.parse(exportJSON(payload)).runs,[r]);
 }
 assert.ok(exportFilename(exportPayload([short,long],false,now)).includes('mixed-tests'));
});
test('missing local database reports an error',async()=>{await assert.rejects(openHistory(null),/unavailable/)});
