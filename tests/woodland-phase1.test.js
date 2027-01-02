import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {withPlaytestProgression,dataForEdition,mapsForEdition,progressionKey} from '../src/data/game-editions.js';
import {boarGuard,brooksideId,encampmentId,entranceId,gatheringId,woodlandEdition} from '../src/data/woodland-phase1.js';
import {decodeBattleContinuation,encodeBattleContinuation} from '../src/engine/battle-continuation.js';
import {directions,walkable} from '../src/engine/exploration.js';
import {findTarget,interactVillage,mapForState,parseSave,serializeSave,walkVillage} from '../src/engine/willowbrook.js';
import {rangerLines} from '../src/data/ranger-encampment-dialogue.js';
import {resolveDialoguePortrait} from '../src/data/dialogue-portraits.js';
import {woodlandLines} from '../src/data/woodland-phase1-dialogue.js';
import {woodlandObjective} from '../src/engine/woodland-phase1.js';
import {beginEncounter,finishEncounter,recordTravel} from '../src/engine/woodland.js';
import {createBattleSession} from '../src/ui/battle-session.js';
import {playtestParty} from '../src/ui/playtest-tools.js';
import {stageWoodlandDialogue,woodlandSceneHold} from '../src/ui/woodland-staging.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture,woodlandPlaytestStates} from '../src/ui/woodland-playtest.js';
import {data as legacyData} from '../tools/simulate-trail.mjs';

const edition=woodlandEdition;
const data=dataForEdition(legacyData,edition);
const maps=mapsForEdition(edition);
const ready=(mapId=entranceId)=>placeWoodlandPlaytest(playtestParty(data,edition),mapId);
const advance=(state,selection)=>interactVillage(state,data,undefined,selection);
const roundTrip=state=>parseSave(serializeSave(state),data,{edition});
const dialogueText=state=>state.dialogue.lines.map(line=>line[1]).join(' ');
function finish(state,choice=1){
  for(let page=0;state.dialogue&&page<150;page++)state=advance(state,choice);
  assert.equal(state.dialogue,null,'dialogue closes within its authored pages');
  return state;
}
function face(state,id) {
  const map=mapForState(state);
  const target=[...map.npcs,...(map.scenes??[])].find(point=>point.id===id);
  assert.ok(target,id+' present');
  const [x,y]=target.interactionTile??[target.x+1,target.y];
  const direction=Object.keys(directions).find(name=>directions[name][0]===target.x-x&&directions[name][1]===target.y-y);
  return placeWoodlandPlaytest(state,state.mapId,[x,y,direction??'left']);
}
function reach(map,start) {
  const key=(x,y)=>x+','+y;
  const seen=new Set([key(...start)]), queue=[start];
  for(const [x,y] of queue){
    for(const [dx,dy] of Object.values(directions)){
      const nx=x+dx,ny=y+dy,next=key(nx,ny);
      if(!seen.has(next)&&walkable(map,nx,ny)){seen.add(next);queue.push([nx,ny]);}
    }
  }
  return {count:seen.size,has:(x,y)=>seen.has(key(x,y))};
}

test('both entry points use the same game shell and boot the intended edition',()=>{
  const html=id=>readFileSync(new URL('../'+id+'/index.html',import.meta.url),'utf8');
  const legacy=html('willowbrook');
  const redesign=html('chapter1');
  assert.doesNotMatch(legacy,/data-chapter-one-redesign/);
  assert.doesNotMatch(legacy,/chapter1-release\.css/);
  assert.match(redesign,/chapter1-release\.css/);
  assert.match(redesign,/chapter1-menus\.css/);
  assert.match(redesign,/id="compass"/);
  assert.doesNotMatch(legacy,/chapter1-menus\.css|id="compass"/);
  assert.equal(redesign
    .replace(' data-chapter-one-redesign','')
    .replace(/^.*chapter1-(release|menus)\.css.*\n/gm,"")
    .replace(/^ *<span id="compass"[\s\S]*?^ *<\/span>\n/m,"")
    .replace('Paw Quest · Chapter 1 Development','Paw Quest')
    .replace('Chapter 1 world','Willowbrook')
    .replace('Loading Chapter 1…','Loading Willowbrook…'),legacy);
  assert.equal(maps.village.name,'Willowbrook Village');
  assert.equal(mapsForEdition().village.name,'Willowbrook');
  assert.equal(data.enemies.green_slime.name,'Green Blob');
  assert.equal(legacyData.enemies.green_slime.name,'Green Slime');
});

test('manual, automatic, development and battle keys are isolated and portable saves reject the other edition',()=>{
  for(const slot of ['auto',1,2,3,'battle-continuation']){
    const old=progressionKey(slot), fresh=progressionKey(slot,{edition});
    assert.equal(old,'paw-quest.save.'+slot);
    assert.equal(fresh,'paw-quest.chapter1.save.'+slot);
    assert.equal(new Set([old,fresh,progressionKey(slot,{development:true}),
      progressionKey(slot,{edition,development:true})]).size,4);
  }
  const original=serializeSave(playtestParty(legacyData));
  const newState={...ready(),playtime:{totalMs:54512,completedChapters:{1:49000}}};
  const redesigned=serializeSave(newState);
  assert.equal(parseSave(original,legacyData).edition,undefined);
  assert.deepEqual(roundTrip(newState).playtime,newState.playtime);
  assert.throws(()=>parseSave(redesigned,legacyData),/different Paw Quest version/);
  assert.throws(()=>parseSave(original,data,{edition}),/different Paw Quest version/);
});

