import assert from 'node:assert/strict';
import test from 'node:test';
import {maps} from '../src/data/willowbrook.js';
import {caveMaps,caveZone,caveSpring,caveSpringCheckpoint,caveTreasure} from '../src/data/gaunt-cave.js';
import {data,departedParty,route} from '../tools/simulate-trail.mjs';
import {directions,walkable} from '../src/engine/exploration.js';
import {findTarget,interactVillage,walkVillage,parseSave,serializeSave,changeDifficulty} from '../src/engine/willowbrook.js';
import {recordTravel,recoverAtSpring,springAppearance,finishEncounter} from '../src/engine/woodland.js';
import {explorationMusic} from '../src/data/music.js';

const legacy=()=>({...departedParty(42000,'normal'),mapId:'foothills',x:27,y:9,
  facing:'right',followers:[{id:'halo',x:25,y:9}],encounter:{zone:'woodland',steps:4,threshold:8}});
const travel=(state,dir)=>recordTravel(state,walkVillage(state,dir),data);
const save=state=>parseSave(serializeSave(state),data);
const act=state=>interactVillage(state,data);
const finish=state=>{
  while(state.dialogue)state=act(state);
  return state;
};
const recover=(state,id)=>recoverAtSpring(state,id);

test('a version 1 foothills save can use the cave entrance by step or interaction',()=>{
  const oldLanding=save({...legacy(),x:26});
  assert.equal(oldLanding.x,26);
  const prior=save(travel(oldLanding,'right').state);
  assert.equal(findTarget(prior).id,'cave_entrance');
  const entered=travel(prior,'right').state;
  assert.deepEqual(act(prior),walkVillage(prior,'right'));
  assert.deepEqual([entered.mapId,entered.x,entered.y],['cave_outer',1,10]);
  assert.deepEqual(entered.followers,[{id:'halo',x:1,y:10}]);
  assert.equal(entered.encounter.zone,caveZone);
  assert.equal(entered.encounter.steps,0);
  assert.equal(entered.party[0].level,1,'no level gate');
  assert.equal(explorationMusic(prior,maps.foothills),'forest');
  assert.equal(explorationMusic(entered,maps.cave_outer),'cave');
});

test('all cave boundary passages and local objects are reachable outside the guarded dais',()=>{
  for (const [id,map] of Object.entries(caveMaps)){
    assert.equal(map.zone,caveZone);
    assert.equal(new Set(map.tiles.map(row=>row.length)).size,1);
    const incoming=Object.values(maps).flatMap(m=>m.doors).find(d=>d.map===id);
    const spawn={mapId:id,x:incoming.toX,y:incoming.toY};
    for (const door of map.doors) assert.ok(route(spawn,[door.x,door.y]).length);
    for (const npc of map.npcs.filter(npc=>npc.id!=='captive_angel')){
      assert.equal(walkable(map,npc.x,npc.y),false);
      assert.ok(Object.values(directions).some(([dx,dy])=>{
        const target=[npc.x+dx,npc.y+dy];
        return walkable(map,...target)&&route(spawn,target).length>0;
      }),npc.id);
    }

  }
});

test('full route is reversible with follower and save support (both audio variants)',()=>{
  let state=travel(legacy(),'right').state;
  // A single regular step updates the counter, then the first internal door retains it.
  state=travel(state,'right').state;
  const counter=state.encounter;
  const moved=travel({...state,x:27,y:6},'right').state;
  assert.deepEqual(moved.encounter,counter);
  assert.deepEqual(moved.followers,[{id:'halo',x:1,y:11}]);
  for(const [mapId,x,y,dir,next] of [
    ['cave_central',17,1,'up','cave_treasure_room'],['cave_treasure_room',7,14,'down','cave_central'],
    ['cave_central',29,9,'right','cave_deep'],['cave_deep',32,16,'right','cave_recovery'],
    ['cave_recovery',14,6,'right','gaunt_room'],['gaunt_room',1,8,'left','cave_recovery'],
    ['cave_recovery',1,8,'left','cave_deep'],['cave_deep',1,9,'left','cave_central'],
    ['cave_central',1,11,'left','cave_outer'],['cave_outer',1,10,'left','foothills'],
  ]){
    state=save({...moved,mapId,x,y,followers:[{id:'halo',x,y}]});
    assert.deepEqual(state.encounter,counter);
    const step=travel(state,dir).state;
    assert.equal(step.mapId,next);
    assert.equal(explorationMusic(step,maps[next]),next==='gaunt_room'?'gaunt':next==='foothills'?'forest':'cave');
    if(next==='foothills') assert.equal(step.encounter.threshold,null);
    else assert.deepEqual(step.encounter,counter);
  }
});

