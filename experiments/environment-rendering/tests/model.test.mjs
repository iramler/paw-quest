import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate,generateAnchors,assignSpecies,diagnostics,DEFAULTS} from '../src/vegetation.js';
import {WORLD,MANUAL,excluded,screenToWorld,worldToScreen,terrainAt,SPECIES} from '../src/world.js';
import {canOccupy,treeRect} from '../src/renderer.js';
const manifest=JSON.parse(readFileSync(new URL('../assets/manifest.json',import.meta.url)));
const m=Object.fromEntries(manifest.trees.map(t=>[t.id,t]));
test('asset manifest matches all approved species and world repeats',()=>{
 assert.deepEqual(manifest.trees.map(t=>t.id),SPECIES);assert.equal(manifest.logical_tile,48);
 for(let t of manifest.trees){assert.deepEqual(t.master_dimensions,[1280,1472]);assert.equal(t.layer_visible_pixel_differences,0);assert.equal(t.alpha_overlap_pixels,0);for(let f of Object.values(t.assets))assert.equal(readFileSync(new URL('../'+f.path,import.meta.url)).length,f.bytes)}
 assert.deepEqual(manifest.terrain.woodland_grass.world_repeat,[288,192]);assert.deepEqual(manifest.terrain.paving.world_repeat,[288,288]);
});
test('generation deterministic and spatial controls preserve exact anchors',()=>{
 const a=generate(DEFAULTS,m),b=generate(DEFAULTS,m),c=generate({...DEFAULTS,strength:0},m);
 assert.deepEqual(a,b);assert.notDeepEqual(a,generate({...DEFAULTS,seed:123},m));assert.deepEqual(a.map(t=>[t.x,t.y]),c.map(t=>[t.x,t.y]));
 assert.equal(a.filter(t=>t.manual).length,8);assert.deepEqual(a.filter(t=>t.manual).map(t=>t.id),MANUAL.map(t=>t.id));
 for(let t of a){assert.ok(t.x>0&&t.x<WORLD.width&&t.y>0&&t.y<WORLD.height);assert.ok(t.height>=m[t.species].visible_heights_px[0]&&t.height<=m[t.species].visible_heights_px[2]);if(!t.manual)assert.equal(excluded(t.x,t.y,13),false)}
 for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++)assert.ok(Math.hypot(a[i].x-a[j].x,a[i].y-a[j].y)>=58)
});
test('species weights and manual overrides, diversity and density',()=>{
 const a=generate({...DEFAULTS,weights:[1,0,0,0,0,0,0,0]},m),d=diagnostics(a);
 assert.ok(a.every(t=>t.manual||t.species==='oak'));assert.equal(d.shannon,0);assert.equal(d.expected,1);
 assert.ok(generate({...DEFAULTS,density:2},m).length>generate({...DEFAULTS,density:.5},m).length);
 assert.ok(diagnostics(generate(DEFAULTS,m)).shannon>1);
});
test('registration, coordinate transforms, collision and continuous mask',()=>{
 let t=generate(DEFAULTS,m)[0],a=m[t.species],r=treeRect(t,a);assert.ok(Math.abs(r.x+a.anchor[0]*t.scale-t.x)<1e-9);assert.ok(Math.abs(r.y+a.anchor[1]*t.scale-t.y)<1e-9);
 assert.equal(canOccupy(t.x,t.y,[t]),false);assert.equal(canOccupy(t.x+t.radius+12,t.y,[t]),true);
 let c={x:400,y:800},p=worldToScreen(360,710,c,1280,720,.72);let inv=screenToWorld(p.x,p.y,c,1280,720,.72);assert.ok(Math.abs(inv.x-360)<1e-9&&Math.abs(inv.y-710)<1e-9);
 for(let x=0;x<WORLD.width;x+=27){let a=terrainAt(x,900,DEFAULTS),b=terrainAt(x+.001,900,DEFAULTS);for(let k of Object.keys(a)){assert.ok(a[k]>=0&&a[k]<=1);assert.ok(Math.abs(a[k]-b[k])<.001)}}
});
test('same-species join rate increases across seeds under strong spatial fields',()=>{
 let base=[],high=[];
 for(let seed=1;seed<=25;seed++){let c={...DEFAULTS,seed},a=generateAnchors(c);base.push(diagnostics(assignSpecies({...c,strength:0},a,m)).bins[0].excess);high.push(diagnostics(assignSpecies({...c,strength:4},a,m)).bins[0].excess)}
 const avg=a=>a.reduce((s,v)=>s+v,0)/a.length;
 assert.ok(avg(high)>avg(base),JSON.stringify({low:avg(base),high:avg(high)}))
});

