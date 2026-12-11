import assert from 'node:assert/strict';
import test from 'node:test';
import {mapsForEdition,dataForEdition} from '../src/data/game-editions.js';
import {entranceId,brooksideId,encampmentId,gatheringId,hollowId,hollowSpring,workshopId,woodlandEdition} from '../src/data/woodland-phase1.js';
import approved from '../src/data/woodland-phase2-layouts.js';
import gathering from '../src/data/gathering-grounds-dialogue.js';
import hollow from '../src/data/hidden-hollow-dialogue.js';
import beavers from '../src/data/beaver-workshop-dialogue.js';
import {directions,walkable} from '../src/engine/exploration.js';
import {findRoute} from '../src/engine/pathfinding.js';
import {planScriptedMovement,scriptedStep} from '../src/engine/scripted-movement.js';
import {advanceExplorationEvent,enterProximityEvent,startExplorationEvent} from '../src/engine/proximity-events.js';
import {findTarget,interactVillage,mapForState,serializeSave,parseSave,walkVillage} from '../src/engine/willowbrook.js';
import {beginEncounter,finishEncounter,recordTravel,springAppearance} from '../src/engine/woodland.js';
import {woodlandObjective} from '../src/engine/woodland-phase1.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';
import {data as legacyData} from '../tools/simulate-trail.mjs';

const edition=woodlandEdition, data=dataForEdition(legacyData,edition), maps=mapsForEdition(edition);
const ready=(key='entrance')=>woodlandPlaytestFixture(data,key,1);
const placed=(id,coordinates,key='entrance')=>placeWoodlandPlaytest(ready(key),id,coordinates);
const reload=state=>parseSave(serializeSave(state),data,{edition});
const interact=state=>interactVillage(state,data);
const position=({mapId,x,y})=>[mapId,x,y];
const tiles=map=>map.tiles.flatMap((row,y)=>Array.from(row,(_,x)=>[x,y]));
const coords=({x,y})=>[x,y];
const text=state=>state.dialogue.lines.map(line=>line[1]).join(' ');
function finish(state) {
  while(state.dialogue)state=interact(state);
  return state;
}
function viewObject(state,id) {
  const map=mapForState(state);
  const point=[...map.npcs,...map.inspections].find(point=>point.id===id);
  assert.ok(point);
  const [x,y]=point.interactionTile;
  const footprints=point.footprint??[[point.x,point.y]];
  const facing=Object.keys(directions).find(dir=>
    footprints.some(([px,py])=>directions[dir][0]===px-x&&directions[dir][1]===py-y))??'down';
  return {...state,x,y,facing};
}
function travel(state,dir) {
  return recordTravel(state,walkVillage(state,dir),data);
}
function stage(state,map=mapForState(state)) {
  assert.ok(state.scriptedEvent);
  const limit=state.scriptedEvent.steps.length+1;
  for(let i=0;i<limit&&state.scriptedEvent;i++){
    state=advanceExplorationEvent(state,map);
  }
  assert.equal(state.scriptedEvent,undefined);
  return state;
}
function flood(map,start,excluded=[]) {
  const key=point=>point.join(',');
  const seen=new Set([key(start)]), rejected=new Set(excluded.map(key)), queue=[start];
  for(const [x,y] of queue){
    for(const [dx,dy] of Object.values(directions)){
      const next=[x+dx,y+dy];
      if(seen.has(key(next))||rejected.has(key(next))||!walkable(map,...next))continue;
      seen.add(key(next));queue.push(next);
    }
  }
  return seen;
}

