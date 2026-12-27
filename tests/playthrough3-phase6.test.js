import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {data as baseData} from '../tools/simulate-trail.mjs';
import {dataForEdition} from '../src/data/game-editions.js';
import {chamberPurification,finaleScenes,recruitmentCelebration} from '../src/data/chapter-finale.js';
import {resolveDialoguePortrait} from '../src/data/dialogue-portraits.js';
import {redesignedCave} from '../src/data/gaunt-cave-redesign.js';
import {woodlandEdition as edition} from '../src/data/woodland-phase1.js';
import {decodeBattleContinuation,encodeBattleContinuation} from '../src/engine/battle-continuation.js';
import {commitPurification,finishStoryBattle} from '../src/engine/chapter-finale.js';
import {resolvePartyRound} from '../src/engine/party-battle.js';
import {advanceExplorationEvent} from '../src/engine/proximity-events.js';
import {createRng} from '../src/engine/rng.js';
import {interactVillage,mapForState,parseSave,serializeSave,walkVillage} from '../src/engine/willowbrook.js';
import {beginEncounter} from '../src/engine/woodland.js';
import {animationClock,createChoreographedPlayback} from '../src/ui/battle-animation.js';
import {createBattleSession} from '../src/ui/battle-session.js';
import {paintRescueHeal,stageFinale} from '../src/ui/chapter-finale-art.js';
import {rescueHealAudio,stageEarlierStory,storyCutawayDuration} from '../src/ui/story-choreography.js';
import {captiveExhaustionTime,narrativeColumn,wibblePose} from '../src/ui/wibble-art.js';
import {woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';

const data=dataForEdition(baseData,edition);
const fixture=key=>woodlandPlaytestFixture(data,key,6);
const parse=raw=>parseSave(raw,data,{edition});
const act=state=>interactVillage(state,data);
const stage=state=>{
  while(state.scriptedEvent)state=advanceExplorationEvent(state,mapForState(state));
  return state;
};
const finish=state=>{
  while(state.dialogue)state=act(state);
  return state;
};
const cast=()=>[{id:'lyra',x:18,y:6,facing:'up'},{id:'halo',x:17,y:6,facing:'up'}];
const find=(actors,id)=>actors.find(actor=>actor.id===id);
const portrait=line=>resolveDialoguePortrait(line)?.expression;

test('pre-scene developer files are version 1 imports and immediately trigger the intended scenes',()=>{
  const entries=[
    ['before-deep-woodland','down','deep-turn'],
    ['before-shrine-alcove','right','shrine-stop'],
    ['before-gaunt-chamber','up','gaunt-descent'],
  ];
  for(const [name,direction,cue] of entries){
    const source=new URL(`../design/playthrough3-phase6-evidence/test-saves/${name}.json`,import.meta.url);
    const state=parse(readFileSync(source,'utf8'));
    assert.deepEqual(state.party.map(hero=>[hero.id,hero.level]),[['lyra',6],['halo',6]]);
    assert.equal(state.radiantUnlocked,undefined);
    assert.ok(state.party.every(hero=>hero.hp===hero.stats.hp&&hero.mp===hero.stats.mp));
    const moved=walkVillage(state,direction);
    assert.ok(moved.scriptedEvent?.stepMs>400);
    assert.equal(stage(moved).dialogue.lines[0][2],cue);
  }
});

test('woodland and shrine reactions turn before dialogue and preserve worried portraits',()=>{
  const entering=walkVillage(fixture('deep-first'),'down');
  assert.ok(entering.scriptedEvent.steps.every(step=>step.actor==='lyra'));
  const deep=stage(entering);
  assert.deepEqual(deep.followers,entering.followers);
  const actors=[{id:'lyra',x:11,y:11,facing:'down'},{id:'halo',x:11,y:10,facing:'down'}];
  stageEarlierStory(deep,actors,'deep-turn',.8,700);
  assert.equal(find(actors,'lyra').facing,'up');
  assert.equal(find(actors,'halo').y,10);
  assert.equal(portrait(deep.dialogue.lines.find(line=>line[1].startsWith("Something doesn't"))),'worried');
  assert.equal(portrait(deep.dialogue.lines.find(line=>line[0]==='halo')),'concerned');

  const shrine=stage(walkVillage(fixture('cave-shrine'),'right'));
  const retreat=shrine.dialogue.lines.findIndex(line=>line[2]==='shrine-retreat');
  const pair=[{id:'lyra',x:28,y:17},{id:'halo',x:28,y:18}];
  stageEarlierStory({...shrine,dialogue:{...shrine.dialogue,page:retreat}},pair,'shrine-retreat',1,1220);
  assert.ok(find(pair,'halo').x<find(pair,'lyra').x);
  assert.equal(portrait(shrine.dialogue.lines[retreat]),'worried');
  assert.ok(storyCutawayDuration('shrine-look')>=1000);
});

test('the entrance reveals Angel first, then stages Gaunt between Angel and the party',()=>{
  const intro=stage(walkVillage(fixture('cave-gaunt'),'up'));
  const poses=[.20,.45,.60,.77,1].map(t=>{
    const actors=cast();
    stageFinale(redesignedCave,intro,actors,'gaunt-descent',t);
    return actors;
  });
  assert.ok(find(poses[0],'angel'));
  assert.equal(find(poses[0],'gaunt'),undefined);
  const perch=find(poses[1],'gaunt'),wings=find(poses[2],'gaunt'),moving=find(poses[3],'gaunt'),landed=find(poses[4],'gaunt');
  assert.ok(perch.y<find(poses[1],'angel').y);
  assert.equal(wings.wingsOpen,true);
  assert.ok(moving.y>perch.y&&moving.y<landed.y);
  assert.ok(landed.y>find(poses[4],'angel').y&&landed.y<find(poses[4],'lyra').y);
  assert.equal(finish(intro).startGaunt,true);
});

test('each real Forced Healing pauses for a lower-panel story cue independently of combat speed',()=>{
  const {battle}=beginEncounter(fixture('cave-gaunt'),data.encounters.gaunt,data,{bossStory:true});
  const gaunt=battle.foes.find(foe=>foe.definition==='gaunt');
  const captive=battle.foes.find(foe=>foe.definition==='angel');
  const commands=battle.party.map(hero=>({actor:hero.id,skill:'defend'}));
  const kinds=['forcedHealing','forcedHealingWeary','forcedHealingExhausted','forcedHealingFaint'];
  for(const [index,kind] of kinds.entries()){
    gaunt.hp=80;
    captive.mp=12-index*3;
    if(index>0)battle.healingShown=true;
    const events=[],recorded=createRng(11),silent=createRng(11);
    const result=resolvePartyRound(battle,commands,data,recorded,events);
    assert.deepEqual(result,resolvePartyRound(battle,commands,data,silent));
    assert.equal(recorded.snapshot(),silent.snapshot());
    const timeline=createChoreographedPlayback(battle,events,{chapter1:true});
    assert.deepEqual(timeline.dialogues.map(entry=>entry.scene),[kind]);
    for(const speed of [.5,1,3]){
      const clock=animationClock(timeline);
      clock.advance(10000,speed);
      assert.equal(clock.dialogue,kind);
      const frozen=clock.advance(10000,speed);
      assert.equal(clock.advance(10000,speed),frozen);
      clock.acknowledge();
      clock.advance(10000,speed);
      assert.equal(clock.done,true);
    }
  }
  assert.equal(wibblePose({hp:20,mp:6},{captive:true,exhausted:true,victory:true}),'exhausted');
});

test('Angel stays exhausted until Heal, the cue cannot award twice, and rescue preserves resources',()=>{
  const intro=finish(stage(walkVillage(fixture('cave-gaunt'),'up')));
  const {startGaunt,...ready}=intro;
  const {battle}=beginEncounter(ready,data.encounters.gaunt,data,{bossStory:true});
  battle.party[1].mp=4;
  const captive=battle.foes.find(foe=>foe.definition==='angel');
  captive.hp=28;
  captive.mp=0;
  const rescue=finishStoryBattle(ready,{...battle,outcome:'victory',radiantUnlocked:true});
  assert.equal(rescue.dialogue.lines,chamberPurification);
  const pose=(cue,beat)=>{
    const page=rescue.dialogue.lines.findIndex(line=>line[2]===cue),actors=cast();
    stageFinale(redesignedCave,{...rescue,dialogue:{...rescue.dialogue,page}},actors,cue,beat,1000);
    return actors;
  };
  assert.deepEqual(find(pose('gaunt-cleansed',1),'angel').narrative,{key:'exhausted',elapsed:Infinity});
  assert.deepEqual(find(pose('angel-heal',.8),'angel').narrative,{key:'exhausted',elapsed:Infinity});
  assert.equal(find(pose('angel-heal',.3),'halo').casting,true);
  assert.deepEqual(find(pose('angel-recover',0),'angel').narrative,{key:'recovering',elapsed:0});
  assert.equal(find(pose('angel-recover',1),'angel').hoverDrop,0);
  assert.deepEqual(find(pose('angel-joins',.5),'angel').narrative,{key:'restored'});
  assert.equal(find(pose('rescue-regroup',.5),'angel').narrative,undefined);
  assert.deepEqual(rescueHealAudio(0,3050,false).map(cue=>cue.sound),['swell','waters']);
  assert.deepEqual(rescueHealAudio(0,40,true).map(cue=>cue.sound),['waters']);
  assert.deepEqual(rescueHealAudio(40,80,true),[]);
  let state=rescue,fanfare=0;
  while(state.dialogue){
    const previous=state.dialogue;
    state=act(state);
    if(recruitmentCelebration(state,previous))fanfare++;
    assert.equal(recruitmentCelebration(state,state.dialogue),false);
  }
  assert.equal(fanfare,1);
  assert.equal(state.party[1].mp,4);
  assert.equal(state.party.filter(actor=>actor.id==='angel').length,1);
  assert.equal(state.party.at(-1).mp,0);
  assert.strictEqual(commitPurification(state,data),state);

  const older=fixture('cave-gaunt-shrine');
  const loaded=parse(serializeSave(older));
  assert.equal(loaded.dialogue,null);
  assert.equal(loaded.party.filter(actor=>actor.id==='angel').length,1);
  assert.ok(act(loaded).dialogue.lines.includes(finaleScenes.cleansed[0]));
});


test('the shared Heal effect draws through impact and a suspended boss retains the next story cue',()=>{
  const calls=[];
  const ctx=new Proxy({},{
    get:(_,key)=>key==='createRadialGradient'?()=>({addColorStop(){}}):
      (...args)=>calls.push([key,...args]),
    set:()=>true,
  });
  paintRescueHeal(ctx,[{id:'halo',x:18,y:5},{id:'angel',x:18,y:3}],
    'angel-heal',1825,24,false);
  assert.ok(calls.some(([method])=>method==='ellipse'));

  const finished=finish(stage(walkVillage(fixture('cave-gaunt'),'up')));
  const {startGaunt,...game}=finished;
  const begun=beginEncounter({...game,encounter:{...game.encounter,seed:7}},data.encounters.gaunt,data,{bossStory:true});
  const {battle}=begun;
  battle.foes[0].hp=80;
  battle.foes[1].mp=9;
  battle.healingShown=true;
  const session=createBattleSession({...begun,data,chapter1:true});
  session.select('defend');
  session.select('defend');
  const encoded=encodeBattleContinuation({game:begun.state,encounterId:'gaunt',...session.snapshot()});
  const restored=decodeBattleContinuation(encoded,data,{edition});
  const resumed=createBattleSession({data,battle:restored.battle,rng:restored.rng,resume:restored.selection,chapter1:true});
  resumed.confirm();
  for(let i=0;i<200&&!resumed.dialogue;i++)resumed.advance(80,1);
  assert.equal(resumed.dialogue,'forcedHealingWeary');
});

test('Angel narrative cells use the production timing, with held exhaustion and reduced-motion poses',()=>{
  const manifest=JSON.parse(readFileSync(new URL('../assets/angel/narrative/sprites.json',import.meta.url)));
  const image=readFileSync(new URL('../assets/angel/narrative/narrative.png',import.meta.url));
  assert.deepEqual([image.readUInt32BE(16),image.readUInt32BE(20)],
    [manifest.columns*manifest.frameWidth,manifest.rows.length*manifest.frameHeight]);
  assert.deepEqual([0,220,440,539,540,760].map(t=>narrativeColumn(manifest,'captive',t)),[0,1,2,2,3,0]);
  assert.deepEqual([0,180,400,640,2100].map(t=>narrativeColumn(manifest,'forced_healing',t)),[0,1,2,3,3]);
  assert.deepEqual([6,3,0].map(mp=>narrativeColumn(manifest,'exhausted',
    captiveExhaustionTime({mp,stats:{mp:12}},manifest,false))),[0,2,3]);
  assert.equal(narrativeColumn(manifest,'exhausted',Infinity,true),3);
  assert.deepEqual([0,300,650,1000,1490].map(t=>narrativeColumn(manifest,'recovering',t)),[0,1,2,3,3]);
  assert.equal(narrativeColumn(manifest,'recovering',0,true),3);
  assert.equal(narrativeColumn(manifest,'restored',880),0);
});

test('portrait and landscape share Angel’s captive mark from the cry through staging, descent and retry',()=>{
  const cry=walkVillage(fixture('cave-cry'),'up'),heard=stage(cry);
  const approach=finish(heard),entry=walkVillage(fixture('cave-gaunt'),'up'),intro=stage(entry);
  const actorsAt=(state,t=0)=>{
    const actors=cast();
    stageFinale(redesignedCave,state,actors,'gaunt-descent',t);
    return actors;
  };
  const captive=find(actorsAt(cry),'angel');
  assert.equal(captive.narrative.key,'captive');
  for(const state of [cry,heard,approach,entry,{...entry,gauntAttempted:true},intro]){
    const actors=actorsAt(state);
    assert.deepEqual(actors.filter(a=>a.id==='angel'),[captive]);
    assert.equal(find(actors,'gaunt'),undefined);
  }
  for(const t of [.2,.5,.8,1])assert.deepEqual(find(actorsAt(intro,t),'angel'),captive);
  const opening=actorsAt(finish(intro));
  assert.equal(find(opening,'gaunt').y,find(actorsAt(intro,1),'gaunt').y);
  assert.deepEqual(find(opening,'angel'),captive);
  assert.ok(!actorsAt({...approach,radiantUnlocked:true}).some(actor=>actor.narrative?.key==='captive'));
});
