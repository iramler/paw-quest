import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {maps,villageMap} from '../src/data/willowbrook.js';
import {scripts,dinners} from '../src/data/willowbrook-dialogue.js';
import {directions,walkable} from '../src/engine/exploration.js';
import {newGame,findTarget,interactVillage,dialogueChoices,walkVillage,changeDifficulty,serializeSave,parseSave,objectives,canCancelDialogue,cancelVillageDialogue} from '../src/engine/willowbrook.js';

const load = name => JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url))).records;
const data = {characters:load('characters'),balance:load('balance')};
const at = (s,mapId,x,y,facing) => ({...s,mapId,x,y,facing});
const act = (s,selection) => interactVillage(s,data,maps,selection);
const roundtrip = s=>parseSave(serializeSave(s),data);
const elder = s=>at(s,'elder',6,3,'up');
const hazel = s=>at(s,'village',24,23,'up');
const bush = s=>at(s,'village',24,25,'up');
const exit = s=>at(s,'village',45,14,'right');
const bed = s=>at(s,'home',2,3,'up');

function advance(state) {
  while (state.dialogue && !dialogueChoices(state.dialogue)) state=act(state);
  return state;
}
function leaveHome(state) {
  return walkVillage(at(state,'home',7,7,'down'),'down');
}
function playStart() {
  return act(leaveHome(advance(newGame(data))));
}
function escort() {
  const assigned=advance(act(elder(playStart())));
  const tipped=advance(act(hazel(assigned)));
  return advance(act(bush(tipped)));
}
function authorize(choice=1) {
  return advance(act(advance(act(elder(escort()))),choice));
}

test('starts on Normal and plays the wake and first title only once per save',()=>{
  let state=newGame(data);
  assert.equal(state.difficulty,'normal');
  assert.equal(state.mapId,'home');
  assert.equal(state.dialogue.lines,scripts.wake);
  assert.equal(walkVillage(state,'down'),state);
  assert.throws(()=>serializeSave(state),/Finish the scene/);
  state=roundtrip(advance(state));
  assert.equal(state.opening.wakeSeen,true);
  assert.equal(state.opening.titleSeen,false);
  state=leaveHome(state);
  assert.equal(state.mapId,'village');
  assert.equal(state.chapterTitle,true);
  assert.equal(walkVillage(state,'right'),state);
  assert.throws(()=>serializeSave(state),/Finish the scene/);
  state=roundtrip(act(state));
  assert.equal(state.opening.titleSeen,true);
  assert.equal(leaveHome(state).chapterTitle,false);
});

test('optional household lines, dinner order across saves, and mirror changes',()=>{
  let state=advance(newGame(data));
  assert.equal(act(at(state,'home',11,3,'left')).dialogue.lines,scripts.mom);
  assert.equal(act(at(state,'home',4,2,'up')).dialogue.lines[0][1], 'Stories about brave adventurers. Maybe someday someone will write a book about me!');
  assert.equal(act(at(state,'home',11,3,'up')).dialogue.lines[0][1],"I wonder what's for dinner.");
  assert.equal(act(bed(state)).dialogue.lines[0][1],'I just woke up!');
  const meals=[...dinners,dinners[0]];
  for (const food of meals) {
    state=act(at(state,'home',4,3,'down'));
    const dinner=state.dialogue.lines.find(([speaker])=>speaker==='father');
    assert.equal(dinner[1],`Are you planning on being home for dinner? We're having ${food}.`);
    assert.equal(dinner[3].expression,'warm_proud');
    state=roundtrip(advance(state));
  }
  state=act(at(state,'home',3,2,'up'));
  assert.deepEqual(dialogueChoices(state.dialogue),['Easy','Normal','Hard']);
  assert.equal(state.dialogue.lines[0][1],'What kind of adventure am I ready for?');
  const changed=roundtrip(act(state,2));
  assert.equal(changed.difficulty,'hard');
  assert.equal(changed.quest,state.quest);
  assert.deepEqual(changed.party,state.party);
  const outside=exit(changed);
  assert.equal(changeDifficulty(outside,'easy'),outside);
});

