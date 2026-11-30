import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {maps} from '../src/data/willowbrook.js';
import {newGame, findTarget, interactVillage, walkVillage, changeDifficulty, serializeSave, parseSave} from '../src/engine/willowbrook.js';

const load = name => JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url))).records;
const data = {characters:load('characters'),balance:load('balance')};
const at = (s,mapId,x,y,facing) => ({...s,mapId,x,y,facing,dialogue:null});
function speak(state) {
  state = interactVillage(state,data);
  while (state.dialogue) state=interactVillage(state,data);
  return state;
}

test('ordered Willowbrook quest gates, escort transition and exactly one HP reward',()=>{
  let s=newGame(data,'normal');
  const hp=s.party[0].stats.hp;
  const parent=interactVillage(at(s,'home',4,3,'down'),data);
  assert.equal(parent.dialogue.lines[0][0],'father');
  const elder = state=>at(state,'elder',6,3,'up');
  const duck = state=>at(state,'village',32,15,'down');
  const bush = state=>at(state,'village',44,14,'up');
  const exit = state=>at(state,'village',45,14,'right');
  assert.equal(s.mapId,'home');
  assert.equal(speak(duck(s)).quest,'opening');
  assert.equal(speak(bush(s)).quest,'opening');
  assert.equal(walkVillage(exit(s),'right').x,45);
  s=speak(elder(s));
  assert.equal(s.quest,'looking');
  assert.equal(speak(bush(s)).quest,'looking');
  s=speak(duck(s));
  assert.equal(s.quest,'tipped');
  s=speak(bush(s));
  assert.deepEqual([s.quest,s.party.length,s.followers[0].id],['escort',1,'halo']);
  s=walkVillage(at(s,'village',37,8,'up'),'up');
  assert.equal(s.mapId,'elder');
  assert.deepEqual(s.followers,[{id:'halo',x:6,y:5}]);
  s=speak(elder(s));
  assert.equal(s.quest,'ready');
  assert.equal(s.party[0].hp,hp+5);
  assert.equal(s.party[0].stats.hp,hp+5);
  assert.deepEqual(s.party.map(p=>[p.id,p.level,p.xp]),[['lyra',1,0],['halo',1,0]]);
  assert.deepEqual(speak(elder(s)).party,s.party);
  assert.match(walkVillage(exit(s),'right').dialogue.lines[0][1],/trail is open/i);
  assert.equal(speak(bush(s)).followers.length,1);
  assert.deepEqual(parseSave(serializeSave(s),data),s);
});
test('bed recovery and home-only difficulty preserve progress, and portable saves reject incompatible input',()=>{
  let s=newGame(data,'easy');
  s.party[0].hp=1;
  s.party[0].mp=0;
  s=speak(at(s,'home',2,3,'up'));
  assert.equal(s.party[0].hp,s.party[0].stats.hp);
  assert.equal(s.party[0].mp,s.party[0].stats.mp);
  assert.deepEqual(s.checkpoint,{mapId:'home',x:3,y:3});
  const v=at(s,'village',20,8,'right');
  assert.equal(changeDifficulty(v,'hard'),v);
  const hard=changeDifficulty(s,'hard');
  assert.equal(hard.difficulty,'hard');
  assert.deepEqual(hard.party,s.party);
  assert.throws(()=>parseSave(serializeSave({...s,x:-1}),data),/Invalid Willowbrook/);
  assert.throws(()=>parseSave(serializeSave({...s,quest:'ready'}),data),/progress data/);
  assert.throws(()=>parseSave('{"format":"paw-quest","version":999}',data),/Unsupported/);
  assert.throws(()=>serializeSave(interactVillage(at(s,'home',2,3,'up'),data)),/Finish the conversation/);
  const roamingTile=at(s,'village',19,11,'right');
  assert.equal(parseSave(serializeSave(roamingTile),data).x,19);
});
test('all blocking scenery footprints and transitions leave a route to required interactions',()=>{
  for (const [id,map] of Object.entries(maps)) {
    for (const item of map.art.filter(i=>i.block)) {
      const [x,y,w,h]=item.block;
      for (let i=x;i<x+w;i++) for (let j=y;j<y+h;j++) assert.equal(map.tiles[j][i],'#',id+' '+item.art);
    }
  }
});


test('the kitchen furniture blocks movement and old counter saves still load',()=>{
  const state=newGame(data,'normal');
  for (const x of [8,9,11]) {
    const next=walkVillage(at(state,'home',x,3,'up'),'up');
    assert.deepEqual([next.x,next.y],[x,3]);
  }
  const side=walkVillage(at(state,'home',7,2,'right'),'right');
  assert.deepEqual([side.x,side.y],[7,2]);
  const table=walkVillage(at(state,'home',11,7,'up'),'up');
  assert.deepEqual([table.x,table.y],[11,7]);
  assert.equal(walkVillage(table,'left').x,10);
  assert.equal(findTarget(at(state,'home',12,3,'right')).id,'difficulty-book');
  const old=at(state,'home',10,2,'down');
  const restored=parseSave(serializeSave(old),data);
  assert.deepEqual(restored,{...old,x:11,y:3});
});
