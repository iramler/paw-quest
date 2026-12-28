import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {caveLines} from '../src/data/gaunt-cave-dialogue.js';
import {caveMaps,caveSpring,caveSpringCheckpoint,caveTreasure,caveZone,redesignedCaveArrival,redesignedCaveId} from '../src/data/gaunt-cave.js';
import {caveAreaAt,caveFlags,redesignedSpringCheckpoint,sawCave} from '../src/data/gaunt-cave-redesign.js';
import {chamberConfrontation,chamberRetry,finaleScenes} from '../src/data/chapter-finale.js';
import {dataForEdition,mapsForEdition,progressionKey} from '../src/data/game-editions.js';
import {explorationMusic,musicTracks} from '../src/data/music.js';
import {rockyFoothillsId,woodlandEdition as edition} from '../src/data/woodland-phase1.js';
import {decodeBattleContinuation,encodeBattleContinuation} from '../src/engine/battle-continuation.js';
import {commitPurification,finishStoryBattle} from '../src/engine/chapter-finale.js';
import {applyUpgrade} from '../src/engine/calculations.js';
import {canStep,directions,walkable} from '../src/engine/exploration.js';
import {findRoute} from '../src/engine/pathfinding.js';
import {advanceExplorationEvent} from '../src/engine/proximity-events.js';
import {beginEncounter,recordTravel,recoverAtSpring,releaseDeferredEncounter} from '../src/engine/woodland.js';
import {findTarget,interactVillage,mapForState,parseSave,serializeSave,walkVillage} from '../src/engine/willowbrook.js';
import {createBattleSession} from '../src/ui/battle-session.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';
import {data as originalData} from '../tools/simulate-trail.mjs';

const blueprint=JSON.parse(readFileSync(new URL('../design/woodland-redesign/gaunts_cave_design_draft2.json',import.meta.url)));
const data=dataForEdition(originalData,edition),maps=mapsForEdition(edition);
const cave=maps[redesignedCaveId];
const fixture=(key,level=5,options)=>woodlandPlaytestFixture(data,key,level,options);
const place=(state,x,y,facing='up')=>placeWoodlandPlaytest(state,redesignedCaveId,[x,y,facing]);
const reload=state=>parseSave(serializeSave(state),data,{edition});
const act=(state,choice)=>interactVillage(state,data,undefined,choice);
const position=({x,y})=>[x,y];
const textLines=lines=>lines.map(([speaker,text])=>[speaker,text]);
const move=(state,dir)=>recordTravel(state,walkVillage(state,dir),data);
const has=(state,flag)=>sawCave(state,caveFlags[flag]);

function stage(state){
  for(let i=0;state.scriptedEvent&&i<100;i++)state=advanceExplorationEvent(state,mapForState(state));
  assert.equal(state.scriptedEvent,undefined);
  return state;
}
function finish(state){
  for(let i=0;state.dialogue&&i<100;i++)state=act(state);
  assert.equal(state.dialogue,null);
  return state;
}
function travel(state,target){
  for(let attempt=0;String(position(state))!==String(target);attempt++){
    assert.ok(attempt<3,`Lost route to ${target}`);
    const route=findRoute(mapForState(state),state,[target]);
    assert.ok(route?.length,`No route to ${target}`);
    for(const dir of route){
      const result=move(state,dir);
      assert.equal(result.encounter,null);
      state=result.state;
      if(state.scriptedEvent){state=finish(stage(state));break;}
    }
  }
  return state;
}
const enterShrine=state=>stage(move(state,'right').state);

test('the 34 by 32 blueprint partitions the single cave and defines every blocking tile',()=>{
  assert.deepEqual(cave.caveLayout,blueprint.grid);
  assert.equal(cave.tiles.length,32);
  assert.ok(cave.tiles.every(row=>row.length===34));
  const occupied=new Set(Object.values(blueprint.blocking_objects).flat().map(String));
  for(const [y,row] of blueprint.grid.entries())for(const [x,area] of [...row].entries()){
    assert.equal(caveAreaAt(x,y),area);
    assert.equal(cave.tiles[y][x]==='#',area==='#'||occupied.has(String([x,y])));
  }
  assert.equal(cave.tiles.join('').replaceAll('#','').length,319);
  assert.equal(cave.elevations,undefined);
  for(const [key,x,y,dir,target] of [
    ['cave-inner',...blueprint.markers.living_area,'left','cave_belongings'],
    ['cave-spring',...blueprint.markers.spring_interact,'left',caveSpring],
    ['cave-shrine',...blueprint.markers.shrine_interact,'right','cave_shrine'],
    ['cave-cleansed',...blueprint.markers.post_gaunt_interact,'up','gaunt_confrontation'],
  ]){
    const state=place(fixture(key),x,y,dir);
    assert.equal(findTarget(state).id,target);
  }
  for(const key of ['cave-entrance','cave-cleansed']){
    const active=mapForState(fixture(key));
    for(const [y,row] of active.tiles.entries())for(let x=0;x<row.length;x++){
      if(walkable(active,x,y))assert.ok(findRoute(active,{x:12,y:30},[[x,y]]),`Disconnected at ${x},${y}`);
    }
  }
});