import {createHash} from 'node:crypto';
import {QUALITY,backingSize,partRect} from '../src/quality.js';
test('quality caps backing dimensions, pixels and native DPR without changing CSS world geometry',()=>{
 for(const q of Object.keys(QUALITY))for(const [w,h] of [[1180,720],[844,390],[390,844],[2560,1440],[5120,2880],[1,1]])for(const d of [1,1.5,2,3,4]){
  const b=backingSize(w,h,d,q),p=QUALITY[q];assert.ok(b.width*b.height<=p.maxPixels);assert.ok(b.width<=p.maxSide&&b.height<=p.maxSide);assert.ok(b.width<=w*Math.min(d,p.maxDPR)&&b.height<=h*Math.min(d,p.maxDPR));
  const point=worldToScreen(360,710,{x:400,y:800},w,h,.72);assert.ok(Math.abs(screenToWorld(point.x,point.y,{x:400,y:800},w,h,.72).x-360)<1e-9);
 }
});
test('atlas hashes, part source bounds and source-space registration across tiers',()=>{
 const rt=JSON.parse(readFileSync(new URL('../assets/runtime/manifest.json',import.meta.url)));
 assert.equal(createHash('sha256').update(readFileSync(new URL('../assets/manifest.json',import.meta.url))).digest('hex'),rt.source_manifest_sha256);
 for(const name of Object.keys(rt.packs.high)){
  const h=rt.packs.high[name],l=rt.packs.compact[name];assert.equal(Buffer.from(rt.occupancy[name],'base64').length,920);
  for(const pack of [h,l]){
   const buf=readFileSync(new URL('../'+pack.path,import.meta.url));assert.equal(buf.length,pack.bytes);assert.equal(createHash('sha256').update(buf).digest('hex'),pack.sha256);
   for(const [key,p] of Object.entries(pack.parts)){
    const [x,y,w,h]=p.source;assert.ok(x>=2&&y>=2&&x+w<=pack.dimensions[0]-2&&y+h<=pack.dimensions[1]-2);
    assert.deepEqual(p.rect,l.parts[key].rect);assert.deepEqual(partRect(p,{x:100,y:200},.4),partRect(l.parts[key],{x:100,y:200},.4));
   }
  }
 }
 for(const pack of Object.values(rt.packs))assert.ok(Object.values(pack).reduce((s,a)=>s+a.dimensions[0]*a.dimensions[1]*4,0)/2**20+1.9<32);
});

test('device benchmark cadence summaries count long intervals and handle empty input',async()=>{
 const {summarizeFrames}=await import('../src/benchmark.js');
 const m=summarizeFrames([16,16,16,52].map(interval=>({interval})));
 assert.equal(m.fps,40);assert.equal(m.medianMS,16);assert.equal(m.p95MS,52);
 assert.equal(m.delayedFrames,1);assert.equal(m.estimatedMissed60Hz,2);
 assert.equal(summarizeFrames([]).fps,null);
});

test('terrain prefetch prioritizes travel direction, protects visible chunks and bounds speculative targets',async()=>{
 const {chunkKeys,prefetchPlan}=await import('../src/terrain.js');
 const bounds={left:850,right:1712,top:1000,bottom:1303},cache=new Map();
 const vis=chunkKeys(bounds);
 const plan=prefetchPlan(bounds,{x:1100,y:1151.5},10,cache);
 assert.deepEqual(plan.visible,vis);
 assert.equal(plan.protect.size,vis.length);
 assert.ok(plan.desired.length+vis.length<=10);
 assert.ok(plan.desired.some(k=>k.startsWith('3,')));
 assert.ok(plan.desired.every(k=>!plan.protect.has(k)));
 assert.equal(prefetchPlan(bounds,{x:1100,y:1151.5},vis.length,cache).desired.length,0);
});
test('repeat traversal uses the same horizontal corridor and explicitly labels eviction phase',async()=>{
 const {TRAVERSAL,traversalPosition,traversalPhase}=await import('../src/benchmark.js');
 const leg=(TRAVERSAL.right-TRAVERSAL.left)/TRAVERSAL.speed;
 assert.equal(traversalPosition(0).x,TRAVERSAL.left);
 assert.ok(Math.abs(traversalPosition(leg).x-TRAVERSAL.right)<.001);
 assert.ok(Math.abs(traversalPosition(leg*2).x-TRAVERSAL.left)<.001);
 assert.equal(traversalPosition(1234).y,TRAVERSAL.y);
 assert.equal(traversalPhase(1),'cold');assert.equal(traversalPhase(40000),'repeated');assert.equal(traversalPhase(80000),'after-forced-eviction');
});
