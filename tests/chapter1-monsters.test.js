import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {chapter1Monsters} from '../src/data/chapter1-monsters.js';
import {dataForEdition,progressionKey} from '../src/data/game-editions.js';
import {boarGuard,beetleGuard,woodlandEdition as edition} from '../src/data/woodland-phase1.js';
import {bestiaryDisclosure} from '../src/data/bestiary.js';
import {decodeBattleContinuation,encodeBattleContinuation} from '../src/engine/battle-continuation.js';
import {parseSave,serializeSave,findTarget,interactVillage} from '../src/engine/willowbrook.js';
import {beginEncounter,finishEncounter} from '../src/engine/woodland.js';
import {createBattleSession} from '../src/ui/battle-session.js';
import {enemySprite} from '../src/ui/enemy-art.js';
import {woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';
import {data as original} from '../tools/simulate-trail.mjs';

const data=dataForEdition(original,edition);
const fixture=key=>woodlandPlaytestFixture(data,key);
const mechanics=({name,description,...record})=>record;
const records=Object.entries(chapter1Monsters);

test('nine distinct approved production sprites resolve by edition and match their original hashes and dimensions',()=>{
  const sizes=[58,58,85,78,112,98,98,85,85];
  assert.equal(records.length,sizes.length);
  const distinct=new Set();
  for(const [index,[id,asset]] of records.entries()){
    const selected=enemySprite(id,edition);
    assert.match(selected,new RegExp('/trail/chapter1/'+asset.id+'[.]png$'));
    assert.notEqual(selected,enemySprite(id));
    const bytes=readFileSync(new URL(selected));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),asset.sha256);
    assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20),bytes[24],bytes[25]],[512,512,8,6]);
    const [left,top,right,bottom]=asset.content_box;
    assert.ok(left>=0&&top>=0&&right>left&&bottom>top&&right<=512&&bottom<=512);
    assert.equal(asset.visible_height_percent_of_lyra,sizes[index]);
    distinct.add(selected);
  }
  assert.equal(distinct.size,9);
  assert.match(enemySprite('green_slime'),/green_slime[.]webp$/);
  assert.equal(enemySprite('iron_beetle'),enemySprite('cave_beetle'));
});

test('the redesigned bestiary names all nine and only adjusts the approved attack ratings',()=>{
  assert.equal(dataForEdition(original),original);
  for(const [id,definition] of Object.entries(original.enemies)){
    const expectedAttack={amber_slime:27,autumn_bramble:25,cave_beetle:25,iron_beetle:28};
    const expected={...definition,stats:{...definition.stats,atk:expectedAttack[id]??definition.stats.atk}};
    assert.deepEqual(mechanics(data.enemies[id]),mechanics(expected));
    if(!Object.hasOwn(chapter1Monsters,id))assert.equal(data.enemies[id],definition);
  }
  const names=['Green Blob','Amber Blob','Sporeling','Buzzbloom','Stumpcrusher','Green Bramble','Autumn Bramble','Cave Beetle','Iron Beetle'];
  for(const [index,[id,asset]] of records.entries()){
    assert.equal(data.enemies[id].name,names[index]);
    assert.equal(data.enemies[id].description,asset.description);
    assert.ok(asset.description.length>0);
  }
  for(const [id,encounter] of Object.entries(original.encounters)){
    if(id===boarGuard)assert.deepEqual(data.encounters[id],{...encounter,allowFlee:true});
    else assert.equal(data.encounters[id],encounter);
  }
  assert.deepEqual(data.encounters[beetleGuard].enemies,['iron_beetle','cave_beetle','cave_beetle','iron_beetle','cave_beetle']);
});

test('legacy saves retain bestiary counts and disclosure, bonuses, checkpoints and playtime',()=>{
  const bestiary=[
    {id:'green_slime',seen:4,defeated:3},
    {id:'shadow_touched_boar',seen:21,defeated:20,observed:['reckless_charge']},
  ];
  const old={...fixture('stone-collected'),bestiary,playtime:{totalMs:8300,completedChapters:{}}};
  const restored=parseSave(serializeSave(old),data,{edition});
  assert.deepEqual(restored.bestiary,bestiary);
  assert.deepEqual(restored.scriptedDefeats,[boarGuard]);
  assert.ok(restored.treasures.includes('spiritstone'));
  assert.equal(restored.party[1].bonuses.mp,2);
  assert.deepEqual(restored.playtime,old.playtime);
  assert.deepEqual(restored.checkpoint,old.checkpoint);
  assert.equal(bestiaryDisclosure(restored.bestiary[0],data.enemies.green_slime).remaining,17);
  assert.ok(bestiaryDisclosure(restored.bestiary[1],data.enemies.shadow_touched_boar).stats);
  assert.notEqual(progressionKey('auto',{edition}),progressionKey('auto',{edition,development:true}));
  assert.throws(()=>parseSave(serializeSave(old),original),/different Paw Quest version/);
});

test('old ordinary and guard continuations resume with correct display names, RNG and exact command state',()=>{
  for(const {game,guardId,group} of [
    {game:fixture('entrance'),group:['green_slime','green_slime']},
    {game:fixture('guard'),guardId:boarGuard,group:['shadow_touched_boar']},
  ]){
    const inherited={...data,enemies:{...data.enemies,
      green_slime:{...data.enemies.green_slime,name:'Green Wibble'},
      shadow_touched_boar:original.enemies.shadow_touched_boar}};
    const begun=beginEncounter({...game,encounter:{...game.encounter,seed:42}},
      {enemies:group,scripted:!!guardId},inherited);
    const session=createBattleSession({data:inherited,...begun});
    session.select('attack','command');
    const snapshot=session.snapshot();
    const oldName=snapshot.battle.foes[0].name;
    const battle={...snapshot.battle,round:3,foes:snapshot.battle.foes.map(foe=>({...foe,hp:foe.hp-1})),
      log:[oldName+' attacks Lyra.']};
    const raw=encodeBattleContinuation({game:begun.state,guardId,encounterId:guardId,...snapshot,battle,marked:'enemy_0'});
    const restored=decodeBattleContinuation(raw,data,{edition});
    assert.equal(restored.battle.foes[0].name,guardId?'Stumpcrusher':'Green Blob A');
    if(!guardId)assert.equal(restored.battle.foes[1].name,'Green Blob B');
    assert.equal(restored.battle.log[0],restored.battle.foes[0].name+' attacks Lyra.');
    assert.equal(restored.battle.allowFlee,guardId?true:undefined);
    const mechanicalBattle=({log,foes,allowFlee,...state})=>({...state,foes:foes.map(mechanics)});
    assert.deepEqual(mechanicalBattle(restored.battle),mechanicalBattle(battle));
    assert.deepEqual(restored.selection,JSON.parse(JSON.stringify(snapshot.selection)));
    assert.equal(restored.rng.snapshot(),snapshot.rngState);
    assert.equal(restored.marked,'enemy_0');
  }
});

test('Stumpcrusher is the persistent Brookside guard and leaves the existing optional reward',()=>{
  const state=fixture('guard');
  assert.equal(findTarget(state).name,'Stumpcrusher');
  const begun=beginEncounter({...state,encounter:{...state.encounter,seed:19}},data.encounters[boarGuard],data);
  assert.equal(begun.battle.scripted,true);
  const won=finishEncounter(begun.state,{...begun.battle,outcome:'victory'},boarGuard);
  const restored=parseSave(serializeSave(won),data,{edition});
  assert.deepEqual(restored.scriptedDefeats,[boarGuard]);
  assert.equal(findTarget(restored),undefined);
  assert.equal(interactVillage(restored,data),restored);
});