for(const [id,repeat] of [
  ['ancient-oak',woodlandLines.oakRepeat],
  ['sun-rock',woodlandLines.rockRepeat],
]){
  test(id+' history loads and restores only the approved repeat narration',()=>{
    const state=face(ready(),id);
    const inspection=advance(state);
    assert.ok(inspection.dialogue.lines.length>1);
    assert.deepEqual(inspection.woodland.flags,[]);
    const seen=finish(inspection);
    assert.deepEqual(seen.woodland.flags,[id]);
    const loaded=roundTrip(seen);
    assert.deepEqual(loaded.woodland,seen.woodland);
    const response=advance(loaded);
    assert.deepEqual(response.dialogue.lines,repeat);
    assert.deepEqual(finish(response).woodland,seen.woodland);
  });
}

test('woodland loading validates inspection aliases narrowly and rejects unknown or duplicate history',()=>{
  const saved=JSON.parse(serializeSave(ready()));
  for(const flags of [['ancient-oak','sun-rock'],['oak','rock']]){
    saved.game.woodland.flags=flags;
    const restored=parseSave(JSON.stringify(saved),data,{edition});
    assert.deepEqual(restored.woodland.flags,['ancient-oak','sun-rock']);
    assert.deepEqual(roundTrip(restored).woodland,restored.woodland);
  }
  for(const flags of [['other-landmark'],['oak','ancient-oak'],['sun-rock','sun-rock'],[null]]){
    saved.game.woodland.flags=flags;
    assert.throws(()=>parseSave(JSON.stringify(saved),data,{edition}),/Invalid woodland progress/);
  }
});

test('Reflection Scene, fallen tree and woodland conversation histories round-trip through real interactions',()=>{
  let state=ready();
  for(const [mapId,targets] of [
    [entranceId,['trail-keeper','grayson']],
    [brooksideId,['reflection','fallen-tree','mary']],
  ]){
    for(const target of targets){
      state=face(placeWoodlandPlaytest(state,mapId),target);
      state=roundTrip(finish(advance(state)));
    }
  }
  assert.deepEqual(state.woodland.flags,[
    'trail-first','grayson-woodland','grayson-berries','reflection','fallen-tree','mary-first','mary-spiritstone',
  ]);
  assert.equal(findTarget(face(state,'reflection')),undefined);
  assert.equal(mapForState(state).fallenTreeCleared,true);
  assert.ok(walkable(mapForState(state),17,22));
  assert.deepEqual(advance(face(state,'mary')).dialogue.lines,woodlandLines.maryRepeat);
});

test('detailed geography connects both routes and leaves only the optional clearing behind the guard',()=>{
  const entrance=mapForState(ready());
  assert.equal(entrance.tiles.length,34);
  assert.ok(entrance.tiles.every(row=>row.length===48));
  const west=reach(entrance,[0,17]);
  assert.equal(west.count,721);
  const safe=entrance.terrain.flatMap((row,y)=>Array.from(row).filter((_,x)=>entrance.safe(x,y)));
  assert.equal(safe.length,101);
  assert.equal(entrance.terrain.flatMap((row,y)=>Array.from(row).filter((c,x)=>c==='='&&!entrance.safe(x,y))).length,0);
  for(const point of [...entrance.doors,...entrance.boundaries])assert.ok(west.has(point.x,point.y),point.id);
  for(const point of entrance.npcs)assert.ok(west.has(...point.interactionTile),point.id);
  const brookside=ready(brooksideId);
  const guarded=mapForState(brookside);
  assert.equal(guarded.tiles.length,42);
  assert.ok(guarded.tiles.every(row=>row.length===48));
  const north=reach(guarded,[25,0]);
  assert.equal(north.count,578);
  for(const point of [...guarded.doors,...guarded.boundaries])assert.ok(north.has(point.x,point.y),point.id);
  for(const point of [...guarded.npcs,...guarded.scenes]){
    assert.equal(north.has(...point.interactionTile),point.id!=='spiritstone',point.id);
  }
  assert.equal(walkable(guarded,13,30),false);
  assert.equal(walkable(guarded,17,22),false);
  assert.equal(walkable(guarded,22,31),true,'stepping stone is standard walkable terrain');
  assert.equal(walkable(guarded,22,30),false,'adjacent water is blocked');
  const cleared=mapForState({...brookside,scriptedDefeats:[boarGuard]});
  assert.ok(reach(cleared,[25,0]).count>north.count);
  assert.ok(reach(cleared,[43,0]).has(12,33));
});