test('only approved boundary exits lead bidirectionally to the upper foothills and reset encounter travel',()=>{
  const start=placeWoodlandPlaytest(fixture('cave-entrance'),rockyFoothillsId,[36,28,'right']);
  const outdoor={...start,encounter:{zone:'woodland',seed:11,steps:6,threshold:8,trailQuarter:3}};
  const entrance=move(outdoor,'right');
  assert.deepEqual(position(entrance.state),redesignedCaveArrival);
  assert.equal(entrance.encounter,null);
  assert.deepEqual(entrance.state.encounter,{zone:caveZone,steps:0,threshold:null,seed:11});
  assert.equal(entrance.state.elevation,undefined);
  for(const x of [11,12,13]){
    const exit=move(place(entrance.state,x,30,'down'),'down').state;
    assert.deepEqual([exit.mapId,...position(exit),exit.elevation],[rockyFoothillsId,36,28,2]);
    assert.deepEqual(exit.encounter,{zone:'woodland',steps:0,threshold:null,seed:11});
  }
  assert.equal(maps.cave_outer,undefined);
  assert.equal(mapsForEdition().cave_outer,caveMaps.cave_outer);
  assert.equal(mapsForEdition().foothills.doors.find(d=>d.map==='cave_outer').toX,1);
  assert.notEqual(progressionKey('auto',{edition}),progressionKey('auto'));
  assert.notEqual(progressionKey('auto',{edition}),progressionKey('auto',{edition,development:true}));
});

test('arrival, cry and chamber cut every possible forward route while both optional branches precede the cry',()=>{
  const reachable=(blocked,target)=>findRoute(cave,{x:12,y:30},[target],{blocked:(x,y)=>blocked.some(point=>String(point)===String([x,y]))});
  const [arrival,spring,shrine,cry,boss]=cave.events;
  assert.equal(reachable(arrival.tiles,[12,25]),null);
  assert.ok(reachable(cry.tiles,blueprint.markers.spring_interact));
  assert.ok(reachable(cry.tiles,blueprint.markers.shrine_interact));
  assert.equal(reachable(cry.tiles,[18,11]),null);
  assert.equal(reachable(boss.tiles,[18,6]),null);
  assert.deepEqual(cry.tiles,[[17,13],[18,13],[19,13]]);
  assert.deepEqual(boss.tiles,[[17,10],[18,10],[19,10],[20,10],[21,10]]);
  for(const [event,start] of [[arrival,fixture('cave-entrance')],[cry,fixture('cave-cry')],[boss,fixture('cave-gaunt')]]){
    for(const [x,y] of event.tiles){
      if(!walkable(cave,x,y+1)||!canStep(cave,{x,y:y+1},x,y))continue;
      const state=move(place(start,x,y+1),'up').state;
      assert.equal(state.scriptedEvent.id,event.id);
      assert.throws(()=>serializeSave(state),/Finish the scene/);
      assert.equal(walkVillage(state,'up'),state);
      assert.ok(stage(state).dialogue);
    }
  }
  assert.ok(spring.tiles.length&&shrine.tiles.length);
});

test('arrival and cry commit only at completion, survive reload and allow a spring retreat',()=>{
  let state=fixture('cave-entrance');
  state=stage(move(move(state,'up').state,'up').state);
  assert.deepEqual(state.dialogue.lines,caveLines.arrival);
  assert.equal(has(state,'arrival'),false);
  state=reload(finish(state));
  assert.equal(has(state,'arrival'),true);
  state=move(move(state,'down').state,'up').state;
  assert.equal(state.scriptedEvent,undefined);
  state=travel(state,[18,14]);
  const cry=stage(move(state,'up').state);
  assert.deepEqual(textLines(cry.dialogue.lines),textLines(caveLines.cry));
  assert.equal(has(cry,'cry'),false);
  const settled=reload(finish(cry));
  assert.equal(has(settled,'cry'),true);
  assert.ok(findRoute(cave,settled,[blueprint.markers.spring_interact]));
  state=travel(settled,blueprint.markers.spring_interact);
  assert.equal(has(state,'spring'),true);
  assert.equal(state.springs[caveSpring],undefined);
  state=travel(state,[18,13]);
  assert.equal(state.dialogue,null);
});

