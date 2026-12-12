import {test} from 'node:test';
import assert from 'node:assert/strict';
import {celebratoryDialoguePortrait,dialoguePortraitSets,resolveDialoguePortrait} from '../src/data/dialogue-portraits.js';

test('party detail portraits resolve the complete approved expression sets',()=>{
  for(const id of ['lyra','halo','angel']){
    const set=dialoguePortraitSets[id];
    assert.equal(resolveDialoguePortrait([id]).expression,'neutral');
    assert.equal(new Set(set.expressions.map(expression=>
      resolveDialoguePortrait([id,,, {expression}]).url)).size,set.expressions.length);
    assert.match(celebratoryDialoguePortrait(id),new RegExp('/'+id+'/happy[.]png$'));
  }
  assert.match(celebratoryDialoguePortrait('buck'),/proud_approving[.]png$/);
  assert.equal(celebratoryDialoguePortrait('unillustrated'),undefined);
});

import {chapterOneJournal} from '../src/data/chapter1-journal.js';

test('journal discloses optional quests only after discovery and records completed stages',()=>{
  const village=chapterOneJournal({quest:'tipped'},'Investigate the bush.');
  assert.equal(chapterOneJournal({quest:'ready',opening:{buckCleared:false}},'Find the rangers.')
    .active[0].title,'Talk to Buck');
  assert.deepEqual(village.optional,[]);
  assert.deepEqual(village.completed,[]);
  assert.equal(village.active[0].title,'Investigate the rustling bush');
  const forest=chapterOneJournal({quest:'ready',woodland:{flags:['rangers','mary-spiritstone','beetle-nest-seen']}},'Find the cave.');
  assert.deepEqual(forest.optional.map(({id})=>id),['spiritstone','beetles']);
  assert.deepEqual(forest.completed.map(({id})=>id),['halo','rangers']);
  const cave=chapterOneJournal({quest:'ready',gauntAttempted:true,woodland:{flags:['rangers']}},'Find the cave.');
  assert.match(cave.active[0].description,/Return to Gaunt’s chamber/);
  const oldSave={quest:'ready',treasures:['spiritstone'],scriptedDefeats:['beetle_nest']};
  assert.deepEqual(chapterOneJournal(oldSave,'Find the rangers.').completed.map(({id})=>id),['halo','spiritstone','beetles']);
  const complete=chapterOneJournal({...oldSave,finale:'complete'},'Chapter 1 complete.');
  assert.deepEqual(complete.active,[]);
  assert.deepEqual(complete.completed.map(({id})=>id),['halo','rescue','escort','report','home','bedtime','spiritstone','beetles']);
});

import {readFileSync} from 'node:fs';
import {dataForEdition,mapsForEdition} from '../src/data/game-editions.js';
import {woodlandEdition} from '../src/data/woodland-phase1.js';
import {advanceExplorationEvent} from '../src/engine/proximity-events.js';
import {beginBuckPractice} from '../src/engine/buck-practice.js';
import {finishBuckPractice,interactVillage,mapForState,newGame,parseSave,serializeSave} from '../src/engine/willowbrook.js';

const records=Object.fromEntries(['characters','balance','skills','enemies','encounters','combos'].map(key=>
  [key,JSON.parse(readFileSync(new URL('../src/data/'+key+'.json',import.meta.url))).records]));
const data=dataForEdition(records,woodlandEdition);
const maps=mapsForEdition(woodlandEdition);
const advance=(state,choice)=>interactVillage(state,data,maps,choice);
const finishPages=state=>{
  for(let remaining=100;state.dialogue&&remaining;remaining--)state=advance(state);
  assert.equal(state.dialogue,null);
  return state;
};
const saveRoundTrip=state=>parseSave(serializeSave(state),data,{edition:woodlandEdition});
function tutorialChoice() {
  let state={...newGame(data,'normal',woodlandEdition),mapId:'elder',dialogue:null,x:6,y:3,facing:'up',quest:'escort',
    opening:{wakeSeen:true,titleSeen:true,dinner:0,tutorial:null,buckCleared:false}};
  state=advance(state);
  while(state.dialogue.page<state.dialogue.lines.length-1)state=advance(state);
  return state;
}

test('Whiskerpaw walks around occupied tiles, keeps his position, and allows skipping',()=>{
  const offered=tutorialChoice();
  const skipped=finishPages(advance(offered,1));
  assert.equal(skipped.quest,'ready');
  assert.equal(skipped.opening.tutorial,'declined');
  assert.equal(skipped.npcPositions,undefined);
  let walking=advance(offered,0);
  assert.ok(walking.scriptedEvent.steps.length>=2);
  while(walking.scriptedEvent){
    walking=advanceExplorationEvent(walking,mapForState(walking));
    const elder=mapForState(walking).npcs.find(({id})=>id==='elder');
    assert.notDeepEqual([elder.x,elder.y],[offered.x,offered.y]);
  }
  assert.match(walking.dialogue.lines[0][1],/settles comfortably into his chair/);
  const done=finishPages(walking);
  assert.equal(done.quest,'ready');
  assert.deepEqual(saveRoundTrip(done).npcPositions,done.npcPositions);
});