test('the first three woodland maps retain their original exits and round trips',()=>{
  const setup=(mapId,x,y)=>({...ready(mapId),x,y});
  for(const [x,y,back] of [[25,32,1],[43,32,1]]){
    const south=walkVillage(setup(entranceId,x,y),'down');
    assert.deepEqual([south.mapId,south.x,south.y],[brooksideId,x,back]);
    const north=walkVillage(south,'up');
    assert.deepEqual([north.mapId,north.x,north.y],[entranceId,x,y]);
  }
  const village=walkVillage(setup(entranceId,1,17),'left');
  assert.deepEqual([village.mapId,village.x,village.y],['village',45,14]);
  assert.equal(walkVillage(village,'right').mapId,entranceId);
  const camp=walkVillage(setup(entranceId,46,12),'right');
  assert.deepEqual([camp.mapId,camp.x,camp.y],[encampmentId,1,12]);
  const west=walkVillage(camp,'left');
  assert.deepEqual([west.mapId,west.x,west.y],[entranceId,46,12]);
  for(const [mapId,y,arrival] of [[entranceId,30,6],[brooksideId,20,30]]){
    const entered=walkVillage(setup(mapId,46,y),'right');
    assert.deepEqual([entered.mapId,entered.x,entered.y],[gatheringId,1,arrival]);
    const returned=walkVillage(entered,'left');
    assert.deepEqual([returned.mapId,returned.x,returned.y],[mapId,46,y]);
  }

});

test('western safe steps and same-zone transitions keep the current encounter counter',()=>{
  const counter={zone:'woodland',steps:3,threshold:9,seed:12,trailQuarter:1};
  const state={...ready(),x:8,y:17,encounter:counter};
  const safe=recordTravel(state,walkVillage(state,'right'),data);
  assert.equal(safe.state.encounter,counter);
  assert.equal(safe.encounter,null);
  const bridge={...state,x:11};
  assert.equal(recordTravel(bridge,walkVillage(bridge,'right'),data).state.encounter,counter);
  const meadow={...state,x:12};
  const active=recordTravel(meadow,walkVillage(meadow,'right'),data);
  assert.notEqual(active.state.encounter,counter);
  const boundary={...state,x:25,y:32};
  assert.equal(recordTravel(boundary,walkVillage(boundary,'down'),data).state.encounter,counter);
  const left={...state,x:1};
  assert.deepEqual(recordTravel(left,walkVillage(left,'left'),data).state.encounter,
    {zone:null,steps:0,threshold:null,seed:12});
  const fresh={...meadow,encounter:{...counter,steps:0,threshold:null,trailQuarter:0}};
  const before=recordTravel(fresh,walkVillage(fresh,'right'),data);
  const purified={...fresh,radiantUnlocked:true};
  const after=recordTravel(purified,walkVillage(purified,'right'),data);
  assert.ok(after.state.encounter.threshold>before.state.encounter.threshold);
});

test('the encampment matches the approved bounds, footprints and reachable approaches',()=>{
  const state=ready(encampmentId);
  const camp=mapForState(state);
  assert.equal(camp.tiles.length,24);
  assert.ok(camp.tiles.every(row=>row.length===28));
  assert.deepEqual(camp.doors,[
    {id:'T2',x:0,y:12,map:entranceId,toX:46,toY:12,facing:'left'},
    {id:'T2',x:0,y:13,map:entranceId,toX:46,toY:13,facing:'left',lane:-1},
    {id:'T2',x:0,y:11,map:entranceId,toX:46,toY:11,facing:'left',lane:1},
    {id:'T5',x:13,y:23,map:gatheringId,toX:13,toY:1,facing:'down'},
    {id:'T5',x:14,y:23,map:gatheringId,toX:13,toY:1,facing:'down',lane:-1},
    {id:'T5',x:12,y:23,map:gatheringId,toX:13,toY:1,facing:'down',lane:1},
  ]);
  assert.deepEqual(camp.boundaries,[]);
  assert.equal(reach(camp,[0,12]).count,232);
  const boundary=[], walkableCount=[];
  for(let y=0;y<camp.tiles.length;y++){
    for(let x=0;x<camp.tiles[y].length;x++){
      if(!walkable(camp,x,y))continue;
      assert.equal(camp.safe(x,y),true);
      walkableCount.push([x,y]);
      if(x===0||x===27||y===0||y===23)boundary.push([x,y]);
    }
  }
  assert.equal(walkableCount.length,232);
  assert.deepEqual(boundary,[[0,11],[0,12],[0,13],[12,23],[13,23],[14,23]]);
  const approaches={
    robert:[7,10,7,11,'goat'],henry:[20,11,20,12,'buck'],
    george:[9,14,10,14,'beaver-a'],martha:[16,15,15,15,'chipmunk'],
    campfire:[15,12,14,12,undefined],'camp-map-table':[19,10,19,11,undefined],
    'camp-sign':[3,10,3,11,undefined],
  };
  assert.equal(camp.npcs.length,Object.keys(approaches).length);
  for(const point of camp.npcs){
    assert.deepEqual([point.x,point.y,...point.interactionTile,point.sprite],approaches[point.id]);
    assert.ok(reach(camp,[0,12]).has(...point.interactionTile));
    assert.equal(findTarget(face(state,point.id)).id,point.id);
    assert.equal(point.guard,false);
  }
  assert.equal(findTarget({...state,x:20,y:9,facing:'down'}).id,'camp-map-table');
  assert.equal(camp.scenery.filter(point=>point.kind==='tent').length,4);
  assert.equal(camp.scenery.filter(point=>point.kind==='crate').length,3);
  for(const point of [...camp.npcs,...camp.scenery]){
    for(const [x,y] of point.footprint)assert.equal(walkable(camp,x,y),false,point.id);
  }
  assert.equal(findTarget({...state,x:8,y:8,facing:'right'}),undefined);
  assert.equal(findTarget({...state,x:8,y:10,facing:'up'}),undefined);
  assert.equal(camp.region,undefined);
  assert.equal(mapsForEdition()[encampmentId],undefined);
});