test('regular encounters use the established group sizes, species and exact target marginals',()=>{
  const cases=[
    ['cave_outer',[0,60,40,0],{amber_slime:.45,cave_beetle:.55},64.8],
    ['cave_deep',[0,30,60,10],{amber_slime:.2,cave_beetle:.5,iron_beetle:.3},90.72],
  ];
  for(const [region,sizes,targets,xp] of cases){
    const {groups}=data.encounters[region];
    const sum=fn=>groups.reduce((n,group)=>n+group.weight*fn(group.enemies),0);
    assert.equal(sum(()=>1),100);
    assert.deepEqual([1,2,3,4].map(size=>sum(ids=>Number(ids.length===size))),sizes);
    assert.deepEqual([...new Set(groups.flatMap(g=>g.enemies))].sort(),Object.keys(targets).sort());
    for(const [id,target] of Object.entries(targets)) assert.equal(sum(ids=>ids.filter(x=>x===id).length)/sum(ids=>ids.length),target);
    assert.equal(sum(ids=>ids.reduce((n,id)=>n+data.enemies[id].xp,0))/100,xp);
  }
  let state=travel(legacy(),'right').state;
  state={...state,encounter:{...state.encounter,steps:0,threshold:1}};
  assert.ok(travel(state,'right').encounter);
  assert.equal(travel({...state,radiantUnlocked:true},'right').encounter,null);
  assert.equal(travel({...state,x:1,y:1},'left').encounter,null,'blocked movement');
  for(const [mapId,x,y] of [['cave_recovery',2,8],['gaunt_room',2,8]]){
    const next=travel({...state,mapId,x,y},'right');
    assert.equal(next.encounter,null);
    assert.deepEqual(next.state.encounter,state.encounter);
  }
});

test('optional Strength Stone raises Lyra ATK once and survives a save and defeat',()=>{
  const base={...travel(legacy(),'right').state,mapId:'cave_treasure_room',x:7,y:4};
  const adjacent={...base,facing:'right'};
  const rewarded=finish(act(adjacent));
  assert.equal(rewarded.party[0].stats.atk,base.party[0].stats.atk+2);
  assert.equal(rewarded.party[1].stats.atk,base.party[1].stats.atk);
  const reloaded=save(rewarded);
  assert.deepEqual(reloaded.treasures,[caveTreasure]);
  assert.equal(finish(act(reloaded)).party[0].stats.atk,rewarded.party[0].stats.atk);
  const defeated=finishEncounter(reloaded,{outcome:'defeat',party:reloaded.party,foes:[]});
  assert.deepEqual(defeated.treasures,[caveTreasure]);
  assert.equal(defeated.party[0].stats.atk,rewarded.party[0].stats.atk);
});

test('pre-boss spring obeys difficulty, per-zone uses, checkpoint and defeat reset',()=>{
  for(const difficulty of ['easy','normal','hard']){
    const entered=travel({...legacy(),difficulty},'right').state;
    const state={...entered,...caveSpringCheckpoint,facing:'up',followers:[{id:'halo',x:7,y:8}],
      party:entered.party.map(a=>({...a,hp:1,mp:0}))};
    const expected=recover(state,caveSpring);
    const activated=finish(act(state));
    assert.deepEqual(activated,expected);
    if(difficulty==='hard'){
      assert.deepEqual(activated,state);
      assert.equal(springAppearance(state,caveSpring),'spring-dry');
      continue;
    }
    assert.deepEqual(activated.checkpoint,caveSpringCheckpoint);
    for(const [index,hero] of activated.party.entries()){
      assert.equal(hero.hp,difficulty==='easy'?hero.stats.hp:Math.min(hero.stats.hp,state.party[index].hp+Math.ceil(hero.stats.hp/2)));
      assert.equal(hero.mp,difficulty==='easy'?hero.stats.mp:Math.ceil(hero.stats.mp/2));
    }
    const loaded=save(activated);
    assert.equal(springAppearance(loaded,caveSpring),difficulty==='normal'?'spring-used':'spring');
    assert.equal(springAppearance(loaded),'spring','woodland spring uses another key');
    const full=state.party.map(hero=>({...hero,hp:hero.stats.hp,mp:hero.stats.mp}));
    assert.equal(!!finish(act({...state,party:full})).springs[caveSpring],difficulty==='normal');
    const left=travel({...loaded,mapId:'cave_outer',x:1,y:10},'left').state;
    assert.deepEqual(left.springs,{});
    assert.equal(springAppearance(travel(left,'right').state,caveSpring),'spring');
    const defeated=finishEncounter({...loaded,mapId:'cave_deep'},{outcome:'defeat',party:loaded.party,foes:[]});
    assert.deepEqual(defeated.checkpoint,caveSpringCheckpoint);
    assert.equal(defeated.mapId,caveSpringCheckpoint.mapId);
    assert.equal(defeated.encounter.steps,0);
    assert.deepEqual(defeated.springs,{});
    assert.ok(defeated.party.every(hero=>hero.hp===hero.stats.hp&&hero.mp===hero.stats.mp));
    assert.equal(changeDifficulty({...left,mapId:'home'},'hard').checkpoint.mapId,'home');
  }
});

test('Gaunt guards the dais and a legacy arrival behind him can still reach his encounter',()=>{
  const state={...travel(legacy(),'right').state,mapId:'gaunt_room',x:11,y:8,facing:'right'};
  assert.equal(findTarget(state).id,'gaunt_confrontation');
  assert.equal(act(state).dialogue.next,'gaunt-intro');
  assert.deepEqual([walkVillage(state,'right').x,walkVillage(state,'right').y],[11,8]);
  const captiveSide=save({...state,x:15});
  assert.equal(findTarget(captiveSide).id,'captive_angel');
  assert.deepEqual(act(captiveSide).dialogue,act(state).dialogue);
  const migrated=save({...state,mapId:'cave_central',x:20,y:4});
  assert.ok(walkable(maps.cave_central,migrated.x,migrated.y));
  assert.deepEqual(migrated.party,state.party);
  const crossed=walkVillage({...state,radiantUnlocked:true},'right');
  assert.equal(crossed.x,12);
  assert.equal(state.radiantUnlocked,undefined);
  assert.equal(travel({...state,x:1},'left').state.mapId,'cave_recovery');
});