test('mentor, Hazel, bush and Buck enforce the ordered recruitment sequence',()=>{
  let state=playStart();
  assert.equal(act(hazel(state)).dialogue.lines,scripts.hazelBefore);
  assert.equal(advance(act(hazel(state))).quest,'opening');
  assert.equal(act(bush(state)).dialogue,null);
  assert.equal(act(exit(state)).dialogue.lines,scripts.buckBefore);
  assert.equal(walkVillage(exit(state),'right').x,45);
  state=advance(act(elder(state)));
  assert.equal(state.quest,'looking');
  assert.equal(act(bush(state)).dialogue,null);
  assert.equal(act(exit(state)).dialogue.lines,scripts.buckLooking);
  state=roundtrip(advance(act(hazel(state))));
  assert.equal(state.quest,'tipped');
  assert.equal(act(exit(state)).dialogue.lines,scripts.buckLooking);
  assert.equal(act(hazel(state)).dialogue.lines,scripts.hazelRepeat);
  const discovery=act(bush(state));
  assert.equal(discovery.dialogue.lines,scripts.discovery);
  assert.deepEqual(discovery.dialogue.lines.at(-1),['notification','Halo is coming with you!']);
  assert.ok(discovery.dialogue.lines.every(([, ,effect])=>effect!=='recruited'));
  state=roundtrip(advance(discovery));
  assert.deepEqual([state.quest,state.party.length,state.followers[0].id],['escort',1,'halo']);
  assert.equal(act(bush(state)).dialogue,null);
  assert.equal(act(exit(state)).dialogue.lines,scripts.buckEscort);
  assert.equal(walkVillage(exit(state),'right').x,45);
  state=walkVillage(at(state,'village',37,8,'up'),'up');
  assert.equal(state.mapId,'elder');
  assert.deepEqual(state.followers,[{id:'halo',x:6,y:5}]);
});

test('Heartstone is applied before either tutorial choice and departure waits for farewell',()=>{
  for (const choice of [0,1]) {
    const before=escort();
    const hp=before.party[0].stats.hp;
    let recruitment=act(elder(before));
    while(recruitment.dialogue.lines[recruitment.dialogue.page][2]!=='recruited')recruitment=act(recruitment);
    assert.deepEqual(recruitment.dialogue.lines[recruitment.dialogue.page],['notification','Halo has joined your party!','recruited']);
    assert.equal(recruitment.party[1].id,'halo');
    const prompt=advance(recruitment);
    assert.deepEqual(dialogueChoices(prompt.dialogue),['Yes, please!', "I think I'm ready!"]);
    assert.equal(prompt.opening.heartstone,true);
    assert.equal(prompt.party[0].stats.hp,hp+5);
    assert.equal(prompt.party[0].hp,hp+5);
    assert.equal(act(prompt),prompt);
    let s=act(prompt,choice);
    assert.equal(s.quest,'escort');
    assert.equal(walkVillage(exit(s),'right').x,45);
    assert.deepEqual(s.dialogue.lines,choice===0
      ? [...scripts.tutorialYes,...scripts.tutorial,...scripts.farewell]
      : [...scripts.tutorialNo,...scripts.farewell]);
    s=roundtrip(advance(s));
    assert.equal(s.quest,'ready');
    assert.equal(s.opening.tutorial,choice===0?'completed':'declined');
    assert.equal(objectives[s.quest],'Find Gaunt in his cave beyond the woodland trail.');
    assert.deepEqual(s.party.map(p=>[p.id,p.level,p.xp]),[['lyra',1,0],['halo',1,0]]);
    assert.equal(findTarget(exit(s)).id,'buck');
    const menu=advance(act(elder(s)));
    assert.match(menu.dialogue.lines[0][1],/reminder/);
    assert.deepEqual(dialogueChoices(menu.dialogue),['Remind me about adventuring.','Just saying hello!']);
    const confirmation=advance(act(menu,0));
    assert.equal(act(confirmation,1).dialogue,null);
    const reminder=act(confirmation,0);
    assert.equal(reminder.dialogue.lines,scripts.tutorial);
    assert.equal(canCancelDialogue(reminder),true);
    assert.equal(cancelVillageDialogue(reminder).dialogue,null);
    assert.equal(canCancelDialogue(act(prompt,0)),false);
    assert.equal(act(menu,1).dialogue.lines,scripts.mentorHello);
    assert.deepEqual(advance(act(advance(act(menu,0)),0)).party,s.party);
    assert.equal(s.opening.buckCleared,false);
    for (const [x,y,facing] of [[45,14,'right'],[46,13,'down'],[46,15,'up']]) {
      const blocked=at(s,'village',x,y,facing);
      assert.equal(walkVillage(blocked,facing).mapId,'village');
    }
    let farewell=act(exit(s));
    assert.equal(farewell.dialogue.lines,scripts.buckReady);
    const exchange=[];
    while(farewell.dialogue.lines[farewell.dialogue.page][2]!=='buck-step'){
      const [speaker,line]=farewell.dialogue.lines[farewell.dialogue.page];
      if(speaker)exchange.push([speaker,line]);
      assert.equal(farewell.opening.buckCleared,false);
      assert.equal(canCancelDialogue(farewell),false);
      assert.equal(walkable(villageMap(farewell),46,14),false);
      farewell=act(farewell);
    }
    const proud=exchange.findIndex(([,line])=>line==="I'll make you proud, Buck!");
    assert.notEqual(proud,-1);
    assert.deepEqual(exchange.slice(proud,proud+2),[
      ['lyra',"I'll make you proud, Buck!"],['buck','You already have, Lyra.'],
    ]);
    assert.equal(farewell.dialogue.lines[farewell.dialogue.page][2],'buck-step');
    assert.equal(farewell.opening.buckCleared,false);
    assert.equal(walkVillage(farewell,'right'),farewell);
    const cleared=roundtrip(act(farewell));
    assert.equal(cleared.opening.buckCleared,true);
    assert.equal(findTarget(exit(cleared)).id,'exit');
    assert.equal(act(at(cleared,'village',45,14,'up')).dialogue.lines.length,scripts.buckReady.length-1);
    assert.equal(walkVillage(exit(cleared),'right').mapId,'lower');
  }
});