test('walking to and through camp preserves encounter and recovery state and the Gathering Grounds exit is safe',()=>{
  const counter={zone:'woodland',steps:7,threshold:8,seed:37,trailQuarter:3};
  const entrance={...ready(),x:46,y:12,facing:'right',encounter:counter,springs:{trail_spring:true}};
  entrance.party=entrance.party.map(actor=>({...actor,hp:actor.hp-2,mp:actor.mp-1}));
  let state=entrance;
  function travel(direction){
    const result=recordTravel(state,walkVillage(state,direction),data);
    assert.equal(result.encounter,null);
    assert.deepEqual(result.state.encounter,counter);
    assert.deepEqual(result.state.springs,entrance.springs);
    assert.deepEqual(result.state.checkpoint,entrance.checkpoint);
    assert.deepEqual(result.state.party,entrance.party);
    state=result.state;
  }
  travel('right');
  assert.equal(state.mapId,encampmentId);
  state=roundTrip(state);
  for(let i=0;i<6;i++)travel('right');
  assert.deepEqual([state.x,state.y],[7,12]);
  for(let i=0;i<7;i++)travel('left');
  assert.equal(state.mapId,entranceId);

  state={...state,mapId:encampmentId,x:13,y:22,facing:'down'};
  const before=state;
  travel('down');
  assert.deepEqual([state.mapId,state.x,state.y,state.steps],[gatheringId,13,1,before.steps+1]);
  travel('up');
  assert.deepEqual([state.mapId,state.x,state.y],[encampmentId,13,22]);
});

test('Robert’s actual consultation persists and updates the journal, Henry, Trail Keeper, Grayson and Mary',()=>{
  const fresh=ready(encampmentId);
  const henryBefore=advance(face(fresh,'henry'));
  assert.deepEqual(henryBefore.dialogue.lines,[...rangerLines.henryFirstBefore,...rangerLines.henryMapOffer]);
  const metHenry=roundTrip(finish(henryBefore));
  assert.deepEqual(metHenry.woodland.flags,['henry-first','henry-map-offer']);
  assert.match(woodlandObjective(metHenry),/Ask the rangers/);
  const mapTable=face(metHenry,'camp-map-table');
  const hasMap=roundTrip(finish(advance(mapTable)));
  assert.equal(hasMap.regionalMapAcquired,true);
  assert.deepEqual(advance(hasMap).dialogue.lines,rangerLines.mapTable);
  assert.deepEqual(advance(face(hasMap,'henry')).dialogue.lines,
    [...rangerLines.henryRepeatBefore,...rangerLines.henryMapReady]);

  assert.deepEqual(advance(metHenry).dialogue.lines,rangerLines.henryRepeatBefore);
  const consultation=advance(face(metHenry,'robert'));
  assert.deepEqual(consultation.dialogue.lines,rangerLines.robertFirst);
  assert.doesNotMatch(dialogueText(consultation),/captiv|corrupt/i);
  assert.equal(consultation.dialogue.dismissible,false);
  assert.match(woodlandObjective(consultation),/Ask the rangers/);
  const consulted=roundTrip(finish(consultation));
  assert.deepEqual(consulted.woodland.flags,['henry-first','henry-map-offer','rangers','displaced-gatherers']);
  assert.match(woodlandObjective(consulted),/Find Gaunt’s cave and ask him/);
  assert.deepEqual(advance(consulted).dialogue.lines,rangerLines.robertRepeat);
  assert.deepEqual(advance(face(consulted,'henry')).dialogue.lines,rangerLines.henryRepeatAfter);
  const metRobertFirst=finish(advance(face(fresh,'robert')));
  assert.deepEqual(advance(face(metRobertFirst,'henry')).dialogue.lines,[...rangerLines.henryFirstAfter,...rangerLines.henryMapOffer]);
  const outside=walkVillage(placeWoodlandPlaytest(consulted,encampmentId),'left');
  assert.equal(outside.mapId,entranceId);
  assert.deepEqual(advance(face(outside,'trail-keeper')).dialogue.lines,woodlandLines.trailRangers);
  assert.match(dialogueText(advance(face(outside,'grayson'))),/We have! They gave us some ideas/);
  const brook=placeWoodlandPlaytest(outside,brooksideId);
  assert.match(dialogueText(advance(face(brook,'mary'))),/Because of the monsters/);
});

test('all three camp inspections are repeatable and purely informational',()=>{
  const state=ready(encampmentId);
  for(const [id,lines] of [
    ['campfire',rangerLines.campfire],['camp-map-table',rangerLines.mapTable],['camp-sign',rangerLines.campSign],
  ]){
    const before=face(state,id);
    const viewing=advance(before);
    assert.deepEqual(viewing.dialogue.lines,lines);
    assert.deepEqual(finish(viewing),before);
    assert.deepEqual(advance(roundTrip(finish(viewing))).dialogue.lines,lines);
  }
});

