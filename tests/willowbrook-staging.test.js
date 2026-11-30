import test from 'node:test';
import assert from 'node:assert/strict';
import {maps} from '../src/data/willowbrook.js';
import {walkable} from '../src/engine/exploration.js';
import {advanceAmbient,discoveryPose,residentPose} from '../src/ui/willowbrook-staging.js';

test('Halo is visible west of the bush and walks around its collision tile from every approach',()=>{
 const village=maps.village;
 const shrub=village.art.find(item=>item.art==='shrub');
 const start=discoveryPose({},'emerge',false,0);
 assert.ok(start.x+.5<shrub.x);
 const [west,south,east]=[{x:43,y:13},{x:44,y:14},{x:45,y:13}];
 for (const lyra of [west,south,east]) {
  for (let i=0;i<=60;i++) {
   const pose=discoveryPose(lyra,'approach',true,i/60);
   assert.ok(walkable(village,Math.round(pose.x),Math.round(pose.y)),JSON.stringify(pose));
  }
  const end=discoveryPose(lyra,'approach',true,1);
  assert.ok(Math.hypot(lyra.x-end.x,lyra.y-end.y)<.6);
 }
});

test('resident strolls pause and stay within anchors, with Buck and Dock stationary',()=>{
 const ignored=['buck','dock'];
 for (const id of ['home','elder','village']) {
  for (const npc of maps[id].npcs.filter(npc=>!npc.object)) {
   const samples=Array.from({length:200},(_,i)=>residentPose(npc,i*100,true));
   if (ignored.includes(npc.id)) {
    assert.ok(samples.every(pose=>pose===npc));
    continue;
   }
   assert.ok(samples.some(pose=>pose.moving),npc.id);
   assert.ok(samples.filter(pose=>!pose.moving).length>145,npc.id);
   assert.ok(samples.every(pose=>Math.round(pose.x)===npc.x&&Math.round(pose.y)===npc.y),npc.id);
  }
 }
 const thimble=maps.village.npcs.find(npc=>npc.id==='thimble');
 const phase=10;
 const time=advanceAmbient(phase,16,'play',{dialogue:{}});
 assert.equal(time,phase);
 assert.equal(advanceAmbient(phase,16,'play',{chapterTitle:true}),phase);
 assert.equal(advanceAmbient(phase,16,'menu',{}),phase);
 assert.equal(advanceAmbient(phase,16,'play',{}),phase+16);
 assert.equal(residentPose(thimble,time,false).x,residentPose(thimble,phase,true).x);
 assert.equal(residentPose(thimble,time,false).moving,false);
});
