import test from 'node:test';
import assert from 'node:assert/strict';
import {CollisionWorld,Navigator,RouteSearch,TapSequence,clientToWorld,NAV_DEFAULTS,smoothPath} from '../src/navigation.js';
import {labTrees,LAB_SPOTS,LAB_START} from '../src/navigation-lab.js';
import {readFileSync} from 'node:fs';
const world=(o=[],bounds={width:500,height:500})=>new CollisionWorld(bounds,o);
const route=(w,a,b,options={})=>{const s=new RouteSearch(w,a,b,options);while(!s.result)s.step(100);return s.result};
const a={x:50,y:50};
test('screen to world: CSS rect scaling, camera, zoom, independent of DPR',()=>{
 assert.deepEqual(clientToWorld({x:300,y:200},{left:100,top:50,width:400,height:300},{x:700,y:900},{width:800,height:600},2),{x:700,y:900});
 assert.deepEqual(clientToWorld({x:350,y:225},{left:100,top:50,width:400,height:300},{x:700,y:900},{width:800,height:600},2),{x:750,y:925});
});
test('double-tap immediately walks and only a nearby second tap runs',()=>{
 const q=new TapSequence();assert.equal(q.accept(a,100,'touch'),false);assert.equal(q.accept({x:55,y:55},200,'touch'),true);
 assert.equal(q.accept(a,300,'touch'),false);assert.equal(q.accept(a,700,'touch'),false);assert.equal(q.accept(a,750,'mouse'),false);
});
test('direct diagonal path, speed, running multiplier and no overshoot',()=>{
 const w=world(),n=new Navigator(w);let p={...a};n.request(p,{x:450,y:450});assert.equal(n.state,'walking');
 n.update(p,100);assert.ok(Math.abs(Math.hypot(p.x-a.x,p.y-a.y)-18)<1e-8);
 n.request(p,{x:430,y:60},{run:true});const prev={...p};n.update(p,100);assert.ok(Math.abs(Math.hypot(p.x-prev.x,p.y-prev.y)-18*NAV_DEFAULTS.runMultiplier)<1e-7);
 n.update(p,5000);assert.deepEqual(p,{x:430,y:60});assert.equal(n.state,'idle');
});
test('detour around trunk, swept collision and path smoothing',()=>{
 const w=world([{x:200,y:50,radius:30}]),b={x:350,y:50},r=route(w,a,b);
 assert.equal(r.status,'exact');assert.ok(r.path.length>2);assert.ok(r.path.length<r.raw.length);
 for(let i=1;i<r.path.length;i++)assert.ok(w.clear(r.path[i-1],r.path[i]));
 assert.equal(w.clear(a,b),false);
 const n=new Navigator(w);let p={...a};n.request(p,b,{run:true});
 for(let i=0;i<1000&&n.state!=='idle';i++){n.update(p,100);assert.ok(w.clear(p))}
 assert.deepEqual(p,b);
});
test('a diagonal crossing through touching obstacles cannot cut corners',()=>{
 const w=world([{x:150,y:100,radius:30},{x:100,y:150,radius:30}]);
 assert.equal(w.clear({x:100,y:100},{x:150,y:150}),false);
 const r=route(w,{x:100,y:100},{x:150,y:150});assert.equal(r.status,'exact');
 assert.ok(r.path.length>2);for(let i=1;i<r.path.length;i++)assert.ok(w.clear(r.path[i-1],r.path[i]));
});
test('blocked destination resolves nearby, outside bounds cannot pass',()=>{
 const w=world([{x:180,y:180,radius:45}]),b={x:180,y:180};const r=route(w,a,b);assert.equal(r.status,'nearby');assert.ok(w.clear(r.resolved));assert.ok(Math.hypot(r.resolved.x-b.x,r.resolved.y-b.y)<96);assert.equal(w.clear({x:0,y:0}),false);
});
test('sealed unreachable destination returns no route outside fallback distance',()=>{
 const obstacles=Array.from({length:32},(_,i)=>({x:250+130*Math.cos(i*Math.PI/16),y:250+130*Math.sin(i*Math.PI/16),radius:24}));
 const w=world(obstacles);const r=route(w,{x:30,y:30},{x:250,y:250});assert.equal(r.status,'unreachable');assert.deepEqual(r.path,[]);
});
test('redirection and cancel discard pending interaction; completion once within radius',()=>{
 const w=world(),n=new Navigator(w),p={...a};let count=0;const interaction={center:{x:200,y:200},radius:20,complete:()=>count++};
 n.request(p,interaction.center,{interaction});n.update(p,200);n.request(p,{x:100,y:50});n.update(p,5000);assert.equal(count,0);
 n.request(p,interaction.center,{interaction});n.cancel('manual');n.update(p,5000);assert.equal(count,0);
 n.request(p,interaction.center,{interaction});for(let i=0;i<100;i++)n.update(p,50);assert.equal(count,1);assert.ok(Math.hypot(p.x-200,p.y-200)<=20);
});
test('deterministic course: actual registered trunks, exact passage, canopy and long route',()=>{
 const manifest=Object.fromEntries(JSON.parse(readFileSync(new URL('../assets/manifest.json',import.meta.url))).trees.map(t=>[t.id,t]));
 const trees=labTrees(manifest),w=world(trees,{width:3072,height:2304});
 assert.deepEqual(labTrees(manifest),trees);assert.ok(w.clear(LAB_START));
 for(let [name,p] of Object.entries(LAB_SPOTS)){const r=route(w,LAB_START,p);assert.ok(['exact','nearby','unreachable'].includes(r.status));if(['open','passage','far','canopy','interaction'].includes(name))assert.equal(r.status,'exact',name);for(let i=1;i<r.path.length;i++)assert.ok(w.clear(r.path[i-1],r.path[i]),name)}
});