test('Robert learns about Gaunt in the optional report and Henry’s two reunion histories remain distinct',()=>{
  const purified=woodlandPlaytestFixture(data,'camp-purified');
  const firstReport=advance(face(purified,'robert'));
  assert.deepEqual(firstReport.dialogue.lines,rangerLines.robertPurified);
  assert.match(dialogueText(firstReport),/Lyra|Gaunt\? What happened/);
  const reported=roundTrip(finish(firstReport));
  assert.deepEqual(reported.woodland.flags,['rangers','robert-purified']);
  assert.deepEqual(advance(reported).dialogue.lines,rangerLines.robertPurifiedRepeat);
  for(const [fixture,lines] of [
    ['camp-purified',rangerLines.henryPurifiedNew],
    ['camp-purified-met',rangerLines.henryPurifiedKnown],
  ]){
    const state=face(woodlandPlaytestFixture(data,fixture),'henry');
    const meeting=advance(state);
    assert.deepEqual(meeting.dialogue.lines,[...lines,...rangerLines.henryMapOffer]);
    const done=roundTrip(finish(meeting));
    assert.ok(done.woodland.flags.includes('henry-purified'));
    assert.equal(done.woodland.flags.includes('henry-first'),fixture==='camp-purified-met');
    assert.deepEqual(advance(done).dialogue.lines,rangerLines.henryPurifiedRepeat);
  }
  const completed=roundTrip(woodlandPlaytestFixture(data,'camp-complete'));
  assert.equal(completed.finale,'complete');
  assert.deepEqual(advance(face(completed,'robert')).dialogue.lines,rangerLines.robertPurifiedRepeat);
  assert.deepEqual(advance(face(completed,'henry')).dialogue.lines,
    [...rangerLines.henryPurifiedRepeat,...(completed.regionalMapAcquired?rangerLines.henryMapReady:rangerLines.henryMapOffer)]);
  for(const id of ['robert','henry','george','martha'])assert.equal(resolveDialoguePortrait([id,'Hello']),undefined);
});

test('George and Martha stay in camp and their optional dialogue grants no progression or rewards',()=>{
  for(const fixture of ['camp-before','camp-purified','camp-complete']){
    const state=woodlandPlaytestFixture(data,fixture);
    for(const [id,before,after] of [
      ['george',rangerLines.georgeFirst,rangerLines.georgePurified],
      ['martha',rangerLines.marthaFirst,rangerLines.marthaPurified],
    ]){
      const approach=face(state,id);
      const conversation=advance(approach);
      assert.deepEqual(conversation.dialogue.lines,state.radiantUnlocked?after:before);
      const closed=finish(conversation);
      if(id==='george'&&!state.radiantUnlocked){
        assert.deepEqual(closed.woodland.flags,['displaced-gatherers']);
        assert.deepEqual({...closed,woodland:approach.woodland},approach);
      }else assert.deepEqual(closed,approach);
    }
  }
});

test('berries award up to five HP per living member, support full HP, and persist through saves and doors',()=>{
  const state=face(ready(),'B01');
  const injured={...state,party:state.party.map((hero,i)=>({...hero,hp:i===0?hero.hp-3:0,mp:hero.mp-1}))};
  const reward=advance(injured);
  assert.equal(reward.party[0].hp,injured.party[0].stats.hp);
  assert.equal(reward.party[1].hp,0);
  assert.deepEqual(reward.party.map(hero=>hero.mp),injured.party.map(hero=>hero.mp));
  assert.equal(reward.encounter,injured.encounter);
  assert.equal(reward.checkpoint,injured.checkpoint);
  assert.equal(reward.treasures,injured.treasures);
  assert.throws(()=>serializeSave(reward),/Finish the scene/);
  let saved=roundTrip(finish(reward));
  assert.deepEqual(saved.woodland.harvested,['B01']);
  assert.match(dialogueText(advance(saved)),/already been picked/);
  saved=placeWoodlandPlaytest(saved,brooksideId);
  const full=face({...saved,party:state.party},'B04');
  assert.deepEqual(advance(full).party,full.party);
  assert.deepEqual(roundTrip(finish(advance(full))).woodland.harvested,['B01','B04']);
  assert.equal([entranceId,brooksideId,encampmentId].flatMap(id=>maps[id].npcs.filter(point=>point.kind==='berry')).length,7);
});