test('approved terrain, reachable areas, exact boundary anchors and all approach points',()=>{
  for(const [id,w,h,count,entrance] of [
    [gatheringId,40,38,777,[13,0]],[hollowId,22,18,98,[11,0]],[workshopId,24,24,107,[0,13]],
  ]){
    const map=maps[id];
    assert.deepEqual(map.terrain,approved[id].rows);
    assert.equal(map.tiles.length,h);
    assert.ok(map.tiles.every(row=>row.length===w));
    const reachable=flood(map,entrance);
    const open=tiles(map).filter(point=>walkable(map,...point));
    assert.equal(open.length,count,id);
    assert.equal(reachable.size,count,id);
    const edges=open.filter(([x,y])=>x===0||y===0||x===w-1||y===h-1);
    const anchors=approved[id].transitions.filter(point=>point.enabled!==false).map(point=>point.local);
    assert.deepEqual(edges.map(String).sort(),anchors.map(String).sort());
    for(const item of approved[id].objects.filter(point=>point.approach)){
      assert.ok(reachable.has(String(item.approach)),item.name);
    }
    for(const point of [...map.npcs,...map.inspections]){
      assert.ok(findTarget(viewObject(placed(id,entrance),point.id)),point.id);
    }
  }
  assert.equal(maps[gatheringId].npcs.filter(point=>point.kind==='berry').length,3);
  assert.equal(maps[gatheringId].npcs.some(point=>!point.object),false);
  assert.equal(maps[hollowId].npcs.filter(point=>point.kind==='berry').length,1);
  assert.equal(maps[hollowId].npcs.filter(point=>point.kind==='spring').length,1);
  assert.equal(maps[workshopId].npcs.filter(point=>!point.object).length,2);
});

test('T4 through T8 work both ways and preserve woodland accounting',()=>{
  const counter={zone:'woodland',steps:7,threshold:8,seed:23,trailQuarter:3};
  for(const [from,spot,direction,to,arrival,reverse] of [
    [entranceId,[46,30,'right'],'right',gatheringId,[1,6],'left'],
    [encampmentId,[13,22,'down'],'down',gatheringId,[13,1],'up'],
    [brooksideId,[46,20,'right'],'right',gatheringId,[1,30],'left'],
    [gatheringId,[11,36,'down'],'down',hollowId,[11,1],'up'],
    [gatheringId,[38,13,'right'],'right',workshopId,[1,13],'left'],
  ]){
    const origin={...placed(from,spot),encounter:counter,springs:{[hollowSpring]:true}};
    const forward=travel(origin,direction);
    assert.equal(forward.encounter,null);
    assert.deepEqual(position(forward.state),[to,...arrival]);
    assert.deepEqual(forward.state.encounter,counter);
    assert.deepEqual(forward.state.springs,origin.springs);
    assert.equal(forward.state.scriptedEvent,undefined);
    assert.deepEqual(forward.state.checkpoint,origin.checkpoint);
    const back=travel(reload(forward.state),reverse);
    assert.equal(back.encounter,null);
    assert.deepEqual(position(back.state),[from,...spot.slice(0,2)]);
    assert.deepEqual(back.state.encounter,counter);
    assert.deepEqual(back.state.springs,origin.springs);
  }
});

test('Deep Woodland remains a safe boundary and only completed deck is walkable at the workshop',()=>{
  const start=placed(gatheringId,[26,36,'down']);
  const blocked=walkVillage(start,'down');
  assert.match(text(blocked),/Deep Woodland/);
  assert.deepEqual(position(blocked),position(start));
  assert.deepEqual(position(walkVillage(finish(blocked),'up')),[gatheringId,26,35]);
  for(const fixture of ['workshop-first','workshop-purified-known','workshop-complete']){
    const state=placed(workshopId,[14,13,'right'],fixture);
    assert.equal(text(interact(state)),maps[workshopId].inspections[0].narration);
    const deck=walkVillage(state,'right');
    assert.equal(deck.x,15);
    assert.equal(walkVillage(deck,'right').x,15);
    assert.equal(walkable(maps[workshopId],18,13),false);
    assert.ok(!maps[workshopId].doors.some(door=>door.id==='T12'));
  }
});

