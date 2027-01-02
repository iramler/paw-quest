import assert from 'node:assert/strict';
import test from 'node:test';
import {redesignedCaveArrival,redesignedCaveId} from '../src/data/gaunt-cave.js';
import {mapsForEdition,dataForEdition} from '../src/data/game-editions.js';
import {beetleGuard,deepWoodlandId,gatheringId,mightstone,rockyFoothillsId,woodlandEdition as edition} from '../src/data/woodland-phase1.js';
import approved from '../src/data/woodland-phase3-layouts.js';
import lines from '../src/data/woodland-phase3-dialogue.js';
import {explorationMusic,musicTracks} from '../src/data/music.js';
import {canStep,directions,walkable} from '../src/engine/exploration.js';
import {elevationAt,placeAt} from '../src/engine/elevation.js';
import {findRoute} from '../src/engine/pathfinding.js';
import {planScriptedMovement,scriptedStep} from '../src/engine/scripted-movement.js';
import {advanceExplorationEvent,enterProximityEvent} from '../src/engine/proximity-events.js';
import {decodeBattleContinuation,encodeBattleContinuation} from '../src/engine/battle-continuation.js';
import {fleeChance} from '../src/engine/party-battle.js';
import {beginEncounter,finishEncounter,recordTravel,releaseDeferredEncounter} from '../src/engine/woodland.js';
import {dialogueChoices,findTarget,interactVillage,mapForState,parseSave,serializeSave,walkVillage} from '../src/engine/willowbrook.js';
import {battleFormation} from '../src/ui/battle-formation.js';
import {elevationLift} from '../src/ui/elevation-art.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';
import {data as legacyData} from '../tools/simulate-trail.mjs';

const data=dataForEdition(legacyData,edition), maps=mapsForEdition(edition);
const ready=(key='deep-first')=>woodlandPlaytestFixture(data,key);
const place=(map,x,y,facing='down',key)=>placeWoodlandPlaytest(ready(key),map,[x,y,facing]);
const step=(s,dir)=>recordTravel(s,walkVillage(s,dir),data);
const act=(s,selection)=>interactVillage(s,data,undefined,selection);
const reload=s=>parseSave(serializeSave(s),data,{edition});
const coords=({x,y})=>[x,y];
function settle(state){
  while(state.scriptedEvent)state=advanceExplorationEvent(state,mapForState(state));
  while(state.dialogue&&!dialogueChoices(state.dialogue))state=act(state);
  return state;
}

function reachable(map,start,exclude=[]){
  const rejected=new Set(exclude.map(String)), seen=new Set([String(start)]), queue=[start];
  for(const [x,y] of queue)for(const [dx,dy] of Object.values(directions)){
    const next=[x+dx,y+dy], key=String(next);
    if(seen.has(key)||rejected.has(key)||!canStep(map,{x,y},...next))continue;
    seen.add(key);queue.push(next);
  }
  return seen;
}

test('the approved new topologies stay connected with exact objects and portals',()=>{
  for(const [id,start,count] of [[deepWoodlandId,[4,0],780],[rockyFoothillsId,[0,19],613]]){
    const map=maps[id],source=approved[id];
    assert.deepEqual(map.terrain,source.rows);
    assert.equal(map.tiles.length,42);
    assert.ok(map.tiles.every(row=>row.length===source.zone.width));
    const expected=source.transitions.map(exit=>String(exit.local)).sort();
    const walkableEdges=map.tiles.flatMap((row,y)=>[...row].flatMap((_,x)=>
      (x===0||y===0||y===41||x===row.length-1)&&walkable(map,x,y)?[String([x,y])]:[]));
    assert.deepEqual(walkableEdges.sort(),expected);
    const open=reachable(map,start);
    assert.equal(open.size,count);
    assert.equal(findRoute(map,{x:start[0],y:start[1]},[source.transitions[1].local]).length,64);
    for(const item of source.objects.filter(item=>item.id!=='U2'))assert.ok(open.has(String(item.approach)),item.id);
    if(id===deepWoodlandId){
      assert.equal(reachable(map,start,source.trigger.tiles).has('49,19'),false);
      assert.equal(map.npcs.filter(point=>point.kind==='npc').length,0);
    }else{
      assert.deepEqual(map.elevations,source.elevation_rows);
      assert.deepEqual(map.slopes,source.slopes);
      assert.equal(open.has('18,38'),false);
      const cleared=mapForState({...place(id,0,19),scriptedDefeats:[beetleGuard]});
      assert.equal(reachable(cleared,start).size,629);
      assert.ok(reachable(cleared,start).has('18,38'));
    }
  }
});