test('Hazel’s opening dialogue preserves bush gating and the redesigned Heartstone preserves joining and tutorial',()=>{
  let state=woodlandPlaytestFixture(data,'opening');
  state=face(state,'hazel');
  const opening=advance(state);
  assert.match(dialogueText(opening),/Grayson/);
  assert.equal(finish(opening).quest,'opening');
  assert.equal(advance({...state,x:24,y:23,facing:'down'}).dialogue,null);
  const elder=placeWoodlandPlaytest(state,'elder');
  const assigned=finish(advance(elder));
  assert.equal(assigned.quest,'looking');
  const hazel=face(placeWoodlandPlaytest(assigned,'village'),'hazel');
  const tipped=finish(advance(hazel));
  assert.equal(tipped.quest,'tipped');
  const found=finish(advance({...tipped,x:24,y:23,facing:'down'}));
  assert.equal(found.quest,'escort');
  assert.ok(found.followers.some(actor=>actor.id==='halo'));
  assert.match(dialogueText(advance(face(found,'hazel'))),/tell Grayson/);
  const escorted=placeWoodlandPlaytest(found,'elder');
  const gift=advance(escorted);
  assert.match(dialogueText(gift),/Ask them at their encampment/);
  assert.match(dialogueText(gift),/holds out a small, gently glowing stone/);
  assert.ok(!gift.dialogue.lines.some(line=>line[2]==='upgrade:heartstone:retrieve'));
  const joined=roundTrip(finish(gift));
  assert.equal(joined.quest,'ready');
  assert.equal(joined.opening.tutorial,'declined');
  assert.deepEqual(joined.party.map(actor=>actor.id),['lyra','halo']);
  assert.equal(joined.party[0].stats.hp,escorted.party[0].stats.hp+5);
  assert.deepEqual(joined.treasures,['heartstone']);
  assert.equal(joined.checkpoint.mapId,'home');
  const buck={...placeWoodlandPlaytest(joined,'village'),x:45,y:14,facing:'right'};
  assert.equal(walkVillage(buck,'right').mapId,'village');
  let farewell=advance(buck);
  while(farewell.dialogue.page<farewell.dialogue.lines.length-1)farewell=advance(farewell);
  assert.equal(farewell.dialogue.choice,'buck-practice-intro');
  farewell=advance(farewell,2);
  assert.match(dialogueText(farewell),/say hello to Robert and my brother Henry/);
  assert.equal(farewell.dialogue.lines.at(-1)[2],'buck-step');
  assert.equal(walkVillage(finish(farewell),'right').mapId,entranceId);
  const legacy={...playtestParty(legacyData),mapId:'village',x:45,y:14,facing:'right',
    opening:{...buck.opening,buckCleared:false}};
  assert.doesNotMatch(dialogueText(interactVillage(legacy,legacyData)),/Robert/);
});