test('Gathering Grounds can roll an encounter and both new safe maps freeze encounters and recovery',()=>{
  const encounter={zone:'woodland',steps:7,threshold:8,seed:23,trailQuarter:3};
  const gatheringState={...placed(gatheringId,[13,2,'down']),encounter};
  assert.ok(travel(gatheringState,'down').encounter?.enemies.length);
  for(const [id,coordinates,direction] of [[hollowId,[11,1,'down'],'down'],[workshopId,[1,13,'right'],'right']]){
    const initial=placed(id,coordinates);
    const state={...initial,encounter,springs:{[hollowSpring]:true},
      party:initial.party.map(actor=>({...actor,hp:actor.hp-1}))};
    const next=travel(state,direction);
    assert.equal(next.encounter,null);
    assert.deepEqual(next.state.encounter,encounter);
    assert.deepEqual(next.state.party,state.party);
    assert.deepEqual(next.state.springs,state.springs);
    assert.deepEqual(next.state.checkpoint,state.checkpoint);
    assert.equal(maps[id].region,undefined);
    assert.ok(maps[id].npcs.every(point=>!point.guard));
  }
});

test('completed dialogue manages displaced-gatherer knowledge separately and selects all five station scripts',()=>{
  const base=placed(gatheringId,[34,13,'up']);
  const unknown=interact(base);
  assert.deepEqual(unknown.dialogue.lines,gathering.stationUnknown);
  const examined=reload(finish(unknown));
  assert.deepEqual(examined.woodland.flags,['gathering-station']);
  assert.deepEqual(interact(examined).dialogue.lines,gathering.stationRepeat);
  const george=viewObject(placed(encampmentId,[1,12,'right']),'george');
  const heard=reload(finish(interact(george)));
  assert.deepEqual(heard.woodland.flags,['displaced-gatherers']);
  assert.match(woodlandObjective(heard),/Ask the rangers/);
  const martha=finish(interact(viewObject(placed(encampmentId,[1,12,'right']),'martha')));
  assert.deepEqual(martha.woodland.flags,[]);
  const robert=finish(interact(viewObject(placed(encampmentId,[1,12,'right']),'robert')));
  assert.deepEqual(robert.woodland.flags,['rangers','displaced-gatherers']);
  for(const woodland of [heard.woodland,robert.woodland,{flags:['rangers'],harvested:[]}]){
    assert.deepEqual(interact({...base,woodland}).dialogue.lines,gathering.stationKnown);
  }
  const post=placed(gatheringId,[34,13,'up'],'gathering-purified');
  assert.deepEqual(interact(post).dialogue.lines,gathering.stationPurified);
  assert.deepEqual(interact(reload(finish(interact(post)))).dialogue.lines,gathering.stationPurifiedRepeat);
  assert.deepEqual(interact({...post,woodland:examined.woodland}).dialogue.lines,gathering.stationPurifiedRepeat);
  assert.deepEqual(examined.party,base.party);
  assert.equal(examined.quest,base.quest);
  for(const id of ['gathering-north-sign','gathering-south-sign']){
    const sign=interact(viewObject(base,id));
    assert.doesNotMatch(text(sign),/Hidden Hollow/);
  }
});

test('all four new berries persist independently without changing the original foraging rules',()=>{
  const start=ready();
  let state={...start,party:start.party.map((actor,i)=>({...actor,hp:i?0:actor.hp-6,mp:0}))};
  for(const [id,keys] of [[gatheringId,['B08','B09','B10']],[hollowId,['B11']]]){
    for(const berry of keys){
      const approach=viewObject(placeWoodlandPlaytest(state,id),berry);
      state=reload(finish(interact(approach)));
      assert.ok(state.woodland.harvested.includes(berry));
      assert.deepEqual(state.party.map(actor=>actor.mp),[0,0]);
      assert.equal(state.party[1].hp,0);
      assert.equal(state.party[0].hp,approach.party[0].hp+1);
      assert.match(text(interact(state)),/already been picked/);
    }
  }
  assert.deepEqual(state.woodland.harvested,['B08','B09','B10','B11']);
});