test('bed refusal leaves resources alone, and bed acceptance fully restores the party',()=>{
  const state=authorize();
  const spent={...state,party:state.party.map(hero=>({...hero,hp:1,mp:0}))};
  const prompt=act(bed(spent));
  assert.deepEqual(dialogueChoices(prompt.dialogue),['Yes','No']);
  assert.deepEqual(act(prompt,1).party,spent.party);
  assert.deepEqual(roundtrip(act(prompt,0)).party,state.party);
});

test('Thimble branches without reward and the foxes repeat No until Yes',()=>{
  const state=playStart();
  const thimble=s=>at(s,'village',21,9,'right');
  assert.equal(act(thimble(state)).dialogue.lines,scripts.thimbleBefore);
  const asked=advance(act(thimble({...state,quest:'looking'})));
  for (const [choice,script] of [[0,'thimbleYes'],[1,'thimbleNo']]) {
    const choiceResult=act(asked,choice);
    assert.deepEqual(choiceResult.dialogue.lines,[...scripts[script],...scripts.thimbleThanks]);
    assert.deepEqual(advance(choiceResult).party,state.party);
  }
  let dragon=advance(act(at({...state,quest:'looking'},'village',25,12,'up')));
  assert.equal(dragon.dialogue.lines,scripts.foxes);
  for (let i=0;i<3;i++) {
    const repeat=act(dragon,1);
    const originalPersuasion=[scripts.foxNo[0],['poppy','Are you sure?']];
    assert.deepEqual(repeat.dialogue.lines,i===0?originalPersuasion:[...scripts.foxStraighten,...originalPersuasion]);
    dragon=advance(repeat);
    assert.deepEqual(dialogueChoices(dragon.dialogue),['Yes','No']);
    assert.equal(act(dragon),dragon);
  }
  assert.equal(act(dragon,0).dialogue.lines,scripts.foxYes);
});

test('all nine outdoor residents are reachable, and Moss has four separate flowers',()=>{
  const map=maps.village;
  const reachable=new Set(), queue=[[20,8]];
  while (queue.length) {
    const [x,y]=queue.pop(), key=x+','+y;
    if (reachable.has(key)||!walkable(map,x,y)) continue;
    reachable.add(key);
    for (const [dx,dy] of Object.values(directions)) queue.push([x+dx,y+dy]);
  }
  const residents=map.npcs.filter(n=>!n.object);
  assert.equal(residents.length,9);
  for (const npc of residents) {
    assert.ok(Object.values(directions).some(([dx,dy])=>reachable.has((npc.x+dx)+','+(npc.y+dy))),npc.id);
  }
  assert.equal(map.art.filter(item=>item.art==='garden-flower').length,4);
  assert.equal(walkable(map,46,14),false);
  assert.equal(walkable(villageMap({quest:'ready',opening:{buckCleared:true}}),46,14),true);
});