test('three slopes allow both directions, cliffs block pathfinding, movement and interactions',()=>{
  const map=maps[rockyFoothillsId];
  for(const {a,b} of map.slopes){
    const low=place(rockyFoothillsId,...a,'right');
    const high=walkVillage(low,'right');
    assert.deepEqual(coords(high),b);
    assert.equal(high.elevation,low.elevation+1);
    assert.equal(walkVillage(high,'left').elevation,low.elevation);
    assert.deepEqual(findRoute(map,low,[b]),['right']);
    assert.deepEqual(findRoute(map,high,[a]),['left']);
    assert.ok(elevationLift(map,...b)>elevationLift(map,...a));
    const crossed=walkVillage(high,'right');
    assert.equal(crossed.followers[0].elevation,high.elevation);
    assert.deepEqual(reload(crossed).followers,crossed.followers);
  }
  const foreign={tiles:['gg','gg'],npcs:[{id:'cliff',name:'Cliff object',x:0,y:1}],
    elevations:[[3,3],[4,4]],slopes:[],doors:[],boundaries:[]};
  const below={x:1,y:0};
  assert.equal(canStep(foreign,below,1,1),false);
  assert.equal(canStep(foreign,{x:1,y:1},1,0),false);
  assert.equal(findRoute(foreign,below,[[1,1]]),null);
  const state=placeAt(foreign,{...place(rockyFoothillsId,0,19),facing:'down'},0,0);
  assert.equal(findTarget(state,{[rockyFoothillsId]:foreign}),undefined);
  foreign.slopes=[{a:[1,0],b:[1,1],bidirectional:false}];
  assert.deepEqual(findRoute(foreign,below,[[1,1]]),['down']);
  assert.equal(findRoute(foreign,{x:1,y:1},[[1,0]]),null);
  const event={id:'upper-only',activation:'on-enter',tiles:[[1,1,3]],variants:[{id:'test',eligible:()=>true,lines:[]}]};
  assert.equal(enterProximityEvent({...state,steps:1},{...state,x:1,y:1,steps:2},{...foreign,events:[event]}).scriptedEvent,undefined);
});

test('scripted NPCs use level edges and saves derive or validate authoritative height',()=>{
  const state=place(rockyFoothillsId,14,10,'right'),map=mapForState(state);
  const route=planScriptedMovement(state,map,[{actor:'halo',to:[16,10]}]);
  assert.equal(route.length,2);
  const moved=route.reduce((game,move)=>scriptedStep(game,map,move),state);
  assert.deepEqual(moved.followers[0],{id:'halo',x:16,y:10,elevation:1});
  assert.equal(reload(moved).followers[0].elevation,1);
  const raised=walkVillage(state,'right');
  assert.equal(reload(raised).elevation,1);
  assert.throws(()=>reload({...raised,elevation:0}),/Invalid Willowbrook save/);
  const {elevation,...implicit}=raised;
  assert.equal(reload(implicit).elevation,1);
});

test('a scripted resident traverses a legal slope and becomes a saved collision obstacle',()=>{
  const base=ready('billy-first');
  const map=maps[rockyFoothillsId];
  const state={...base,npcPositions:{[rockyFoothillsId]:{billy:{x:14,y:10,elevation:0}}}};
  const path=planScriptedMovement(state,map,[{actor:'billy',to:[16,10]}]);
  assert.equal(path.length,2);
  const moved=reload(path.reduce((next,instruction)=>scriptedStep(next,map,instruction),state));
  assert.deepEqual(moved.npcPositions[rockyFoothillsId].billy,{x:16,y:10,elevation:1});
  assert.equal(walkable(mapForState(moved),16,10),false);
  assert.equal(walkable(mapForState(moved),11,18),true);
  assert.throws(()=>reload({...state,npcPositions:{[rockyFoothillsId]:{billy:{x:14,y:10,elevation:1}}}}),/Invalid NPC/);
});

