import test from 'node:test';
import assert from 'node:assert/strict';
import {data as base} from '../tools/simulate-trail.mjs';
import {mapsForEdition,dataForEdition,withPlaytestProgression} from '../src/data/game-editions.js';
import {woodlandEdition as edition,rockyFoothillsId,beetleGuard} from '../src/data/woodland-phase1.js';
import {recordTravel,sampleGroup} from '../src/engine/woodland.js';

const maps=mapsForEdition(edition);
const chapter=dataForEdition(base,edition);
const data=withPlaytestProgression(chapter);
const quiet=['home','elder','village','ranger_encampment','hidden_hollow','beaver_workshop','gaunts_cave'];
const active=Object.keys(maps).filter(id=>!quiet.includes(id));

test('every current map explicitly quiet or keyed to a valid population',()=>{
  const species=new Set();
  for(const id of quiet)assert.equal(maps[id].region,undefined,id);
  for(const id of active){
    assert.equal(maps[id].region,id);
    const {groups,steps:[min,max],stepWeights}=data.encounters[id];
    assert.ok(min>0&&max>=min&&groups.length>0);
    if(stepWeights)assert.equal(stepWeights.length,max-min+1);
    const total=groups.reduce((n,g)=>n+g.weight,0);
    let start=0;
    for(const {enemies,weight} of groups){
      assert.ok(Number.isSafeInteger(weight)&&weight>0&&enemies.length);
      for(const enemy of enemies){
        assert.ok(data.enemies[enemy]?.regularXp>0,enemy);
        species.add(enemy);
      }
      assert.deepEqual(sampleGroup(groups,(start+.5)/total),enemies);
      assert.deepEqual(sampleGroup(groups,(start+weight-.5)/total),enemies);
      start+=weight;
    }
  }
  assert.deepEqual(species,new Set(Object.keys(base.enemies).filter(id=>!['angel','gaunt'].includes(id))));
  for(const map of Object.values(maps))for(const npc of map.npcs.filter(n=>n.guard)){
    const guard=data.encounters[npc.id];
    assert.ok(guard.scripted&&guard.enemies.every(id=>data.enemies[id]));
  }
});

function traveler(mapId,seed,main=false){
  const map=maps[mapId];
  for(const [y,row] of map.mainTrail.entries()){
    const x=row.findIndex((trail,x)=>trail===main&&!map.safe(x,y)&&'.g'.includes(map.tiles[y][x]));
    if(x>=0)return {mapId,x,y,edition,party:[{level:1}],steps:0,
      encounter:{zone:map.zone,seed,steps:0,threshold:null}};
  }
  throw Error('Missing terrain '+mapId+' '+main);
}

test('Foothills regular beetles survive nest completion and purification',()=>{
  const baseState=traveler(rockyFoothillsId,0);
  let beetles=0;
  for(let seed=0;seed<2000;seed++){
    const s={...baseState,encounter:{...baseState.encounter,seed,threshold:1}};
    const roll=extra=>recordTravel(s,{...s,steps:1,...extra},data).encounter;
    const group=roll({scriptedDefeats:[]});
    assert.equal(group.scripted,false);
    assert.deepEqual(roll({scriptedDefeats:[beetleGuard]}),group);
    assert.deepEqual(roll({radiantUnlocked:true}),group);
    if(group.enemies.some(id=>id.endsWith('_beetle')))beetles++;
  }
  assert.ok(beetles>720&&beetles<880,beetles);
  const {groups}=data.encounters[rockyFoothillsId];
  assert.deepEqual(groups.slice(0,base.encounters.upper.groups.length).map(g=>g.enemies),
    base.encounters.upper.groups.map(g=>g.enemies));
});

// Repeat eligible terrain to isolate distance from the route, speed, battle
// duration and AI. Omit battle RNG draws in both runs.
function count(id,config,radiantUnlocked,main){
  let s={...traveler(id,42000,main),radiantUnlocked},groups=0;
  for(let i=1;i<=20000;i++){
    const result=recordTravel(s,{...s,steps:i},config);
    s=result.state;
    if(result.encounter){
      groups++;
      s.encounter={zone:'woodland',seed:s.encounter.seed,steps:0,threshold:null};
    }
  }
  return groups;
}

test('seeded travel retains three quarters of original rate on both terrain types',()=>{
  for(const id of active)for(const main of [false,true]){
    const original=count(id,chapter,false,main),before=count(id,data,false,main);
    assert.equal(count(id,data,true,main),before);
    assert.ok(Math.abs(before/original-.75)<.03,[id,main,original,before].join());
    console.log(id,main?'trail':'side',original,before);
  }
});
