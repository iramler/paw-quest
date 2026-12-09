import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decodeBattleContinuation,encodeBattleContinuation} from '../src/engine/battle-continuation.js';
import {commitPurification,finishStoryBattle} from '../src/engine/chapter-finale.js';
import {createPlaytimeClock} from '../src/engine/playtime.js';
import {createRng} from '../src/engine/rng.js';
import {beginEncounter,collectGuardedTreasure} from '../src/engine/woodland.js';
import {parseSave,serializeSave} from '../src/engine/willowbrook.js';
import {createBattleSession} from '../src/ui/battle-session.js';
import {arrivalFixtures} from '../tools/cave-arrival-fixtures.mjs';
import {data,departedParty} from '../tools/simulate-trail.mjs';

const playtime={totalMs:49038,completedChapters:{1:40000}};
const json=value=>JSON.parse(JSON.stringify(value));
const choose=(session,skill,target,origin='command')=>{
  if(origin==='special')session.openSpecial();
  session.select(skill,origin);
  if(target)session.target(target);
};
function setup(kind='regular',difficulty='normal',enemies=['green_slime','green_slime']){
  const boss=kind==='boss', guard=kind==='guard';
  const game=boss?{...[...arrivalFixtures()].find(x=>x.name==='gaunt-l6-heartstone-full').save,
    x:11,y:8,gauntAttempted:true}:
    {...departedParty(42000,difficulty),mapId:guard?'middle':'lower',x:guard?21:3,y:guard?5:13,
      encounter:{zone:'woodland',steps:guard?2:7,threshold:7,seed:42000,trailQuarter:2}};
  game.playtime=playtime;
  const encounterId=boss?'gaunt':guard?'guard_boar':undefined;
  const begun=beginEncounter(game,encounterId?data.encounters[encounterId]:{enemies},data,{bossStory:boss});
  const session=createBattleSession({data,...begun,announce:true});
  return {session,game:begun.state,guardId:guard?encounterId:undefined,encounterId,rng:begun.rng};
}
function restore({session,game,guardId,encounterId},marked){
  const raw=encodeBattleContinuation({game,guardId,encounterId,marked,...session.snapshot()});
  const decoded=decodeBattleContinuation(raw,data);
  const resumed=createBattleSession({data,...decoded,resume:decoded.selection,announce:true});
  return {...decoded,raw,session:resumed};
}
function drain(session){
  const cues=[];
  for(let i=0;session.phase==='playback'&&i<1000;i++){
    if(session.dialogue)cues.push(session.dialogue);
    if(session.dialogue||session.announcement)session.acknowledge();
    session.advance(60,3,(cue)=>{if(cue.action)cues.push(cue.action);});
  }
  assert.notEqual(session.phase,'playback','playback did not settle');
  return cues;
}
function settlePair(original,resumed){
  for(const {session} of [original,resumed])session.confirm();
  const left=drain(original.session),right=drain(resumed.session);
  assert.deepEqual(right,left);
  assert.deepEqual(json(resumed.session.state),json(original.session.state));
  assert.equal(resumed.rng.snapshot(),original.rng.snapshot());
  return left;
}

test('a resumed RNG starts at the exact next draw, including after unsigned wrap',()=>{
  const rng=createRng(0xffffffff);
  for(let i=0;i<37;i++)rng();
  const restored=createRng(rng.snapshot());
  for(let i=0;i<128;i++)assert.equal(restored(),rng());
});

test('the private continuation preserves threshold, checkpoint and playtime without changing portable saves',()=>{
  const original=setup();
  const timed=restore(original);
  assert.deepEqual(timed.game,json(original.game));
  assert.deepEqual(timed.game.playtime,playtime);
  assert.throws(()=>parseSave(timed.raw,data),/Unsupported/);
  assert.throws(()=>parseSave(serializeSave(timed.game),data),/Invalid encounter progress/);
  const ordinary={...original.game,encounter:{...original.game.encounter,steps:6}};
  const saved=parseSave(serializeSave(ordinary),data);
  assert.deepEqual(saved.checkpoint,ordinary.checkpoint);
  assert.deepEqual(saved.party.map(p=>[p.hp,p.mp]),ordinary.party.map(p=>[p.hp,p.mp]));
  assert.deepEqual(saved.playtime,playtime);
  assert.deepEqual(parseSave(serializeSave({...ordinary,playtime:undefined}),data).playtime,{totalMs:0,completedChapters:{}});
  let now=0;
  const clock=createPlaytimeClock({now:()=>now});
  clock.load(timed.game.playtime);
  now=100000;
  clock.setActive(true);
  now+=775;
  assert.deepEqual(clock.snapshot(),{totalMs:49813,completedChapters:{1:40000}});
});