test('the spring uses existing difficulty and checkpoint rules across the whole cave',()=>{
  for(const difficulty of ['easy','normal','hard']){
    const initial=fixture('cave-spring',5,{difficulty,resources:'low'});
    const arrived=stage(move(initial,'left').state);
    assert.deepEqual(arrived.dialogue.lines,caveLines.spring);
    assert.equal(has(arrived,'spring'),false);
    const near=finish(arrived);
    assert.equal(has(near,'spring'),true);
    assert.deepEqual(near.party,initial.party);
    const healed=recoverAtSpring(near,caveSpring);
    if(difficulty==='hard'){assert.equal(healed,near);continue;}
    assert.deepEqual(healed.checkpoint,redesignedSpringCheckpoint);
    for(const [i,hero] of healed.party.entries())for(const key of ['mp','hp']){
      const fraction=difficulty==='easy'?1:.5;
      assert.equal(hero[key],Math.min(hero.stats[key],initial.party[i][key]+Math.ceil(hero.stats[key]*fraction)));
    }
    const left=travel(healed,[10,19]);
    assert.equal(left.springs[caveSpring],difficulty==='normal'?true:undefined);
    assert.equal(reload(left).checkpoint.mapId,redesignedCaveId);
  }
});

test('shrine first discoveries, reduced glow revisit, Angel reactions and repeat inspection use distinct branches',()=>{
  let state=enterShrine(fixture('cave-shrine'));
  assert.deepEqual(state.dialogue.lines,caveLines.shrineEntry);
  assert.equal(has(state,'shrineBefore'),false);
  assert.throws(()=>serializeSave(state),/Finish the scene/);
  state=reload(finish(state));
  assert.equal(has(state,'shrineBefore'),true);
  assert.equal(has(state,'shrineAfter'),false);
  assert.deepEqual(act({...state,facing:'right'}).dialogue.lines,caveLines.shrineRepeat);
  state=travel(state,[23,20]);
  state=travel(state,[28,17]);
  const inspection=act({...state,facing:'right'});
  assert.deepEqual(inspection.dialogue.lines,caveLines.shrineInspectBefore);
  assert.equal(has(inspection,'inspectionBefore'),false);
  assert.equal(has(finish(inspection),'inspectionBefore'),true);
  for(const first of [false,true])for(const angel of [false,true]){
    const start=fixture(first?'cave-shrine-first-after':'cave-shrine-revisit');
    const arriving=enterShrine(angel?start:{...start,followers:start.followers.filter(f=>f.id!=='angel')});
    const lines=arriving.dialogue.lines;
    assert.equal(lines.some(([id])=>id==='angel'),angel);
    assert.equal(lines.some(line=>line[1].includes('glowing nearly as brightly')), !first);
    assert.equal(lines.some(line=>line[1].includes('who built it')), first);
    assert.deepEqual(lines.at(-1),['halo',
      'I wonder how Gaunt is feeling now. Maybe we should go back and talk to him before we leave.',
      undefined,{expression:'concerned'}]);
    const done={...start,woodland:{...start.woodland,flags:[...start.woodland.flags,caveFlags.gauntReflection]}};
    assert.deepEqual(enterShrine(done).dialogue.lines,
      enterShrine(start).dialogue.lines.slice(0,-1));
    assert.equal(has(arriving,'shrineAfter'),false);
    const completed=reload(finish(arriving));
    assert.equal(has(completed,'shrineAfter'),true);
    assert.equal(has(completed,'shrineBefore'),!first);
    assert.deepEqual(completed.treasures,start.treasures);
    assert.deepEqual(completed.party,start.party);
  }
});

