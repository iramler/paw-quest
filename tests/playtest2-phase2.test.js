import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {advanceExplorationEvent} from '../src/engine/proximity-events.js';
import {beginBuckPractice} from '../src/engine/buck-practice.js';
import {boundaryTrailSegments,woodlandProps} from '../src/ui/woodland-phase1-art.js';
import {celebratoryDialoguePortrait,dialoguePortraitSets,resolveDialoguePortrait} from '../src/data/dialogue-portraits.js';
import {chapterOneJournal} from '../src/data/chapter1-journal.js';
import {scripts} from '../src/data/willowbrook-dialogue.js';
import {dataForEdition,mapsForEdition} from '../src/data/game-editions.js';
import {finishBuckPractice,interactVillage,mapForState,newGame,parseSave,serializeSave} from '../src/engine/willowbrook.js';
import {resolvePartyRound} from '../src/engine/party-battle.js';
import {walkable} from '../src/engine/exploration.js';
import {woodlandEdition} from '../src/data/woodland-phase1.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';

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

test('redesigned opening Mom exchange is optional and preserves the opening save state',()=>{
  const start=finishPages(newGame(data,'normal',woodlandEdition));
  const state={...start,x:11,y:3,facing:'left'};
  const conversation=advance(state);
  assert.equal(conversation.dialogue.lines,scripts.mom);
  assert.deepEqual(conversation.dialogue.lines.slice(4,8).map(page=>{
    const {character,expression}=resolveDialoguePortrait(page);
    return [character,expression];
  }),[['mother','warm_proud'],['lyra','excited'],['mother','delighted'],['lyra','annoyed']]);
  assert.equal(conversation.dialogue.lines[3][2],'mother-gesture');
  const done=saveRoundTrip(finishPages(conversation));
  assert.equal(done.quest,start.quest);
  assert.deepEqual(done.opening,start.opening);
  assert.deepEqual(done.party,start.party);
});

test('Whiskerpaw walks around occupied tiles, keeps his position, and allows skipping',()=>{
  const offered=tutorialChoice();
  const skipped=finishPages(advance(offered,1));
  assert.equal(skipped.quest,'ready');
  assert.equal(skipped.opening.tutorial,'declined');
  assert.equal(skipped.npcPositions,undefined);
  assert.deepEqual(saveRoundTrip(skipped).opening,skipped.opening);
  const byChair={...offered,x:9,y:2};
  let walking=advance(byChair,0);
  assert.ok(walking.scriptedEvent.steps.length>=2);
  while(walking.scriptedEvent){
    walking=advanceExplorationEvent(walking,mapForState(walking));
    const elder=mapForState(walking).npcs.find(({id})=>id==='elder');
    assert.notDeepEqual([elder.x,elder.y],[byChair.x,byChair.y]);
  }
  assert.match(walking.dialogue.lines[0][1],/settles comfortably into his chair/);
  assert.deepEqual(walking.dialogue.lines.slice(scripts.tutorialYes.length,scripts.tutorialYes.length+scripts.tutorial.length),scripts.tutorial);
  const abilities=scripts.tutorial.slice(19,33).filter(page=>page[0]!==null);
  assert.deepEqual(abilities.map(page=>{
    const {character,expression}=resolveDialoguePortrait(page);
    return [character,expression];
  }),[['elder','neutral'],['lyra','excited'],['elder','warm_proud'],['lyra','excited'],
    ['elder','neutral'],['elder','thoughtful'],['elder','neutral'],['lyra','excited'],['halo','happy']]);
  const done=finishPages(walking);
  assert.equal(done.quest,'ready');
  assert.deepEqual(saveRoundTrip(done).npcPositions,done.npcPositions);
  assert.equal(saveRoundTrip(done).opening.tutorial,'completed');
});