test('queued commands, a marked target, status durations, tied speed and observations survive repeated suspension',()=>{
  const original=setup();
  const {session}=original;
  session.state.party[0].entangled=true;
  session.state.party[1].modifiers={def:{fraction:.2,expires:2}};
  session.state.party[1].stats.spd=session.state.party[0].stats.spd;
  original.rng(); // Save after the RNG has already advanced.
  choose(session,'wait');
  choose(session,'attack');
  let resumed=restore(original,'enemy_1');
  assert.equal(resumed.marked,'enemy_1');
  assert.equal(resumed.session.phase,'target');
  assert.equal(resumed.session.active,'halo');
  assert.deepEqual(resumed.session.actions(),[{actor:'lyra',skill:'wait'}]);
  assert.equal(resumed.session.state.party[0].entangled,true);
  assert.equal(resumed.session.state.party[1].modifiers.def.expires,2);
  for(const run of [original,resumed])run.session.target('enemy_1');
  settlePair(original,resumed);
  assert.equal(resumed.session.state.round,1);
  assert.deepEqual(resumed.session.observedSkills(resumed.battle.foes[0]),['attack']);
  const again=restore(resumed);
  assert.deepEqual(again.session.observedSkills(again.battle.foes[0]),['attack']);
  for(const run of [original,again]){
    choose(run.session,'attack','enemy_0');
    choose(run.session,'attack','enemy_1');
  }
  settlePair(original,again);
  assert.equal(again.session.state.party[1].modifiers.def,undefined);
});

test('joint commands restore as a shared action and battle-scoped flags round-trip',()=>{
  const original=setup();
  // Model an already purified save and its later ordinary encounter.
  original.game=commitPurification({
    ...original.game,mapId:'gaunt_room',gauntAttempted:true,
  },data,{hp:1,mp:1});
  original.game={...original.game,mapId:'lower',x:3,y:13};
  const begun=beginEncounter(original.game,{enemies:['green_slime','green_slime']},data);
  original.game=begun.state;
  original.rng=begun.rng;
  original.session=createBattleSession({data,...begun,announce:true});
  // Chapter 1's normal Radiant Blade is reusable. A battle-scoped usage
  // field still belongs to the snapshot if a later ability adds one.
  original.session.state.oncePerBattleUsed=['example_ability'];
  const {session}=original;
  choose(session,'defend');
  choose(session,'radiant_blade',undefined,'special');
  assert.equal(session.phase,'warning');
  const warned=restore(original);
  assert.equal(warned.session.pending.skill,'radiant_blade');
  for(const run of [original,warned]){
    run.session.confirm();
    run.session.target('enemy_0');
    choose(run.session,'defend');
  }
  const reviewed=restore(warned);
  assert.equal(reviewed.session.phase,'review');
  assert.equal(reviewed.session.queued('lyra'),reviewed.session.queued('halo'));
  assert.deepEqual(reviewed.session.state.oncePerBattleUsed,['example_ability']);
  settlePair(original,reviewed);
});