test('Gaunt’s deliberate shrine dialogue requires both observations and remains available after completion',()=>{
  for(const before of [false,true])for(const after of [false,true]){
    const base=fixture('cave-cleansed');
    const flags=[...(before?[caveFlags.shrineBefore]:[]),...(after?[caveFlags.shrineAfter]:[])];
    const state=reload({...base,finale:'complete',woodland:{...base.woodland,flags}});
    const dialogue=act(state);
    assert.deepEqual(dialogue.dialogue.lines.slice(0,2).map(line=>line[2]),['gaunt-uneasy','gaunt-protect']);
    assert.deepEqual(dialogue.dialogue.lines.slice(2,2+finaleScenes.cleansed.length),finaleScenes.cleansed);
    assert.match(dialogue.dialogue.lines[3+finaleScenes.cleansed.length][1],/Whiskerpaw/);
    const repeat=act(reload(finish(dialogue)));
    assert.deepEqual(repeat.dialogue.lines,before&&after?[...caveLines.gauntShrine,...finaleScenes.cleansed]:finaleScenes.cleansed);
    assert.ok(findRoute(mapForState(state),state,[redesignedCaveArrival]));
    assert.equal(state.party.length,3);
    assert.equal(state.followers.length,2);
  }
});

test('automatic confrontation starts the canonical encounter, re-arms after defeat and stays disabled after purification',()=>{
  const entry=fixture('cave-gaunt');
  const intro=stage(move(entry,'up').state);
  assert.deepEqual(intro.dialogue.lines,chamberConfrontation);
  assert.equal(intro.dialogue.choice,undefined);
  const {startGaunt,...ready}=finish(intro);
  assert.equal(startGaunt,true);
  assert.deepEqual(position(reload(ready)),[18,11]);
  const battle=beginEncounter(ready,data.encounters.gaunt,data,{bossStory:true});
  const nearSpring={...battle.state,checkpoint:redesignedSpringCheckpoint};
  const returning=finish(finishStoryBattle(nearSpring,{...battle.battle,outcome:'defeat'}));
  assert.deepEqual(position(returning),[6,16]);
  assert.ok(returning.gauntAttempted);
  const retry=stage(move(travel(returning,[18,11]),'up').state);
  assert.deepEqual(retry.dialogue.lines,chamberRetry);
  const purified=commitPurification(ready,data,{hp:.5,mp:.25});
  assert.equal(purified.party[2].id,'angel');
  assert.equal(purified.party[2].level,purified.party[0].level);
  assert.deepEqual(purified.party[2].bonuses,{});
  assert.equal(move(travel(purified,[18,11]),'up').state.scriptedEvent,undefined);
  assert.equal(reload(purified).followers.at(-1).id,'angel');
});

test('every area remains free of ordinary battles, waiting encounters and treasure in both states',()=>{
  assert.equal(cave.region,undefined);
  assert.ok(cave.npcs.every(actor=>!actor.guard&&actor.id!==caveTreasure));
  for(const key of ['cave-entrance','cave-cleansed']){
    const state=fixture(key);
    for(const [x,y] of [[12,29],[17,21],[6,17],[27,18],[18,12],[19,7]]){
      const before=place(state,x,y);
      const next=move(before,'up');
      assert.equal(next.encounter,null);
      assert.deepEqual(next.state.encounter,before.encounter);
      assert.equal(releaseDeferredEncounter(next.state,data).encounter,null);
    }
  }
  assert.ok(caveMaps.cave_outer.region);
  assert.ok(caveMaps.cave_treasure_room.npcs.some(npc=>npc.id===caveTreasure));
});

test('all four synchronized recordings follow the approved area and purification matrix',()=>{
  for(const [y,row] of blueprint.grid.entries())for(const [x,area] of [...row].entries()){
    if(area==='#')continue;
    const state={edition,mapId:redesignedCaveId,x,y};
    assert.equal(explorationMusic(state,cave),'cave_'+blueprint.music_before[area]);
    assert.equal(explorationMusic({...state,radiantUnlocked:true},cave),'cave_'+blueprint.music_after[area]);
  }
  const tracks=['original','light','medium','high'].map(suffix=>musicTracks['cave_'+suffix]);
  assert.equal(new Set(tracks.map(track=>track.syncGroup)).size,1);
  assert.ok(tracks.every(track=>track.gapless));
  assert.equal(explorationMusic({mapId:'gaunt_room'},caveMaps.gaunt_room),'gaunt');
});

function legacy(mapId,x,y,state=fixture('cave-gaunt')){
  return {...state,mapId,x,y,checkpoint:caveSpringCheckpoint,springs:{[caveSpring]:true},
    woodland:{...state.woodland,flags:['rangers']},
    encounter:{zone:caveZone,steps:2,threshold:7,seed:47300}};
}

