import {test} from 'node:test';
import assert from 'node:assert/strict';
import {data} from '../tools/simulate-trail.mjs';
import {createRng} from '../src/engine/rng.js';
import {startPartyBattle,resolvePartyRound} from '../src/engine/party-battle.js';
import {createBattleSession} from '../src/ui/battle-session.js';
import {animationClock,createChoreographedPlayback} from '../src/ui/battle-animation.js';
import {readingDuration,readingChoices,readingLabel,readingSpeed,motionRate} from '../src/ui/battle-presentation.js';
import {readableBattleScenes,finaleScenes} from '../src/data/chapter-finale.js';
import {encounterSoundtrack,encounterPhaseTrack} from '../src/data/music.js';

const heroes=[{id:'lyra',level:5},{id:'halo',level:5}];
const start=(boss=false)=>startPartyBattle(data,heroes,boss?['gaunt','angel']:['green_slime'],{bossStory:boss});
const options={readable:true,chapter1:true,notifications:'detailed'};
const timeline=(initial,events)=>createChoreographedPlayback(initial,events,options);
const speeds=readingChoices();
const line=message=>({message,critical:false});

test('saved rates survive and only routine messages have a finite deadline',()=>{
  assert.deepEqual(speeds.map(readingLabel),['Slow','Normal','Fast']);
  assert.equal(readingSpeed(undefined),1);
  for(const value of [1,1.5,2,3]){
    assert.equal(readingSpeed(JSON.parse(JSON.stringify({battleSpeed:value})).battleSpeed),value);
    assert.ok(readingChoices(value).includes(value));
    assert.equal(readingDuration({message:'Stop',critical:true},value),Infinity);
    assert.ok(readingDuration(line('a'.repeat(60)),value)>readingDuration(line('a'),value));
  }
  assert.deepEqual(speeds.map(s=>readingDuration(line('short'),s)),[1750,1150,620]);
  assert.deepEqual(speeds.map(motionRate),[.72,1.5,3]);
});

test('attack, miss, interrupted skill, recovery, vines, defeat and KO use separate snapshots even with previews disabled',()=>{
  const before=start(),events=[];
  const current=structuredClone(before),[hero,ally]=current.party,[foe]=current.foes;
  function cue(type,fields={}){
    events.push({type,...fields,state:structuredClone(current),logLength:0});
  }
  const attack=()=>cue('action',{actor:foe.id,skill:'attack',targets:[hero.id]});
  attack();hero.hp-=4;hero.entangled=true;
  cue('impact',{damage:[{actor:hero.id,type:'damage',amount:4}]});
  attack();cue('impact',{damage:[{actor:hero.id,type:'miss'}]});
  cue('action',{actor:hero.id,skill:'wait',narration:'Radiant Blade is interrupted!',interrupted:true});
  cue('action',{actor:ally.id,skill:'heal',targets:[hero.id]});
  delete hero.entangled;hero.hp+=3;cue('impact');
  attack();hero.hp=0;cue('impact');
  cue('action',{actor:ally.id,skill:'attack',targets:[foe.id]});
  foe.hp=0;cue('impact');
  const clock=animationClock(timeline(before,events),false),messages=[];
  for(let i=0;i<20&&!clock.done;i++){
    const frame=clock.advance(1e6,3);
    if(!clock.announcement)continue;
    const held=clock.announcement;
    messages.push(held);
    assert.equal(clock.advance(1e6,3),frame);
    assert.equal(clock.announcement,held);
    if(i===0)assert.equal(frame.state.party[0].hp,before.party[0].hp-4);
    clock.acknowledge();
    clock.acknowledge(); // Cannot pre-acknowledge the next, undisplayed event.
  }
  assert.ok(clock.done);
  assert.ok(messages.every(m=>!m.critical&&Number.isFinite(readingDuration(m,1))));
  assert.ok(readingDuration(messages[0],1)<readingDuration(messages[1],1));
  assert.match(messages[0].message,/4 HP/);
  assert.match(messages[2].message,/misses/);
  assert.match(messages[4].message,/3 HP/);
  assert.match(messages[5].message,/free/);
  assert.match(messages.at(-1).message,/defeated/);
});