test('T9, T10 and T11 connect in both directions and Robert is required',()=>{
  const t9=place(gatheringId,26,36,'down');
  const deep=step(t9,'down').state;
  assert.equal(deep.mapId,deepWoodlandId);
  assert.deepEqual(coords(deep),[4,1]);
  assert.deepEqual(coords(step(deep,'up').state),[26,36]);
  const t10=place(deepWoodlandId,48,19,'right');
  const rocky=step(t10,'right').state;
  assert.deepEqual([rocky.mapId,...coords(rocky),rocky.elevation],[rockyFoothillsId,1,19,0]);
  assert.equal(step(rocky,'left').state.mapId,deepWoodlandId);
  const locked=ready('cave-locked');
  assert.match(walkVillage(locked,'right').dialogue.lines[0][1],/Ask the rangers/);
  for(const [x,y,dir] of [[35,28,'right'],[35,27,'right'],[36,26,'down']]){
    assert.equal(step(place(rockyFoothillsId,x,y,dir),dir).state.mapId,redesignedCaveId);
    const lockedApproach=place(rockyFoothillsId,x,y,dir,'cave-locked');
    assert.match(walkVillage(lockedApproach,dir).dialogue.lines[0][1],/Ask the rangers/);
  }
  const t11=place(rockyFoothillsId,36,28,'right');
  const cave=step(t11,'right').state;
  assert.equal(cave.mapId,redesignedCaveId);
  assert.equal(cave.elevation,undefined);
  assert.deepEqual(coords(cave),redesignedCaveArrival);
  assert.equal(cave.encounter.zone,'gaunts_cave');
  const outside=step(cave,'down').state;
  assert.deepEqual([outside.mapId,...coords(outside),outside.elevation],[rockyFoothillsId,36,28,2]);
  assert.equal(maps.cave_central,undefined);
  assert.equal(mapsForEdition().cave_outer.doors[0].map,'foothills');
});

test('deep scenes complete independently, retain earned encounter credit and defer a due roll safely',()=>{
  const start=ready(), encounter={zone:'woodland',seed:42,steps:7,threshold:8,trailQuarter:3};
  const triggered=step({...start,encounter},'down');
  assert.equal(triggered.encounter,null);
  assert.equal(triggered.state.encounter.deferred,'deep_woodland');
  assert.equal(triggered.state.scriptedEvent.scene,'unease');
  assert.throws(()=>serializeSave(triggered.state),/Finish the scene/);
  const first=reload(settle(triggered.state));
  assert.deepEqual(reload({...first,encounter:{...first.encounter,deferred:'upper'}}),first);
  assert.ok(first.woodland.flags.includes('deep-woodland-first'));
  const a=releaseDeferredEncounter(first,data), b=releaseDeferredEncounter(reload(first),data);
  assert.deepEqual(a,b);
  assert.ok(a.encounter.enemies.length);
  assert.equal(a.state.encounter.deferred,undefined);
  const arrival=ready('deep-return'), after=step(arrival,'up').state;
  assert.equal(after.scriptedEvent.scene,'homeward');
  const completed=reload(settle(after));
  assert.ok(completed.woodland.flags.includes('deep-woodland-return'));
  assert.equal(completed.party[0].hp,arrival.party[0].hp);
  assert.deepEqual(completed.springs,arrival.springs);
  assert.equal(walkVillage({...completed,x:11,y:11},'up').scriptedEvent,undefined);
  const noAngel={...arrival,followers:arrival.followers.filter(f=>f.id!=='angel')};
  assert.equal(walkVillage(noAngel,'up').scriptedEvent,undefined);
  const notDue=step({...start,encounter:{...encounter,steps:2,trailQuarter:1}},'down');
  assert.ok(notDue.state.scriptedEvent);
  assert.equal(notDue.state.encounter.trailQuarter,2);
  assert.equal(notDue.state.encounter.deferred,undefined);
});