test('opening saves migrate without repeated scenes or reward, and malformed progress is rejected',()=>{
  const state=authorize();
  const {opening:discard,...legacy}=state;
  const restored=roundtrip(legacy);
  assert.equal(restored.opening.tutorial,'legacy');
  assert.equal(restored.opening.wakeSeen,true);
  assert.equal(restored.opening.buckCleared,false);
  assert.equal(roundtrip(at(legacy,'lower',1,13,'right')).opening.buckCleared,true);
  assert.equal(!!leaveHome(restored).chapterTitle,false);
  assert.deepEqual(restored.party,state.party);
  const oldDeparture=walkVillage(at(restored,'village',43,14,'right'),'right');
  assert.equal(oldDeparture.dialogue.lines,scripts.buckReady);
  assert.equal(oldDeparture.opening.buckCleared,false);
  assert.equal(roundtrip(advance(oldDeparture)).opening.buckCleared,true);
  assert.notEqual(roundtrip(at(legacy,'village',22,9,'down')).y,9);
  assert.throws(()=>roundtrip({...state,x:-1}),/Invalid Willowbrook/);
  assert.throws(()=>roundtrip({...state,opening:{...state.opening,heartstone:false}}),/progress data/);
  assert.throws(()=>parseSave('{"format":"paw-quest","version":999}',data),/Unsupported/);
});

test('blocking scenery retains collision and old kitchen saves still load',()=>{
  for (const [id,map] of Object.entries(maps)) {
    for (const item of map.art.filter(i=>i.block)) {
      const [x,y,w,h]=item.block;
      for (let i=x;i<x+w;i++) for (let j=y;j<y+h;j++) assert.equal(map.tiles[j][i],'#',id+' '+item.art);
    }
  }
  const state=advance(newGame(data));
  for (const x of [8,9,11]) {
    const next=walkVillage(at(state,'home',x,3,'up'),'up');
    assert.deepEqual([next.x,next.y],[x,3]);
  }
  const side=walkVillage(at(state,'home',7,2,'right'),'right');
  assert.deepEqual([side.x,side.y],[7,2]);
  const table=walkVillage(at(state,'home',11,7,'up'),'up');
  assert.deepEqual([table.x,table.y],[11,7]);
  assert.equal(walkVillage(table,'left').x,10);
  assert.equal(findTarget(at(state,'home',3,2,'up')).id,'mirror');
  const old=at(state,'home',10,2,'down');
  assert.deepEqual(roundtrip(old),{...old,x:11,y:3});
  assert.equal(walkVillage(at(state,'home',3,2,'up'),'up').y,2);
  const oldMirrorTile=at(state,'home',3,1,'down');
  assert.deepEqual(roundtrip(oldMirrorTile),{...oldMirrorTile,y:2});
});

test('the approved urgent Wibble has a nonverbal beat before Whiskerpaw responds',()=>{
  const rescue=act(elder(escort())).dialogue.lines;
  const appeal=rescue.findIndex(([,text])=>text==='Someone who needs help?');
  assert.deepEqual(rescue.slice(appeal,appeal+4).map(page=>page.slice(0,3).filter(part=>part!==undefined)),[
    ['lyra','Someone who needs help?'],
    ['halo','Wibble!'],
    [null,'Halo flutters urgently. Whiskerpaw watches the exchange thoughtfully.','urgent-wibble'],
    ['elder','Hmm. Perhaps Halo came to Willowbrook looking for help.'],
  ]);
});

test('Heartstone changes stats only on the reward page',()=>{
  let state=act(elder(escort()));
  const hp=state.party[0].stats.hp;
  while(state.dialogue.lines[state.dialogue.page+1]?.[2]!=='upgrade:heartstone:award') {
    assert.equal(state.party[0].stats.hp,hp);
    state=act(state);
  }
  assert.equal(state.party[0].stats.hp,hp);
  state=act(state);
  assert.equal(state.dialogue.lines[state.dialogue.page][2],'upgrade:heartstone:award');
  assert.equal(state.party[0].stats.hp,hp+5);
  assert.equal(advance(state).party[0].stats.hp,hp+5);
});