test('session resumes at command boundaries only; speed, pauses and skips cannot affect the resolved round or RNG',()=>{
  function run(speed,readable){
    const battle=start(),rng=createRng(314);
    battle.foes[0].hp=500;
    const session=createBattleSession({battle,data,rng,readable,notifications:()=>'detailed',announce:true,chapter1:true});
    session.autoAttack();
    assert.equal(session.phase,'playback',session.error);
    assert.throws(()=>session.snapshot());
    const observed=[];
    for(let i=0;i<100&&session.phase==='playback';i++){
      session.advance(3000,motionRate(speed));
      if(!session.announcement)continue;
      const notice=session.announcement,frame=session.frame;
      observed.push(notice.message);
      session.advance(1e5,3);
      assert.equal(session.frame,frame);
      assert.equal(session.announcement,notice);
      session.acknowledge();
    }
    assert.equal(session.phase,'command');
    if(readable)assert.ok(observed.some(m=>m.includes(' HP.')));
    const saved=session.snapshot();
    const resumed=createBattleSession({battle:saved.battle,rng:createRng(saved.rngState),data,resume:saved.selection,readable});
    assert.deepEqual(resumed.snapshot(),saved);
    return saved;
  }
  const control=run(1,false);
  for(const speed of speeds)assert.deepEqual(run(speed,true),control);
});

for(const captive of [true,false])test('Gaunt: '+(captive?'captive KO':'failed healing')+' holds the launch and music cue',()=>{
  const battle=start(true),events=[];
  Object.assign(battle.foes[captive?1:0],{hp:1,mp:0});
  const target=battle.foes[captive?1:0].id;
  const commands=[{actor:'lyra',skill:'attack',target},{actor:'halo',skill:'holy_light',target}];
  const resolved=resolvePartyRound(battle,commands,data,()=>.5,events);
  const track=encounterSoundtrack('cave','gaunt');
  const playback=timeline(battle,events);
  const scene=captive?'captiveReaction':'frantic';
  assert.equal(playback.dialogues[0].scene,scene);
  assert.equal(playback.dialogues.filter(d=>d.scene===scene).length,1);
  const pages=readableBattleScenes[scene];
  if(captive){
    assert.equal(resolved.outcome,'defeat');
    assert.equal(pages[1][0],'gaunt');
    assert.equal(pages[1][3].expression,'frantic');
  }else{
    assert.equal(resolved.frantic,true);
    assert.deepEqual(pages.slice(0,-1),finaleScenes.frantic.slice(0,-1));
  }
  assert.match(pages.at(-1)[1],/frantic!/);
  assert.deepEqual(pages.map((page,i)=>encounterPhaseTrack(track,page[2])?i:null).filter(i=>i!==null),[2]);
  const clock=animationClock(playback,true),skills=[];
  const step=()=>clock.advance(1e5,3,false,c=>{if(c.action)skills.push(c.action.skill);});
  for(let i=0;i<25&&!clock.done&&!clock.dialogue;i++){
    step();
    if(clock.announcement)clock.acknowledge();
  }
  assert.equal(clock.dialogue,scene);
  const frame=step();
  assert.ok(frame.state.party.some(a=>a.hp));
  assert.equal(skills.includes('wing_buffet'),false);
  const count=skills.length;
  assert.equal(step(),frame);
  clock.acknowledge();
  step();
  assert.equal(skills[count],'wing_buffet');
  assert.notEqual(clock.dialogue,scene);
  if(captive){
    const repeat=timeline({...battle,frantic:true},events);
    assert.deepEqual(repeat.dialogues.map(d=>d.scene),['captiveLoss']);
    assert.ok(readableBattleScenes.captiveLoss.every(p=>!encounterPhaseTrack(track,p[2])));
  }
});

test('combo reports one strike followed by each restoration; effects expire only after the last action',()=>{
  const battle=startPartyBattle(data,heroes,['iron_beetle'],{radiantUnlocked:true});
  for(const member of battle.party)member.hp-=8;
  battle.party[0].modifiers={def:{fraction:.2,expires:1}};
  const events=[];
  const result=resolvePartyRound(battle,[{skill:'radiant_blade',target:'enemy_0'}],data,()=>.5,events);
  const playback=createChoreographedPlayback(battle,events,{...options,resolved:result});
  const messages=playback.notices.map(n=>n.action.message);
  const index=messages.findIndex(m=>m.startsWith('Radiant Blade')||m.includes('Radiant Blade hits'));
  assert.ok(index>=0,messages.join(' / '));
  for(const [i,member] of battle.party.entries()){
    assert.ok(messages[index+i+1].startsWith(member.name));
    assert.match(messages[index+i+1],/HP/);
  }
  assert.match(messages.at(-1),/returns to normal/);
  assert.equal(playback.notices.at(-1).at,playback.duration);
});