test('Grayson moves regardless of prior contact and both village introductions remain available',()=>{
  const pre=face(ready(),'grayson');
  assert.match(dialogueText(advance(pre)),/where we're headed/);
  const afterRangers={...pre,woodland:{...pre.woodland,flags:['rangers']}};
  assert.match(dialogueText(advance(afterRangers)),/They gave us some ideas/);
  for(const met of [false,true]){
    const post=woodlandPlaytestFixture(data,'purified');
    const flags=met?['grayson-woodland']:[];
    const state=roundTrip({...post,woodland:{...post.woodland,flags}});
    assert.equal(mapForState(state).npcs.some(npc=>npc.id==='grayson'),false);
    assert.equal(walkable(mapForState(state),20,19),true);
    const village=placeWoodlandPlaytest(state,'village');
    const approachesGrayson={...village,x:25,y:21,facing:'left'};
    const meeting=advance(approachesGrayson);
    assert.match(dialogueText(meeting),met?/made it back safely/:/Hello, Lyra!/);
    const talked=roundTrip(finish(meeting));
    assert.match(dialogueText(advance(talked)),/rather enjoying the company/);
    assert.match(dialogueText(advance(face(village,'hazel'))),/Long enough!/);
  }
});

test('Mary’s dialogue follows knowledge, fight, collection, purification and rescue state',()=>{
  const before=face(ready(brooksideId),'mary');
  assert.match(dialogueText(advance(before)),/Why not/);
  const warned={...before,woodland:{...before.woodland,flags:['trail-first']}};
  const meeting=advance(warned);
  assert.match(dialogueText(meeting),/Because of the monsters/);
  const met=roundTrip(finish(meeting));
  assert.match(dialogueText(advance(met)),/better prepared/);
  assert.match(dialogueText(advance({...met,scriptedDefeats:[boarGuard]})),/Don't forget to take/);
  const cleared=woodlandPlaytestFixture(data,'guard-cleared');
  const firstCleared=advance(face(cleared,'mary'));
  assert.match(dialogueText(firstCleared),/rare magical stone/);
  const collected=woodlandPlaytestFixture(data,'stone-collected');
  const firstAfter=advance(face(collected,'mary'));
  assert.match(dialogueText(firstAfter),/Halo absorbed the Spiritstone/);
  assert.doesNotMatch(dialogueText(firstAfter),/Make sure you're both ready/);
  const purified=woodlandPlaytestFixture(data,'purified');
  const post=face(placeWoodlandPlaytest(purified,brooksideId),'mary');
  const firstPost=advance(post);
  assert.match(dialogueText(firstPost),/never seen one before/);
  assert.match(dialogueText(firstPost),/strong monster is still near/);
  const postMet=finish(firstPost);
  assert.match(dialogueText(advance(postMet)),/Remember to be careful/);
  const afterClear={...postMet,scriptedDefeats:[boarGuard]};
  assert.match(dialogueText(advance(afterClear)),/safe to collect now/);
  const complete=woodlandPlaytestFixture(data,'complete');
  const completed=face(placeWoodlandPlaytest(complete,brooksideId),'mary');
  assert.doesNotMatch(dialogueText(advance(completed)),/keep an eye out/);
});

test('the scripted Stumpcrusher and optional stone have distinct persistent progression',()=>{
  const original=ready(brooksideId);
  const guarded=face(original,'spiritstone');
  assert.equal(advance(guarded),guarded);
  for(const purified of [false,true]){
    const start=purified?placeWoodlandPlaytest(woodlandPlaytestFixture(data,'purified'),brooksideId):original;
    const fight=beginEncounter(start,data.encounters[boarGuard],data);
    assert.equal(fight.battle.scripted,true);
    assert.equal(fight.battle.foes[0].definition,'shadow_touched_boar');
    const normal=beginEncounter(original,legacyData.encounters[boarGuard],legacyData);
    assert.deepEqual(fight.battle.foes[0].stats,normal.battle.foes[0].stats);
    const ended=finishEncounter(fight.state,{...fight.battle,outcome:'victory'},boarGuard);
    assert.deepEqual(ended.scriptedDefeats,[boarGuard]);
    assert.equal(ended.treasures.includes('spiritstone'),false);
    const cleared=roundTrip(face(ended,'spiritstone'));
    const scene=advance(cleared);
    assert.match(dialogueText(scene),/one of those magical stones/);
    const known={...cleared,woodland:{...cleared.woodland,flags:['mary-first','mary-spiritstone']}};
    assert.match(dialogueText(advance(known)),/Spiritstone Mary told us about/);
    const received=roundTrip(finish(scene));
    assert.equal(received.party[1].stats.mp,cleared.party[1].stats.mp+2);
    assert.equal(received.treasures.filter(id=>id==='spiritstone').length,1);
    assert.equal(findTarget(received),undefined);
    assert.equal(advance(received),received);
    assert.deepEqual(received.checkpoint,original.checkpoint);
  }
});

test('scripted flight stages Halo over solid terrain while preserving collision and restorable formation',()=>{
  const before=face(ready(brooksideId),'fallen-tree');
  const scene=advance(before);
  const crossing={...scene,dialogue:{...scene.dialogue,page:2}};
  const cast=[{id:'lyra',x:17,y:21,facing:'down'},{id:'halo',x:17,y:21,facing:'down'}];
  assert.equal(woodlandSceneHold('tree-cross',false),3200);
  assert.equal(woodlandSceneHold('tree-cross',true),0);
  stageWoodlandDialogue(mapForState(crossing),crossing,cast,240,false);
  assert.equal(cast[1].y,21,'Halo rises before moving forward');
  stageWoodlandDialogue(mapForState(crossing),crossing,cast,1720,false);
  assert.ok(cast[1].altitude>0);
  assert.equal(cast[0].walkElapsed,null,'stationary Lyra uses her idle sprite frame');
  assert.ok(Math.abs(cast[1].y-22)<.15);
  assert.ok(cast[1].roll>0&&cast[1].roll<2*Math.PI);
  stageWoodlandDialogue(mapForState(crossing),crossing,cast,0,true);
  assert.equal(cast[1].roll,0);
  assert.equal(cast[1].y,23);
  assert.equal(walkable(mapForState(crossing),17,22),false);
  assert.equal(walkVillage(crossing,'down'),crossing);
  const back={...scene,dialogue:{...scene.dialogue,page:5}};
  stageWoodlandDialogue(mapForState(back),back,cast,2450,false);
  assert.equal(cast[1].altitude,0);
  assert.equal(cast[1].y,before.followers[0].y);
  const returned=roundTrip(finish(scene));
  assert.deepEqual([returned.x,returned.y],[16,22]);
  assert.equal(walkVillage(returned,'down').y,22,'settled trunk remains solid');
  assert.equal(walkVillage(walkVillage(returned,'right'),'down').y,23);
  assert.equal(walkVillage(returned,'up').y,21);
  assert.equal(advance(returned),returned);
  const reflection=advance(face(ready(brooksideId),'reflection'));
  assert.match(dialogueText(reflection),/keep looking together/);
  const reflectionCast=[{id:'halo',facing:'left'}];
  stageWoodlandDialogue(mapForState(reflection),reflection,reflectionCast,480,true);
  assert.ok(reflectionCast[0].reflection);
  assert.equal(mapForState(reflection).terrain[27][Math.round(reflectionCast[0].x)],'~');
});

test('private suspension rejects cross-edition loads and validates the new scripted battle location',()=>{
  const game={...face(ready(brooksideId),boarGuard),encounter:{zone:'woodland',steps:2,threshold:9,seed:42}};
  const begun=beginEncounter(game,data.encounters[boarGuard],data);
  const session=createBattleSession({data,...begun,announce:true});
  const raw=encodeBattleContinuation({game:begun.state,guardId:boarGuard,encounterId:boarGuard,...session.snapshot()});
  assert.throws(()=>decodeBattleContinuation(raw,legacyData),/different Paw Quest version/);
  const restored=decodeBattleContinuation(raw,data,{edition});
  assert.equal(restored.game.mapId,brooksideId);
  assert.equal(restored.game.edition,edition);
  assert.equal(restored.rng.snapshot(),begun.rng.snapshot());
  assert.equal(restored.battle.scripted,true);
  const v2=withPlaytestProgression(data);
  const migrated=decodeBattleContinuation(raw,v2,{edition});
  // A pre-individual save keeps its legacy shared reward policy.
  assert.equal(migrated.battle.individualXp,undefined);
  const next=beginEncounter(game,data.encounters[boarGuard],v2);
  const ui=createBattleSession({data:v2,...next,announce:true});
  const record={game:next.state,guardId:boarGuard,encounterId:boarGuard,...ui.snapshot()};
  for(const stored of [undefined,999]){
    record.battle.individualXp.basePercent=stored;
    const resumed=decodeBattleContinuation(encodeBattleContinuation(record),v2,{edition});
    assert.equal(resumed.battle.individualXp.basePercent,200);
  }
  assert.equal(restored.selection.phase,session.phase);
});

test('all developer states produce valid portable saves and are fresh on each selection',()=>{
  for(const [key] of woodlandPlaytestStates){
    const fixture=woodlandPlaytestFixture(data,key);
    assert.equal(roundTrip(fixture).edition,edition,key);
  }
  const first=woodlandPlaytestFixture(data,'stone-collected');
  const second=woodlandPlaytestFixture(data,'stone-collected');
  assert.notEqual(first.woodland,second.woodland);
  assert.match(woodlandObjective(woodlandPlaytestFixture(data,'entrance')),/Ask the rangers/);
  assert.match(woodlandObjective(woodlandPlaytestFixture(data,'rangers')),/Find Gaunt’s cave/);
  assert.equal(first.treasures.includes('spiritstone'),true);
  assert.equal(woodlandPlaytestFixture(data,'purified').treasures.includes('spiritstone'),false);
});

test('the Map table retains its description before quest activation and after acquisition',()=>{
  for(const profile of ['escort','complete']){
    const atDesk=placeWoodlandPlaytest({...woodlandPlaytestFixture(data,profile),regionalMapAcquired:profile==='complete'},'elder',[3,5,'up']);
    const reading=advance(atDesk);
    assert.match(dialogueText(reading),/A map shows the brook, the trail, and a rocky rise/);
    assert.equal(reading.dialogue.next,'regional-map');
    assert.deepEqual(finish(reading),atDesk);
  }
  const legacy=placeWoodlandPlaytest(playtestParty(legacyData),'elder',[3,5,'up']);
  const description=interactVillage(legacy,legacyData);
  assert.match(dialogueText(description),/A map shows the brook/);
  assert.equal(description.dialogue.next,null);
});

test('Whiskerpaw offers the map during the rescue assignment and the desk awards it only once',()=>{
  const escort=woodlandPlaytestFixture(data,'escort');
  assert.equal(escort.regionalMapAcquired,false);
  const assignment=advance(escort);
  const lines=assignment.dialogue.lines;
  const offer=lines.findIndex(([,text])=>text.startsWith('Oh, and feel free to take the map'));
  assert.ok(offer>0);
  assert.deepEqual(lines[offer+1].slice(0,2),['lyra',"Thanks! I'm sure it'll come in handy."]);
  const ready=finish(assignment);
  assert.equal(ready.quest,'ready');
  assert.equal(ready.regionalMapAcquired,false);
  const desk=placeWoodlandPlaytest(ready,'elder',[3,5,'up']);
  const taking=advance(desk);
  assert.equal(taking.regionalMapAcquired,false);
  assert.equal(taking.dialogue.lines[0][0],null);
  const awarded=advance(taking);
  assert.equal(awarded.regionalMapAcquired,true);
  assert.equal(awarded.dialogue.lines[awarded.dialogue.page][2],'regional-map-award');
  const persisted=roundTrip(finish(awarded));
  assert.equal(persisted.regionalMapAcquired,true);
  assert.doesNotMatch(dialogueText(advance(persisted)),/acquired|folds the map/);
});

test('explicitly skipping the map survives woodland travel, reload and Chapter 1 completion',()=>{
  const skipped=placeWoodlandPlaytest(woodlandPlaytestFixture(data,'entrance'),'village',[45,14,'right']);
  const woodland=walkVillage(skipped,'right');
  assert.equal(woodland.mapId,entranceId);
  assert.equal(roundTrip(woodland).regionalMapAcquired,false);
  const complete=woodlandPlaytestFixture(data,'complete');
  assert.equal(roundTrip(complete).regionalMapAcquired,false);
  const atDesk=placeWoodlandPlaytest(complete,'elder',[3,5,'up']);
  const acquired=roundTrip(finish(advance(atDesk)));
  assert.equal(acquired.finale,'complete');
  assert.equal(acquired.regionalMapAcquired,true);
});

test('version 1 woodland and completion saves migrate only when the acquisition flag is absent',()=>{
  for(const name of ['before-pr114-northern-crossroads','before-pr114-chapter1-complete']){
    const raw=readFileSync(new URL('./fixtures/'+name+'.json',import.meta.url),'utf8');
    const legacy=parseSave(raw,data,{edition});
    assert.equal(legacy.regionalMapAcquired,true,name);
    assert.equal(JSON.parse(serializeSave(legacy)).version,1);
    const envelope=JSON.parse(raw);
    envelope.game.regionalMapAcquired=false;
    const skipped=parseSave(JSON.stringify(envelope),data,{edition});
    assert.deepEqual(skipped,{...legacy,regionalMapAcquired:false});
  }

  const envelope=JSON.parse(serializeSave(woodlandPlaytestFixture(data,'escort')));
  delete envelope.game.regionalMapAcquired;
  assert.equal(parseSave(JSON.stringify(envelope),data,{edition}).regionalMapAcquired,false);
  const visited=placeWoodlandPlaytest(woodlandPlaytestFixture(data,'rangers'),'village');
  const returned=JSON.parse(serializeSave(visited));
  delete returned.game.regionalMapAcquired;
  assert.equal(parseSave(JSON.stringify(returned),data,{edition}).regionalMapAcquired,true);
});