test('spring recovery, checkpoint, depletion and reuse follow all three difficulties',()=>{
  for(const difficulty of ['easy','normal','hard']){
    const start=ready('hollow-spring-'+difficulty);
    const opened=interact(start);
    assert.deepEqual(opened.party,start.party);
    assert.deepEqual(opened.checkpoint,start.checkpoint);
    const using=interact(opened);
    const done=reload(finish(using));
    if(difficulty==='hard'){
      assert.match(text(opened),/dried up/);
      assert.deepEqual(done.party,start.party);
      assert.deepEqual(done.checkpoint,start.checkpoint);
      assert.deepEqual(done.springs,{});
      continue;
    }
    assert.match(text(opened),difficulty==='easy'?/fully restore/:/restore some/);
    assert.equal(text(using),'Recovery checkpoint updated.');
    assert.deepEqual(done.checkpoint,{mapId:hollowId,x:10,y:12});
    for(const [index,actor] of done.party.entries()){
      for(const stat of ['hp','mp']){
        const restored=Math.ceil(actor.stats[stat]*(difficulty==='easy'?1:.5));
        assert.equal(actor[stat],Math.min(actor.stats[stat],start.party[index][stat]+restored));
      }
    }
    assert.equal(springAppearance(done,hollowSpring),difficulty==='easy'?'spring':'spring-used');
    if(difficulty==='normal'){
      assert.match(text(interact(done)),/temporarily depleted/);
      const full={...start,party:start.party.map(actor=>({...actor,hp:actor.stats.hp,mp:actor.stats.mp}))};
      assert.deepEqual(finish(interact(full)).springs,{[hollowSpring]:true});
    } else assert.equal(text(interact(interact(done))),'Recovery checkpoint updated.');
  }
});

test('only leaving the woodland recharges the spring and defeat returns to its valid checkpoint',()=>{
  const checkpointed=finish(interact(ready('hollow-spring-normal')));
  const exit={...checkpointed,x:11,y:1,facing:'up'};
  const gatheringState=travel(exit,'up').state;
  const returned=travel(gatheringState,'down').state;
  assert.deepEqual(returned.springs,{[hollowSpring]:true});
  const west={...gatheringState,x:1,y:6};
  const entrance=travel(west,'left').state;
  const village=travel({...entrance,x:1,y:17},'left').state;
  assert.deepEqual(village.springs,{});
  const back=travel(village,'right').state;
  assert.deepEqual(back.springs,{});
  const freshGathering=travel({...back,x:46,y:30},'right').state;
  assert.equal(springAppearance(travel({...freshGathering,x:11,y:36},'down').state,hollowSpring),'spring');
  const encounter={enemies:['green_slime'],scripted:false};
  const started=beginEncounter(gatheringState,encounter,data);
  const recovered=finishEncounter(started.state,{...started.battle,outcome:'defeat'},null);
  assert.deepEqual(position(reload(recovered)),[hollowId,10,12]);
  for(const follower of recovered.followers)assert.deepEqual(coords(follower),[10,12]);
});

test('Hidden Hollow entry allows retreat and every clearing approach crosses the trigger',()=>{
  const map=maps[hollowId], trigger=map.events[0];
  const routeThrough=flood(map,[11,1],trigger.tiles);
  assert.ok(!routeThrough.has('14,11'));
  const entrance=placed(gatheringId,[11,36,'down']);
  const arrived=travel(entrance,'down').state;
  assert.equal(arrived.scriptedEvent,undefined);
  assert.equal(travel(arrived,'up').state.mapId,gatheringId);
  for(const x of [11,12,13]){
    const at=placed(hollowId,[x,7,'down']);
    const before=reload(at);
    const next=travel(before,'down').state;
    assert.equal(next.scriptedEvent.scene,'friendship');
    assert.throws(()=>serializeSave(next),/Finish the scene/);
    assert.strictEqual(walkVillage(next,'up'),next);
    assert.strictEqual(interact(next),next);
    const staged=stage(next);
    assert.deepEqual(position(staged),[hollowId,15,10]);
    assert.deepEqual(coords(staged.followers[0]),[14,10]);
    assert.deepEqual(staged.dialogue.lines,hollow.hollowFirst);
    assert.deepEqual(staged.woodland.flags,before.woodland.flags);
    assert.equal(staged.checkpoint,before.checkpoint);
    assert.deepEqual(staged.party,before.party);
    assert.deepEqual(staged.springs,before.springs);
    assert.deepEqual(staged.encounter,before.encounter);
    const done=reload(finish(staged));
    assert.deepEqual(position(done),position(staged));
    assert.deepEqual(done.followers,staged.followers);
    assert.ok(done.woodland.flags.includes('hollow-friendship'));
    assert.equal(travel({...done,x,y:7},'down').state.scriptedEvent,undefined);
    assert.deepEqual(interact(viewObject(done,'hollow-clearing')).dialogue.lines,hollow.hollowRepeat);
  }
});