test('a failed escape has its own critical stop before the free enemy turn',()=>{
  const battle=start(), session=createBattleSession({battle,data,rng:()=>.999,readable:true,announce:false});
  session.select('flee');
  session.confirm();
  assert.equal(session.phase,'playback',session.error);
  session.advance(1e5,3);
  const held=session.announcement;
  assert.equal(held.critical,true);
  assert.match(held.message,/failed/);
  assert.deepEqual(session.visible.party,battle.party);
  session.advance(1e5,3);
  assert.equal(session.announcement,held);
  session.acknowledge();
  session.advance(1e5,3);
  assert.notEqual(session.announcement,held);
});

test('Angel’s warning and the forced healing scene hold even at fast speed',()=>{
  for(const weakened of [false,true]){
    const battle=start(true),events=[];
    if(weakened)battle.foes[0].hp=1;
    resolvePartyRound(battle,battle.party.map(a=>({actor:a.id,skill:'defend'})),data,()=>.5,events);
    const clock=animationClock(createChoreographedPlayback(battle,events,{...options,chapter1:true}),true);
    for(let i=0;i<30&&!clock.done;i++){
      clock.advance(1e6,3);
      if(clock.dialogue||clock.announcement?.critical)break;
      if(clock.announcement)clock.acknowledge();
    }
    if(weakened){
      assert.equal(clock.dialogue,'forcedHealing');
      clock.advance(1e6,3);
      assert.equal(clock.dialogue,'forcedHealing');
    }else{
      assert.equal(clock.dialogue,'wibble');
      clock.advance(1e6,3);
      assert.equal(clock.dialogue,'wibble');
    }
  }
});

test('notification modes select one routine text layer while keeping knockouts and counters',async()=>{
  const {combatPreferences}=await import('../src/ui/encounter-settings.js');
  assert.equal(combatPreferences({enemyAnnouncements:'manual'}).combatNotifications,'standard');
  assert.equal(combatPreferences({combatNotifications:'obsolete'}).combatNotifications,'standard');
  for(const mode of ['minimal','standard','detailed']){
    assert.equal(combatPreferences({combatNotifications:mode}).combatNotifications,mode);
    const battle=start(),target=battle.foes[0],events=[];
    target.hp=1;
    resolvePartyRound(battle,battle.party.map(a=>({actor:a.id,skill:'attack',target:target.id})),data,()=>.5,events);
    const playback=createChoreographedPlayback(battle,events,{...options,notifications:mode});
    assert.equal(playback.notices.some(n=>n.action.routine),mode==='detailed');
    assert.ok(playback.notices.some(n=>/defeated/.test(n.action.message)));
    const hit=playback.cues.find(a=>a.kind==='impact');
    assert.ok(playback.frame(hit.time).feedback.some(x=>x.amount>0));
  }
});

test('Halo reacts once to a real captive hit per round, even without ability previews',()=>{
  const battle=start(true),events=[],angel=battle.foes[1];
  const result=resolvePartyRound(battle,battle.party.map(a=>({actor:a.id,skill:'attack',target:angel.id})),data,()=>.5,events);
  for(const notifications of ['minimal','standard','detailed']){
    const playback=createChoreographedPlayback(battle,events,{...options,notifications});
    assert.deepEqual(playback.dialogues.filter(d=>d.scene.startsWith('halo')).map(d=>d.scene),['haloAlarm']);
    assert.equal(playback.notices.some(n=>n.action.message.includes('wibble')),false);
    const clock=animationClock(playback,false);
    for(let i=0;i<30&&!clock.done;i++){
      clock.advance(1e6,3);
      if(clock.dialogue==='haloAlarm')break;
      clock.acknowledge();
    }
    assert.equal(clock.dialogue,'haloAlarm');
    clock.advance(1e6,3);
    assert.equal(clock.dialogue,'haloAlarm');
    clock.acknowledge();
    assert.notEqual(clock.dialogue,'haloAlarm');
  }
  assert.ok(result.foes[1].hp<angel.hp);
});