test('all legacy cave maps migrate deterministically and preserve earned upgrades, checkpoints, companions and playtime',()=>{
  for(const [id,x,y,landing] of [
    ['cave_outer',1,10,[12,30]],['cave_central',1,11,[15,22]],['cave_treasure_room',7,14,[15,22]],
    ['cave_deep',1,9,[18,16]],['cave_recovery',7,8,[6,16]],['gaunt_room',10,8,[18,14]],
  ]){
    const old=legacy(id,x,y);
    const migrated=reload(old);
    assert.deepEqual(position(migrated),landing);
    assert.deepEqual(migrated, reload(migrated));
    assert.deepEqual(migrated.checkpoint,redesignedSpringCheckpoint);
    assert.deepEqual(migrated.encounter,{zone:caveZone,steps:0,threshold:null,seed:47300});
    assert.deepEqual(migrated.springs,old.springs);
    assert.equal(has(migrated,'shrineBefore'),false);
    assert.equal(has(migrated,'shrineAfter'),false);
  }
  assert.deepEqual(position(reload(legacy('cave_outer',0,0))),[12,30]);
  assert.throws(()=>reload(legacy('cave_outer',-1,0)),/Invalid legacy cave position/);
  const outdoors=placeWoodlandPlaytest(fixture('cave-entrance'),rockyFoothillsId,[36,28,'right']);
  assert.deepEqual(reload({...outdoors,checkpoint:caveSpringCheckpoint}).checkpoint,redesignedSpringCheckpoint);
  const old=legacy('gaunt_room',10,8,fixture('cave-cleansed',7));
  const hero=applyUpgrade(old.party[0],data.characters.lyra,'atk','minor',data.balance);
  const after=reload({...old,finale:'complete',gauntAttempted:true,treasures:[...old.treasures,caveTreasure],
    party:[hero,...old.party.slice(1)],playtime:{totalMs:65000,completedChapters:{1:60000}}});
  assert.deepEqual(position(after),[18,6]);
  assert.equal(after.finale,'complete');
  assert.equal(after.radiantUnlocked,true);
  assert.equal(after.gauntAttempted,true);
  assert.equal(after.party[0].bonuses.atk,2);
  assert.deepEqual(after.party[2],old.party[2]);
  assert.deepEqual(after.temporaryCompanions,['angel']);
  assert.deepEqual(after.playtime,{totalMs:65000,completedChapters:{1:60000}});
  assert.throws(()=>parseSave(serializeSave(after),data),/different Paw Quest version/);
});

test('new and legacy suspended boss battles resume at the same commands and RNG, and legacy ordinary battles can finish',()=>{
  const modern=finish(stage(move(fixture('cave-gaunt'),'up').state));
  const {startGaunt,...active}=modern;
  const oldBoss={...legacy('gaunt_room',10,8),gauntAttempted:true};
  const regular=legacy('cave_deep',1,9);
  for(const [state,boss,encounter,expected] of [
    [active,true,data.encounters.gaunt,[18,6]],
    [oldBoss,true,data.encounters.gaunt,[18,6]],
    [regular,false,data.encounters.cave_deep.groups[0],[18,16]],
  ]){
    const begun=beginEncounter(state,encounter,data,{bossStory:boss});
    const session=createBattleSession({data,...begun});
    session.select('attack','command');
    const snapshot=session.snapshot();
    const envelope={game:begun.state,encounterId:boss?'gaunt':undefined,...snapshot};
    const restored=decodeBattleContinuation(encodeBattleContinuation(envelope),data,{edition});
    assert.deepEqual(position(restored.game),expected);
    assert.deepEqual(restored.selection,snapshot.selection);
    assert.deepEqual(restored.battle,snapshot.battle);
    assert.equal(restored.rng.snapshot(),snapshot.rngState);
    const resuspended=decodeBattleContinuation(encodeBattleContinuation({...envelope,
      game:restored.game,legacyCaveRegion:restored.legacyCaveRegion}),data,{edition});
    assert.deepEqual(resuspended.selection,snapshot.selection);
    if(!boss){
      assert.equal(restored.legacyCaveRegion,'cave_deep');
      assert.equal(finishStoryBattle(restored.game,{...restored.battle,outcome:'victory'}).mapId,redesignedCaveId);
    }
  }
});