test('reunion variants are exclusive and missing companions leave the scene eligible for later',()=>{
  for(const [name,script,original] of [['hollow-known',hollow.hollowKnown,true],['hollow-new',hollow.hollowNew,false]]){
    const state=ready(name);
    const event=travel(state,'down').state;
    assert.equal(event.scriptedEvent.scene,original?'reunion':'first-after-rescue');
    if(original)assert.equal(event.scriptedEvent.steps[0].actor,'halo');
    const staged=stage(event);
    assert.deepEqual(staged.dialogue.lines,script);
    assert.deepEqual(position(staged),[hollowId,14,11]);
    assert.deepEqual(staged.followers.map(coords),[[15,10],[15,11]]);
    const done=reload(finish(staged));
    assert.ok(done.woodland.flags.includes('hollow-reunion'));
    assert.equal(done.woodland.flags.includes('hollow-friendship'),original);
    assert.deepEqual(interact(viewObject(done,'hollow-clearing')).dialogue.lines,hollow.hollowRepeatPurified);
    assert.equal(travel({...done,finale:'complete',x:12,y:7},'down').state.scriptedEvent,undefined);
  }
  for(const [fixture,missing] of [['hollow-first','halo'],['hollow-known','halo'],['hollow-new','angel']]){
    const state=ready(fixture);
    const incomplete={...state,followers:state.followers.filter(follower=>follower.id!==missing)};
    assert.equal(travel(incomplete,'down').state.scriptedEvent,undefined);
    const neutral=interact(viewObject(incomplete,'hollow-clearing'));
    assert.equal(neutral.dialogue.lines.length,1);
    assert.deepEqual(finish(neutral).woodland,state.woodland);
  }
});

test('loading inside a trigger, incompatible activity, overlapping events and blocked staging are safe',()=>{
  const inside=reload(placed(hollowId,[12,8,'down']));
  assert.equal(inside.scriptedEvent,undefined);
  assert.equal(travel(inside,'right').state.scriptedEvent,undefined);
  const retreated=travel(inside,'up').state;
  assert.ok(travel(retreated,'down').state.scriptedEvent);
  const before=placed(hollowId,[12,7,'down']), entry={...before,y:8,steps:before.steps+1};
  const map=mapForState(before), event=map.events[0];
  const overlapping={...map,events:[event,{...event,id:'second'}]};
  const started=enterProximityEvent(before,entry,overlapping);
  assert.equal(started.scriptedEvent.id,event.id);
  assert.strictEqual(startExplorationEvent(started,map,event),started);
  for(const lock of [{dialogue:{lines:[[null,'Wait']],page:0}},{chapterTitle:true},{startGaunt:true}]){
    const incompatible={...entry,...lock};
    assert.strictEqual(enterProximityEvent(before,incompatible,map),incompatible);
  }
  const moving=advanceExplorationEvent(started,map);
  assert.notDeepEqual(coords(moving),coords(entry));
  const secondStep=scriptedStep(moving,map,moving.scriptedEvent.steps[1]);
  const blocked={...map,npcs:[...map.npcs,{x:secondStep.x,y:secondStep.y}]};
  const failed=advanceExplorationEvent(moving,blocked);
  assert.equal(failed.scriptedEvent,undefined);
  assert.equal(failed.dialogue,null);
  assert.deepEqual(coords(failed),coords(moving));
  assert.deepEqual(failed.woodland,before.woodland);
  assert.doesNotThrow(()=>reload(failed));
  const impossible={...map,events:[{...event,variants:[{...event.variants[0],staging:[{actor:'lyra',to:[11,14]}]}]}]};
  assert.strictEqual(enterProximityEvent(before,entry,impossible),entry);
});