test('Buck offers optional practice and every outcome continues with the existing departure gate',()=>{
  const ready=finishPages(advance(tutorialChoice(),1));
  let state=advance({...ready,mapId:'village',x:45,y:14,facing:'right'});
  while(state.dialogue.page<state.dialogue.lines.length-1)state=advance(state);
  assert.equal(state.dialogue.choice,'buck-practice-intro');
  assert.ok(finishPages(advance(state,2)).opening.buckCleared);
  const started=finishPages(advance(state,0));
  assert.equal(started.startBuckPractice,'standard');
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
  const treeArt=woodlandProps(before).filter(prop=>prop.art==='fallen-log');
  assert.equal(treeArt.length,1);
  assert.ok(treeArt[0].x<17&&treeArt[0].x+treeArt[0].w>18);
  const scene=advance(travel);
  assert.equal(scene.dialogue.woodlandScene.id,'fallenTree');
  const cleared=saveRoundTrip(finishPages(scene));
  assert.equal(mapForState(cleared).tiles[22][17],'.');
  assert.equal(mapForState(cleared).tiles[22][13],'#');
  const besideTrail=woodlandProps(mapForState(cleared)).find(prop=>prop.art==='fallen-log');
  assert.ok(besideTrail.x+besideTrail.w<17.5);
  assert.equal(mapForState(cleared).tiles[23][16],'#');
  assert.equal(mapForState(cleared).tiles[23][17],'.');
  const oldBypass=saveRoundTrip({...travel,x:13,y:22});
  assert.equal(oldBypass.x,13);
  assert.equal(oldBypass.y,23);
  const wonAlready=saveRoundTrip({...travel,scriptedDefeats:['guard_boar']});
  assert.deepEqual(wonAlready.scriptedDefeats,['guard_boar']);
  assert.equal(mapForState(wonAlready).tiles[22][17],'.');
});

test('only real outdoor connections extend trail paint past the edge',()=>{
  const outdoor=Object.entries(maps).filter(([,map])=>map.zone==='woodland');
  assert.equal(outdoor.length,8);
  for(const [id,map] of outdoor){
    const links=boundaryTrailSegments(map);
    const edgeDoors=map.doors.filter(({x,y,lane})=>!lane&&
      (x===0||y===0||y===map.tiles.length-1||x===map.tiles[y].length-1));
    assert.equal(links.length,edgeDoors.length,id);
    for(const {x,y,dx,dy} of links){
      assert.equal(Math.abs(dx)+Math.abs(dy),1);
      assert.ok(walkable(map,x,y));
      const next=map.doors.find(door=>door.x===x&&door.y===y);
      assert.ok(walkable(maps[next.map],next.toX,next.toY));
      const lanes=links.find(link=>link.x===x&&link.y===y).lanes;
      for(const lane of lanes){
        assert.ok(map.doors.some(door=>door.id===next.id&&door.x===x-dy*lane&&door.y===y+dx*lane),id);
      }
    }
    for(const [x,y] of map.trailApproachPaint){
      assert.ok(walkable(map,x,y));
      assert.equal(map.mainTrail[y][x],false);
    }
  }
  const lanes=(id,x,y)=>boundaryTrailSegments(maps[id]).find(link=>link.x===x&&link.y===y).lanes;
  assert.deepEqual(lanes('woodland_entrance',0,17),[0,-1,1]);
  assert.equal(lanes('woodland_entrance',47,12).length,4);
  assert.deepEqual(lanes('ranger_encampment',13,23),[0,-1,1]);
  assert.deepEqual(lanes('hidden_hollow',11,0),[0]);
  assert.deepEqual(lanes('rocky_foothills',37,28),[0]);
  assert.deepEqual(maps.woodland_entrance.trailApproachPaint,[[44,30],[45,30],[46,30]]);
});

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

test('version 1 saves retain representative progression from Willowbrook through completion',()=>{
  const fixture=profile=>woodlandPlaytestFixture(data,profile);
  const ready=finishPages(advance(tutorialChoice(),1));
  const approach=placeWoodlandPlaytest(fixture('entrance'),'brookside_trail',[17,21,'down']);
  const cases=[
    ['before recruitment',{...fixture('opening'),quest:'tipped'}],
    ['after recruitment',fixture('escort')],
    ['before the tutorial',fixture('escort')],
    ['after the tutorial',ready],
    ['after departure',fixture('entrance')],
    ['before the tree interaction',approach],
    ['after the tree interaction',finishPages(advance(approach))],
    ['after prior tree inspection',{...approach,woodland:{...approach.woodland,flags:['fallen-tree']}}],
    ['after Stumpcrusher',fixture('guard-cleared')],
    ['after purification',fixture('cave-return')],
    ['after chapter completion',fixture('complete')],
  ];
  for(const [stage,game] of cases){
    const raw=serializeSave(game);
    assert.equal(JSON.parse(raw).version,1,stage);
    const loaded=parseSave(raw,data,{edition:woodlandEdition});
    for(const key of ['mapId','quest','opening','woodland','finale','radiantUnlocked','treasures','scriptedDefeats','checkpoint']){
      assert.deepEqual(loaded[key],game[key],stage+' · '+key);
    }
    assert.deepEqual(loaded.party,game.party,stage+' · party resources and progression');
  }
});