test('damaged trees use one saved history and Deep Woodland berries remain one-time',()=>{
  const one=ready('deep-damaged'), opened=act(one);
  assert.deepEqual(opened.dialogue.lines,lines.damagedFirst);
  const examined=reload(settle(opened));
  assert.deepEqual(act(examined).dialogue.lines,lines.damagedRepeat);
  const after=place(deepWoodlandId,24,6,'up','deep-return');
  assert.deepEqual(act(after).dialogue.lines,lines.damagedAfter);
  assert.deepEqual(act(reload(settle(act(after)))).dialogue.lines,lines.damagedAfterRepeat);
  assert.deepEqual(act({...after,woodland:examined.woodland}).dialogue.lines,lines.damagedAfterRepeat);
  const berry=place(deepWoodlandId,15,32,'down');
  assert.ok(reload(settle(act(berry))).woodland.harvested.includes('B12'));
});

test('Billy records what was actually said and responds correctly after purification',()=>{
  const unaware=ready('billy-first'), aware=ready('billy-bridge');
  assert.equal(act(unaware).dialogue.lines.length,lines.billyFirst.length-2);
  assert.deepEqual(act(aware).dialogue.lines,lines.billyFirst);
  const met=reload(settle(act(aware)));
  assert.deepEqual(act(met).dialogue.lines,lines.billyRepeat);
  assert.ok(met.woodland.flags.includes('billy-bridge'));
  const familiar=ready('billy-return');
  assert.deepEqual(act(familiar).dialogue.lines,lines.billyKnown);
  const homeward=place(rockyFoothillsId,11,19,'up','overlook-new');
  assert.equal(act(homeward).dialogue.lines.length,lines.billyNew.length-2);
  const beavers={...homeward,woodland:{...homeward.woodland,flags:['beaver-workshop-reunion']}};
  assert.deepEqual(act(beavers).dialogue.lines,lines.billyNew);
  const newMeeting=reload(settle(act(beavers)));
  assert.deepEqual(act(newMeeting).dialogue.lines,lines.billyAfter.slice(0,2));
  assert.deepEqual(act(settle(act(homeward))).dialogue.lines,[lines.billyAfter[0],lines.billyAfter[2]]);
});

test('the scenic overlook supports all five states without automatic dialogue or rewards',()=>{
  const first=ready('overlook-first');
  assert.deepEqual(act(first).dialogue.lines,lines.overlookFirst);
  assert.deepEqual(act(reload(settle(act(first)))).dialogue.lines,lines.overlookRepeat);
  for(const [key,name] of [['overlook-return','overlookKnown'],['overlook-new','overlookNew']]){
    const after=reload(ready(key));
    assert.deepEqual(act(after).dialogue.lines,lines[name]);
    const done=reload(settle(act(after)));
    assert.deepEqual(act(done).dialogue.lines,lines.overlookAfterRepeat);
    assert.deepEqual(done.party,after.party);
    assert.equal(done.quest,after.quest);
    const incomplete=act({...after,followers:[]});
    assert.deepEqual(incomplete.dialogue.lines,lines.overlookAfterRepeat);
    assert.ok(!settle(incomplete).woodland.flags.includes('scenic-overlook-after'));
  }
});