test('cardinal A* is deterministic, respects current collision and supports legal approach goals',()=>{
  const map={tiles:['ggggg','g###g','ggggg','ggggg'],npcs:[],doors:[],boundaries:[]};
  const from={x:0,y:1};
  const route=findRoute(map,from,[[4,1]]);
  assert.deepEqual(route,['up','right','right','right','right','down']);
  assert.deepEqual(findRoute(map,from,[[4,1]]),route);
  assert.equal(findRoute(map,from,[[2,1]]),null);
  const blocked={...map,npcs:[{x:1,y:0}]};
  assert.deepEqual(findRoute(blocked,from,[[4,1],[1,2]]) ,['down','right']);
  assert.deepEqual(findRoute(map,from,[[4,1]],{blocked:(x,y)=>x===1&&y===0}),
    ['down','right','right','right','right','up']);
  const state={...from,mapId:'test',followers:[],steps:0,dialogue:null};
  assert.equal(planScriptedMovement(state,{...map,doors:[{x:0,y:0}]},[{actor:'lyra',to:[0,0]}]),null);
  assert.equal(scriptedStep(state,map,{actor:'lyra',direction:'right'}),null);
  assert.deepEqual(coords(state),[0,1]);
});

test('all eight workshop sequences use independent meetings and one shared reunion',()=>{
  const state=ready('workshop-first');
  const beaver=viewObject(state,'beaver-a');
  const other=viewObject(state,'beaver-b');
  assert.deepEqual(interact(beaver).dialogue.lines,beavers.beaverFirst);
  assert.deepEqual(interact(other).dialogue.lines,beavers.otherBeaverFirst);
  const metA=reload(finish(interact(beaver)));
  assert.ok(metA.woodland.flags.includes('beaver-a-met'));
  assert.ok(!metA.woodland.flags.includes('beaver-b-met'));
  assert.deepEqual(interact(metA).dialogue.lines,beavers.beaverRepeat);
  const metBoth=reload(finish(interact(viewObject(metA,'beaver-b'))));
  assert.deepEqual(interact(metBoth).dialogue.lines,beavers.otherBeaverRepeat);
  assert.equal(metBoth.quest,state.quest);
  assert.deepEqual(metBoth.party,state.party);
  for(const [fixture,script] of [
    ['workshop-purified-known',beavers.beaverSharedKnown],['workshop-purified-new',beavers.beaverSharedNew],
  ]){
    for(const id of ['beaver-a','beaver-b']){
      const before=viewObject(ready(fixture),id);
      const shared=interact(before);
      assert.deepEqual(shared.dialogue.lines,script);
      const done=reload(finish(shared));
      assert.ok(done.woodland.flags.includes('beaver-workshop-reunion'));
      assert.deepEqual(done.party,before.party);
      assert.deepEqual(done.treasures,before.treasures);
      assert.deepEqual(interact(viewObject({...done,finale:'complete'},'beaver-a')).dialogue.lines,beavers.beaverAfter);
      assert.deepEqual(interact(viewObject(done,'beaver-b')).dialogue.lines,beavers.otherBeaverAfter);
    }
  }
  const absent={...ready('workshop-purified-known'),followers:[]};
  assert.deepEqual(interact(absent).dialogue.lines,beavers.beaverAfter);
  assert.ok(!finish(interact(absent)).woodland.flags.includes('beaver-workshop-reunion'));
});
