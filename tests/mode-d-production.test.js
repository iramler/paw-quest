import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {maps,mirrorPosition} from '../src/data/willowbrook.js';
import {walkable} from '../src/engine/exploration.js';
import {findTarget,walkVillage} from '../src/engine/willowbrook.js';
import {modeDProps,modeDUrl} from '../src/ui/mode-d-ground.js';

test('production Mode D supplies art for every fixed map prop and the chest and spring variants',()=>{
  const props=new Set(Object.values(maps).flatMap(map=>map.art.map(prop=>prop.art)));
  for (const art of ['chest-open','spring-used','spring-dry']) props.add(art);
  for(const art of props) assert.ok(modeDProps.has(art)||art==='canoe',art);
  for(const art of modeDProps){
    const image=readFileSync(new URL(modeDUrl(art)));
    assert.equal(image.toString('ascii',8,12),'WEBP',art);
  }
});

test('mirror is clear of the bed with the original interaction and counter collision',()=>{
  const home=maps.home;
  const bed=home.art.find(a=>a.art==='bed'),mirror=home.art.find(a=>a.art==='mirror');
  assert.ok(bed.x+bed.w<mirror.x);
  assert.deepEqual(mirrorPosition,{x:3,y:1});
  assert.equal(findTarget({mapId:'home',x:3,y:2,facing:'up'}).id,'mirror');
  for(let x=8;x<=11;x++){
    for(let y=1;y<=2;y++) assert.equal(walkable(home,x,y),false);
    const at={mapId:'home',x,y:3,xp:0,steps:0,followers:[]};
    const step=walkVillage(at,'up');
    assert.equal(step.y,3);
    assert.equal(step.steps,0);
  }
  assert.equal(findTarget({mapId:'home',x:11,y:3,facing:'up'}).id,'kitchen');
});