test('Buck offers optional practice and every outcome continues with the existing departure gate',()=>{
  const ready=finishPages(advance(tutorialChoice(),1));
  let state=advance({...ready,mapId:'village',x:45,y:14,facing:'right'});
  while(state.dialogue.page<state.dialogue.lines.length-1)state=advance(state);
  assert.equal(state.dialogue.choice,'buck-practice');
  assert.ok(finishPages(advance(state,1)).opening.buckCleared);
  const started=finishPages(advance(state,0));
  assert.equal(started.startBuckPractice,true);
  const {startBuckPractice,...before}=started;
  const depleted={...before,party:before.party.map(member=>({...member,hp:1,mp:0}))};
  const {battle}=beginBuckPractice(depleted,data);
  assert.equal(battle.foes[0].name,'Buck');
  assert.equal(data.enemies[battle.foes[0].definition].xp,0);
  assert.equal(battle.allowFlee,undefined);
  assert.ok(battle.party.every(member=>member.hp===member.stats.hp));
  for(const outcome of ['victory','defeat','stopped']){
    const done=finishPages(finishBuckPractice(depleted,outcome));
    assert.deepEqual(done.party,depleted.party);
    assert.deepEqual(done.encounter,depleted.encounter);
    assert.deepEqual(done.bestiary,depleted.bestiary);
    assert.deepEqual(done.checkpoint,depleted.checkpoint);
    assert.equal(done.opening.buckCleared,true);
  }
});

test('redesigned recruitment tree changes collision while an old save on its new tile loads',()=>{
  const legacy=mapsForEdition().village;
  assert.equal(legacy.tiles[26][22],'#');
  assert.equal(maps.village.tiles[26][22],'g');
  assert.equal(maps.village.tiles[29][22],'#');
  const game={...newGame(data,'normal',woodlandEdition),mapId:'village',dialogue:null,opening:{wakeSeen:true,titleSeen:true,dinner:0,tutorial:null,buckCleared:false},x:22,y:29};
  const recovered=saveRoundTrip(game);
  assert.notDeepEqual([recovered.x,recovered.y],[22,29]);
  assert.equal(recovered.quest,'opening');
  assert.equal(maps.village.art.find(prop=>prop.haloBush).haloBush,true);
});

test('the old bypass stays blocked and existing Stumpcrusher and inspection progress open the trail',()=>{
  const ready=finishPages(advance(tutorialChoice(),1));
  const travel={...ready,mapId:'brookside_trail',x:17,y:21,facing:'down',
    opening:{...ready.opening,buckCleared:true},encounter:{zone:'woodland',steps:0,threshold:null}};
  const before=mapForState(travel);
  assert.equal(before.terrain[22][17],'p');
  assert.match(before.tiles[22].slice(11,22),/^#+$/);
  const scene=advance(travel);
  assert.equal(scene.dialogue.woodlandScene.id,'fallenTree');
  const cleared=saveRoundTrip(finishPages(scene));
  assert.equal(mapForState(cleared).tiles[22][17],'.');
  assert.equal(mapForState(cleared).tiles[22][13],'#');
  const oldBypass=saveRoundTrip({...travel,x:13,y:22});
  assert.equal(oldBypass.x,13);
  assert.equal(oldBypass.y,23);
  const wonAlready=saveRoundTrip({...travel,scriptedDefeats:['guard_boar']});
  assert.deepEqual(wonAlready.scriptedDefeats,['guard_boar']);
  assert.equal(mapForState(wonAlready).tiles[22][17],'.');
});

import {walkable} from '../src/engine/exploration.js';
import {boundaryTrailSegments} from '../src/ui/woodland-phase1-art.js';

test('only real outdoor connections extend trail paint past the edge',()=>{
  const outdoor=Object.entries(maps).filter(([,map])=>map.zone==='woodland');
  assert.equal(outdoor.length,8);
  for(const [id,map] of outdoor){
    const links=boundaryTrailSegments(map);
    assert.equal(links.length,map.doors.length,id);
    for(const {x,y,dx,dy} of links){
      assert.equal(Math.abs(dx)+Math.abs(dy),1);
      assert.ok(walkable(map,x,y));
      const next=map.doors.find(door=>door.x===x&&door.y===y);
      assert.ok(walkable(maps[next.map],next.toX,next.toY));
    }
    for(const [x,y] of map.trailApproachPaint){
      assert.ok(walkable(map,x,y));
      assert.equal(map.mainTrail[y][x],false);
    }
  }
  assert.deepEqual(maps.woodland_entrance.trailApproachPaint,[[44,30],[45,30],[46,30]]);
});

import {resolvePartyRound} from '../src/engine/party-battle.js';

test('the practice combat resolver can actually win or lose without writing exploration rewards',()=>{
  const ready=finishPages(advance(tutorialChoice(),1));
  const before={...ready,party:ready.party.map(hero=>({...hero,hp:1,mp:0})),
    encounter:{zone:null,steps:0,threshold:null,seed:42}};
  for(const skill of ['attack','defend']){
    let {battle,rng}=beginBuckPractice(before,data);
    for(let round=0;battle.outcome==='active'&&round<150;round++){
      const commands=battle.party.filter(hero=>hero.hp>0).map(({id})=>
        skill==='attack'?{actor:id,skill,target:battle.foes[0].id}:{actor:id,skill});
      battle=resolvePartyRound(battle,commands,data,rng);
    }
    assert.equal(battle.outcome,skill==='attack'?'victory':'defeat');
    assert.deepEqual(battle.party.map(hero=>hero.xp),before.party.map(hero=>hero.xp));
    assert.deepEqual(finishPages(finishBuckPractice(before,battle.outcome)).party,before.party);
  }
});