test('the five-enemy nest is deliberate and restorable, defeat preserves it, and Mightstone awards just once',()=>{
  const initial=ready('beetle-nest'), seen=settle(act(initial));
  assert.deepEqual(dialogueChoices(seen.dialogue),['Approach the nest','Step back']);
  assert.equal(act(seen,1).startGuard,undefined);
  assert.equal(act(seen,0).startGuard,beetleGuard);
  const live=beginEncounter({...initial,encounter:{...initial.encounter,seed:51}},data.encounters[beetleGuard],data);
  assert.equal(fleeChance(live.battle,data),data.balance.flee[initial.difficulty][0]);
  assert.deepEqual(live.battle.foes.map(foe=>foe.definition),approved[rockyFoothillsId].objects.find(item=>item.id==='M2').enemies);
  const selection={phase:'command',active:'lyra',actions:[],observed:[]};
  const raw=encodeBattleContinuation({game:live.state,guardId:beetleGuard,encounterId:beetleGuard,
    battle:live.battle,selection,rngState:live.rng.snapshot()});
  const restored=decodeBattleContinuation(raw,data,{edition});
  assert.deepEqual(restored.battle,live.battle);
  assert.equal(restored.rng(),live.rng());
  const oldGroup=['iron_beetle',...Array(4).fill('cave_beetle')];
  const oldBattle=beginEncounter(initial,{...data.encounters[beetleGuard],enemies:oldGroup},data);
  const oldRaw=encodeBattleContinuation({game:oldBattle.state,guardId:beetleGuard,encounterId:beetleGuard,
    battle:oldBattle.battle,selection,rngState:oldBattle.rng.snapshot()});
  assert.deepEqual(decodeBattleContinuation(oldRaw,data,{edition}).battle.foes.map(foe=>foe.definition),oldGroup);
  const defeated=finishEncounter(live.state,{...live.battle,outcome:'defeat'},beetleGuard);
  assert.deepEqual(defeated.scriptedDefeats,[]);
  assert.equal(reload(defeated).elevation,undefined);
  const won=finishEncounter(live.state,{...live.battle,outcome:'victory'},beetleGuard);
  const approach=placeAt(maps[rockyFoothillsId],{...won,facing:'down'},18,38);
  const collected=reload(settle(act(approach)));
  assert.ok(collected.treasures.includes(mightstone));
  assert.equal(collected.party[0].stats.atk,won.party[0].stats.atk+2);
  assert.deepEqual(act(collected).dialogue.lines,lines.quartz);
  assert.deepEqual(settle(act(collected)).party,collected.party);
  assert.throws(()=>reload({...collected,scriptedDefeats:[]}),/Mightstone/);
  assert.ok(!settle(act(ready('beetle-nest'))).treasures.includes(mightstone));
});

test('the five combatants each have a distinct, on-screen target in desktop and landscape',()=>{
  const {battle}=beginEncounter(ready('beetle-nest'),data.encounters[beetleGuard],data);
  const parts={lyra:{width:.8,height:1.1,float:0},halo:{width:.8,height:.7,float:.35},
    iron_beetle:{width:1.03,height:.86,float:0},cave_beetle:{width:.95,height:.64,float:0}};
  for(const [width,height,menuWidth,header] of [[1280,640,220,48],[568,300,116,40],[844,365,140,44]]){
    const enemies=battleFormation(battle,parts,{width,height,sideInset:5,menuWidth,header}).spots
      .filter(spot=>spot.side==='enemy');
    assert.equal(enemies.length,5);
    assert.equal(new Set(enemies.map(spot=>spot.id)).size,5);
    for(const spot of enemies)assert.ok(spot.x>=spot.hitWidth/2&&spot.hitTop>=header&&spot.hitTop+spot.hitHeight<=height);
  }
});

test('outdoor redesign music selects phase-specific arrangements and never assigns High Corruption',()=>{
  for(const id of Object.keys(approved)){
    const state={edition,mapId:id};
    const key=id===deepWoodlandId?'woodland_light':'woodland_medium';
    assert.equal(explorationMusic(state,maps[id]),key);
    assert.equal(explorationMusic({...state,radiantUnlocked:true},maps[id]),'woodland_original');
    assert.equal(musicTracks[key].syncGroup,musicTracks.woodland_original.syncGroup);
  }
  assert.equal(explorationMusic({edition,mapId:gatheringId},maps[gatheringId]),'woodland_original');
  assert.equal(musicTracks.woodland_high.gapless,true);
  assert.equal(explorationMusic({mapId:'foothills'},mapsForEdition().foothills),'forest');
});

test('each Deep Woodland crossing stages both ways and persists only its own scene',()=>{
  for(const [key,scene,flag] of [['deep-first','unease','deep-woodland-first'],['deep-return','homeward','deep-woodland-return']]){
    for(const x of [9,10,11,12,13])for(const [y,dir] of [[9,'down'],[11,'up']]){
      const from=reload(place(deepWoodlandId,x,y,dir,key));
      const entered=step(from,dir).state;
      assert.equal(entered.scriptedEvent?.scene,scene);
      const done=reload(settle(entered));
      assert.ok(done.woodland.flags.includes(flag));
      assert.equal(step({...done,x,y},dir).state.scriptedEvent,undefined);
    }
  }
});