test('Gaunt resumes after forced healing, through frantic, awakening and one-time recruitment',()=>{
  const original=setup('boss');
  const {session}=original;
  session.state.foes[0].hp=15;
  // The first weakened round consumes Angel MP and shows the dialogue once.
  assert.equal(session.state.foes[1].mp,12);
  choose(session,'defend');
  choose(session,'defend');
  session.confirm();
  assert.throws(()=>session.snapshot(),/next command/);
  assert.ok(drain(session).includes('forcedHealing'));
  assert.equal(session.state.healingShown,true);
  assert.equal(session.state.foes[1].mp,9);
  let resumed=restore(original);
  assert.equal(resumed.session.state.foes[1].name,'Captive Wibble');
  for(const run of [original,resumed]){
    run.session.state.foes[0].hp=1;
    run.session.state.foes[1].mp=0;
    choose(run.session,'power_slash','enemy_0','special');
    choose(run.session,'holy_light','enemy_0','special');
  }
  const frantic=settlePair(original,resumed);
  assert.ok(frantic.includes('frantic'));
  assert.ok(!frantic.includes('forcedHealing'));
  assert.equal(resumed.session.state.frantic,true);
  resumed=restore(resumed);
  for(const run of [original,resumed]){
    choose(run.session,'power_slash','enemy_0','special');
    choose(run.session,'holy_light','enemy_0','special');
  }
  const awakening=settlePair(original,resumed);
  assert.equal(awakening.filter(cue=>cue==='awakening').length,1);
  assert.equal(resumed.session.phase,'awakening');
  original.session.openAwakening();
  resumed.session.openAwakening();
  resumed=restore(resumed);
  assert.equal(resumed.session.phase,'awakeningChoice');
  const learned=settlePair(original,resumed);
  assert.equal(learned.filter(cue=>cue==='learned').length,1);
  assert.equal(resumed.session.state.outcome,'victory');
  assert.equal(resumed.session.state.radiantUnlocked,true);
  assert.throws(()=>resumed.session.snapshot(),/next command/);
  const result=finishStoryBattle(resumed.game,resumed.session.state);
  assert.equal(result.dialogue.next,'purification');
  const recruited=commitPurification({...result,dialogue:null},data,result.dialogue.captiveResources);
  assert.equal(recruited.party.filter(actor=>actor.id==='angel').length,1);
  assert.equal(recruited.party[2].mp,0);
  assert.equal(recruited.party[0].xp,original.session.state.party[0].xp);
  assert.equal(recruited.bestiary.find(entry=>entry.id==='gaunt').defeated,1);
  assert.equal(commitPurification(recruited,data,result.dialogue.captiveResources),recruited);
});

test('resumed guard victory, defeat and flee use the ordinary outcome and exactly one reward or recovery',()=>{
  const guarded=setup('guard');
  guarded.session.state.foes[0].hp=1;
  const guard=restore(guarded);
  assert.equal(guard.session.blocked('flee'),'Scripted encounters cannot be fled');
  for(const run of [guarded,guard]){
    choose(run.session,'attack','enemy_0');
    choose(run.session,'attack','enemy_0');
  }
  settlePair(guarded,guard);
  const won=finishStoryBattle(guard.game,guard.session.state,guard.guardId);
  assert.equal(won.party[0].xp,guard.game.party[0].xp+data.enemies.shadow_touched_boar.xp);
  assert.deepEqual(won.scriptedDefeats,['guard_boar']);
  const collected=collectGuardedTreasure(won,data);
  assert.equal(collectGuardedTreasure(collected,data),collected);

  const boss=setup('boss');
  boss.session.state.foes[1].hp=1;
  const lost=restore(boss);
  for(const run of [boss,lost]){
    choose(run.session,'attack','enemy_1');
    choose(run.session,'defend');
  }
  settlePair(boss,lost);
  assert.equal(lost.session.state.failure,'captive');
  const recovered=finishStoryBattle(lost.game,lost.session.state).dialogue.checkpoint;
  assert.equal(recovered.mapId,lost.game.checkpoint.mapId);
  assert.equal(recovered.party[0].hp,recovered.party[0].stats.hp);
  assert.equal(recovered.party[0].xp,lost.game.party[0].xp);

  const ordinary=setup('regular','easy');
  choose(ordinary.session,'flee');
  const fled=restore(ordinary);
  assert.equal(fled.session.phase,'decision');
  settlePair(ordinary,fled);
  assert.equal(fled.session.state.outcome,'fled');
  const escaped=finishStoryBattle(fled.game,fled.session.state);
  assert.deepEqual(escaped.checkpoint,fled.game.checkpoint);
  assert.equal(escaped.encounter.threshold,null);
  assert.equal(escaped.party[0].xp,fled.game.party[0].xp);
  for(const {session} of [guard,lost,fled])assert.throws(()=>session.snapshot(),/next command/);
});

test('corruption, a newer version and invalid command or encounter references fail closed',()=>{
  const original=setup();
  const {raw}=restore(original);
  const envelope=JSON.parse(raw);
  assert.throws(()=>decodeBattleContinuation('{',data));
  assert.throws(()=>decodeBattleContinuation(JSON.stringify({...envelope,version:2}),data),/incompatible/);
  assert.throws(()=>decodeBattleContinuation(JSON.stringify({...envelope,payload:envelope.payload+' '}),data),/incompatible/);
  const originalRecord=JSON.parse(envelope.payload);
  assert.notEqual(encodeBattleContinuation(originalRecord),raw);
  assert.throws(()=>decodeBattleContinuation(encodeBattleContinuation({...originalRecord,marked:'enemy_99'}),data),/command/);
  assert.throws(()=>decodeBattleContinuation(encodeBattleContinuation({...originalRecord,guardId:'guard_boar'}),data),/encounter/);
});
