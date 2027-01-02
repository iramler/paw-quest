import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {data,departedParty,route} from '../tools/simulate-trail.mjs';
import {maps,villageMap} from '../src/data/willowbrook.js';
import {finaleScenes} from '../src/data/chapter-finale.js';
import {caveSpringCheckpoint,caveZone} from '../src/data/gaunt-cave.js';
import {deriveStats,cumulativeXp} from '../src/engine/calculations.js';
import {awakenRadiantBlade,attemptFlee,resolvePartyRound,canRadiant} from '../src/engine/party-battle.js';
import {gauntAction,gauntOutcome} from '../src/engine/gaunt.js';
import {beginEncounter,recordTravel} from '../src/engine/woodland.js';
import {finishStoryBattle} from '../src/engine/chapter-finale.js';
import {canCancelDialogue,cancelVillageDialogue,dialogueChoices,interactVillage,parseSave,serializeSave,walkVillage} from '../src/engine/willowbrook.js';
import {animationClock,animationFor,animationScene,createChoreographedPlayback} from '../src/ui/battle-animation.js';
import {gauntBattlePose} from '../src/ui/gaunt-art.js';
import {stageFinale} from '../src/ui/chapter-finale-art.js';
import {wibblePose} from '../src/ui/wibble-art.js';
import {createBattlePlayback} from '../src/ui/battle-playback.js';
import {createBattleSession} from '../src/ui/battle-session.js';
import {enemyHealthVisible} from '../src/ui/battle-interface-view.js';
import {castFieldSpecial,fieldSkills} from '../src/engine/restoration.js';
import {explorationMusic} from '../src/data/music.js';

const legacy=(difficulty='normal')=>{
  const state=departedParty(42000,difficulty);
  return {...state,mapId:'gaunt_room',x:11,y:8,facing:'right',checkpoint:caveSpringCheckpoint,
    encounter:{zone:caveZone,seed:42000,steps:2,threshold:7},
    followers:[{id:'halo',x:10,y:8}],party:state.party.map(actor=>{
      const stats=deriveStats(data.characters[actor.id],5,data.balance,actor.bonuses);
      return {...actor,stats,level:5,xp:cumulativeXp(5,data.balance),hp:stats.hp,mp:stats.mp};
    })};
};
const act=(s,choice)=>interactVillage(s,data,maps,choice);
const save=s=>parseSave(serializeSave(s),data);
const drain=s=>{
  while(s.dialogue&&!dialogueChoices(s.dialogue))s=act(s);
  return s;
};
const step=(s,dir)=>recordTravel(s,walkVillage(s,dir),data);
const choose=(s,choice)=>act(drain(act(s)),choice);
function start(s=legacy()) {
  const {startGaunt,...ready}=choose(s,0);
  assert.equal(startGaunt,true);
  return beginEncounter(save(ready),data.encounters.gaunt,data,{bossStory:true});
}
function physicalVictory(begun) {
  begun.battle.foes[0].hp=1;
  const commands=[{actor:'lyra',skill:'attack',target:'enemy_0'},{actor:'halo',skill:'holy_light',target:'enemy_0'}];
  const frenzy=resolvePartyRound(begun.battle,commands,data,()=>.5);
  assert.equal(frenzy.frantic,true);
  return frenzy.outcome==='awakening'?frenzy:resolvePartyRound(frenzy,commands,data,()=>.5);
}
const purified=()=>{
  const begun=start();
  return drain(finishStoryBattle(begun.state,awakenRadiantBlade(physicalVictory(begun),data)));
};

test('old version 1 arrival accepts a deliberate confrontation and declining permits retreat',()=>{
  const state=save(legacy());
  assert.equal(state.finale,undefined);
  assert.equal(act(state).dialogue.lines,finaleScenes.confrontation);
  assert.deepEqual(choose(state,1),state);
  const begun=start(state);
  assert.equal(begun.battle.foes[1].name,'Captive Wibble');
  assert.deepEqual(begun.battle.log,['Free the captive Wibble.']);
  assert.equal(begun.state.gauntAttempted,true);
  assert.throws(()=>attemptFlee(begun.battle,data,()=>0),/Cannot flee/);
  assert.equal(explorationMusic(begun.state,maps.gaunt_room),'gaunt');
  assert.equal(act(begun.state).dialogue.lines,finaleScenes.retry);
});

test('an older purified development save can resume the escort without replaying Gaunt',()=>{
  const state=save({...legacy(),radiantUnlocked:true});
  assert.equal(state.finale,'escort');
  assert.equal(act({...state,x:14,y:7,facing:'right'}).dialogue.lines,finaleScenes.cleansed);
  assert.deepEqual(state.followers.map(a=>a.id),['halo','angel']);
});

test('production battle uses approved enemy profiles, forced healing and nonverbal Wibble',()=>{
  const {battle}=start();
  const [gaunt,captive]=battle.foes;
  assert.deepEqual(gaunt.stats,{hp:380,mp:20,atk:52,def:44,spd:30});
  assert.deepEqual(captive.stats,{hp:50,mp:12,atk:5,def:20,spd:10});
  assert.equal(captive.criticalImmune,true);
  assert.equal(canRadiant(battle,data),false);
  for (const [hp,mp,roll,skill] of [[191,20,.79,'attack'],[191,20,.8,'wing_buffet'],[191,3,.99,'attack']]){
    Object.assign(gaunt,{hp,mp});
    assert.equal(gauntAction(gaunt,battle,data,()=>roll).skill,skill);
  }
  Object.assign(gaunt,{hp:190,mp:20});
  assert.equal(gauntAction(gaunt,battle,data,()=>.9),null);
  assert.deepEqual([gaunt.hp,gaunt.mp,captive.mp],[257,20,9]);
  const events=[];
  const played=resolvePartyRound(battle,battle.party.map(a=>({actor:a.id,skill:'defend'})),data,()=>.5,events);
  const wibble=events.find(a=>a.skill==='wibble');
  assert.match(wibble.narration,/wibbles nervously/);
  assert.equal(played.foes[1].mp,9);
});

test('captive failure overrides a simultaneous KO and ambush effects play before recovery',()=>{
  const begun=start();
  begun.battle.foes.forEach(a=>a.hp=1);
  begun.battle.foes[1].mp=0;
  const events=[];
  const resolved=resolvePartyRound(begun.battle,[
    {actor:'lyra',skill:'sweeping_slash'},{actor:'halo',skill:'defend'},
  ],data,()=>.5,events);
  assert.equal(resolved.outcome,'defeat');
  assert.equal(resolved.failure,'captive');
  assert.equal(resolved.foes[0].hp,0);
  assert.equal(resolved.foes[1].hp,0);
  const buffet=events.findIndex(e=>e.narration?.includes('enraged'));
  assert.ok(buffet>0);
  assert.equal(events[buffet].state.party.some(a=>a.hp>0),true);
  assert.equal(events[buffet+1].state.party.every(a=>a.hp===0),true);
  const playback=createBattlePlayback(begun.battle,events);
  assert.equal(playback.frame(playback.duration).state.party.every(a=>a.hp===0),true);
  const recovered=finishStoryBattle(begun.state,resolved);
  assert.deepEqual(recovered.dialogue.lines.slice(0,1),finaleScenes.captiveFailure);
  assert.equal(recovered.mapId,'gaunt_room');
  const saved=save(drain(recovered));
  assert.equal(saved.mapId,'cave_recovery');
  assert.ok(saved.party.every(a=>a.hp===a.stats.hp&&a.mp===a.stats.mp));
  assert.equal(saved.party[0].xp,begun.state.party[0].xp);
  assert.equal(saved.radiantUnlocked,undefined);
  assert.equal(start({...saved,mapId:'gaunt_room',x:11,y:8,facing:'right'}).battle.foes[0].hp,380);
});

test('ordinary defeat uses shared Hard recovery and preserves resources earned before the fight',()=>{
  const begun=start({...legacy('hard'),treasures:['cave_treasure']});
  begun.battle.party.forEach(a=>a.hp=1);
  const result=resolvePartyRound(begun.battle,[
    {actor:'lyra',skill:'attack',target:'enemy_0'},{actor:'halo',skill:'attack',target:'enemy_0'},
  ],data,()=>.99);
  assert.equal(result.outcome,'defeat');
  assert.equal(result.failure,undefined);
  const recovery=finishStoryBattle(begun.state,result);
  assert.deepEqual(recovery.dialogue.lines.slice(0,1),finaleScenes.gauntDefeat);
  const healed=drain(recovery);
  assert.equal(healed.mapId,'home');
  assert.deepEqual(healed.treasures,['cave_treasure']);
  assert.equal(healed.encounter.steps,0);
});

test('production victory remains corrupted until the purification sequence is committed',()=>{
  const begun=start();
  const result=awakenRadiantBlade(physicalVictory(begun),data);
  assert.equal(result.outcome,'victory');
  assert.equal(result.radiantUnlocked,true);
  const pending=finishStoryBattle(begun.state,result);
  assert.equal(pending.finale,undefined);
  assert.equal(pending.party[0].xp,1600);
  assert.equal(explorationMusic(pending,maps.gaunt_room),'gaunt');
  assert.throws(()=>serializeSave(pending),/Finish the scene/);
  assert.equal(save(begun.state).party[0].xp,1000,'interrupted scene rolls back');
  const rescued=save(drain(pending));
  assert.equal(rescued.radiantUnlocked,true);
  assert.equal(rescued.finale,'escort');
  assert.deepEqual(rescued.followers.map(a=>a.id),['halo','angel']);
  assert.deepEqual(rescued.party.map(a=>a.id),['lyra','halo','angel']);
  assert.equal(explorationMusic(rescued,maps.gaunt_room),'cave');
  assert.equal(act({...rescued,x:14,y:7,facing:'right'}).dialogue.lines,finaleScenes.cleansed);
  assert.equal(drain(act(rescued)).party[0].xp,1600);
  assert.equal(rescued.bestiary.some(a=>a.id==='angel'),false);
});

test('Angel follows on foot and through woodland battles and defeat as a temporary playable combatant',()=>{
  let state=purified();
  for(const [door,next] of [
    [[0,8],'cave_recovery'],[[0,8],'cave_deep'],[[0,9],'cave_central'],
    [[0,11],'cave_outer'],[[0,10],'foothills'],[[0,8],'upper'],
    [[0,15],'middle'],[[0,10],'lower'],[[0,13],'village'],
  ]){
    for (const dir of route(state,door)) {
      const travel=step(state,dir);
      state=travel.state;
      // Simulate escaping on this routing test, and reset the finished encounter.
      if(travel.encounter) {
        const begun=beginEncounter(state,travel.encounter,data);
        assert.equal(begun.battle.party.length,3);
        assert.equal(begun.battle.radiantUnlocked,true);
        state=finishStoryBattle(begun.state,{...begun.battle,outcome:'fled'});
      }
    }
    assert.equal(state.mapId,next);
    state=save(state);
    if(next!=='village')assert.deepEqual(state.followers.map(a=>a.id),['halo','angel']);
  }
  assert.equal(state.finale,'report');
  assert.deepEqual(state.followers.map(a=>a.id),['halo','angel']);
  assert.equal(villageMap(state).npcs.filter(a=>a.id==='angel').length,0);
  const defeated=finishStoryBattle({...purified(),mapId:'upper'},{outcome:'defeat',party:state.party,foes:[]});
  assert.deepEqual(save(drain(defeated)).followers.map(a=>a.id),['halo','angel']);
});

test('report and homecoming are separate save stages before the optional bedtime ending',()=>{
  const rescued=purified();
  const arrived=save(step({...rescued,mapId:'lower',x:1,y:13},'left').state);
  assert.equal(arrived.dialogue,null);
  const closing=act({...arrived,mapId:'elder',x:6,y:3,facing:'up'});
  assert.equal(closing.dialogue.lines,finaleScenes.elder);
  const reported=save(drain(closing));
  assert.equal(reported.finale,'homecoming');
  assert.equal(act(reported).dialogue.lines,finaleScenes.elderAfter);
  const atHome={...reported,mapId:'home',x:4,y:5,facing:'up'};
  const family=act(atHome);
  assert.equal(family.dialogue.lines,finaleScenes.homecoming);
  const bedtime=save(drain(family));
  assert.equal(bedtime.finale,'bedtime');
  assert.equal(act(bedtime).dialogue.lines,finaleScenes.dadAfter);
  assert.equal(act({...bedtime,x:10,y:4,facing:'up'}).dialogue.lines,finaleScenes.momAfter);
  const bed={...bedtime,x:2,y:3,facing:'up',party:bedtime.party.map(a=>({...a,hp:1,mp:0}))};
  const options=act(bed);
  assert.deepEqual(dialogueChoices(options.dialogue),['Rest and recover','Go to sleep — End Chapter 1','Cancel']);
  assert.deepEqual(act(options,2),bed);
  assert.deepEqual(cancelVillageDialogue(options),bed);
  const rest=act(options,0);
  assert.equal(rest.finale,'bedtime');
  assert.ok(rest.party.every(a=>a.hp===a.stats.hp&&a.mp===a.stats.mp));
  const confirm=act(act(bed),1);
  assert.equal(confirm.dialogue.lines[0][1],'Are you ready to end Chapter 1? You can continue exploring after completing the chapter.');
  assert.deepEqual(dialogueChoices(confirm.dialogue),['Yes','No']);
  assert.deepEqual(act(confirm,1),bed);
  const ending=act(confirm,0);
  assert.equal(ending.dialogue.lines,finaleScenes.bedtime);
  assert.throws(()=>serializeSave(ending),/Finish the scene/);
  const complete=save(drain(ending));
  assert.equal(complete.finale,'complete');
  assert.deepEqual([complete.mapId,complete.x,complete.y],['home',2,3]);
  assert.equal(complete.chapter,1);
  assert.deepEqual(complete.party.map(actor=>actor.id),['lyra','halo','angel']);
  assert.deepEqual(dialogueChoices(act(complete).dialogue),['Yes','No']);
  assert.equal(step({...complete,mapId:'upper',x:22,y:4},'up').state.mapId,'upper');
  assert.equal(villageMap(complete).npcs.some(a=>a.id==='angel'),false);
});

test('production combo menu can cancel a replacement without losing the prior command',()=>{
  const state=purified();
  const begun=beginEncounter(state,{enemies:['amber_slime'],scripted:false},data);
  const session=createBattleSession({...begun,data});
  session.select('attack');
  session.target('enemy_0');
  assert.equal(session.active,'halo');
  session.openSpecial();
  session.select('radiant_blade','special');
  assert.equal(session.phase,'warning');
  session.confirm();
  session.back();
  assert.deepEqual(session.actions().map(action=>action.skill),['attack']);
  session.select('radiant_blade','special');
  session.confirm();
  session.target('enemy_0');
  assert.equal(session.active,'angel');
  session.select('defend');
  assert.equal(session.phase,'review');
  session.confirm();
  while(session.phase==='playback')session.advance(60,3);
  assert.ok(session.history.some(line=>line.includes('unleash Radiant Blade')));
  assert.deepEqual(session.state.party.map(a=>a.mp),begun.battle.party.map(a=>a.mp-(a.id==='angel'?0:3)));
});

test('reference completion save from the production browser round-trips in place',()=>{
  const file=new URL('./fixtures/chapter-1-complete.json',import.meta.url);
  const state=parseSave(readFileSync(file,'utf8'),data);
  assert.deepEqual(save(state),state);
  assert.deepEqual([state.finale,state.radiantUnlocked,state.mapId,state.x,state.y],['complete',true,'elder',6,3]);
  assert.ok(state.party.every(hero=>hero.xp===2100&&hero.level===7));
  assert.equal(villageMap(state).npcs.filter(actor=>actor.id==='angel').length,0);
  assert.deepEqual(state.party.map(actor=>actor.id),['lyra','halo','angel']);
  const closing=act(state);
  assert.equal(closing.dialogue.lines,finaleScenes.elderAfter);
});

test('frantic cue precedes a guaranteed same-turn Wing Buffet, including an otherwise lethal round',()=>{
  const {battle}=start();
  Object.assign(battle.foes[0],{hp:1,mp:0});
  const events=[];
  const resolved=resolvePartyRound(battle,[
    {actor:'lyra',skill:'attack',target:'enemy_0'},{actor:'halo',skill:'holy_light',target:'enemy_0'},
  ],data,()=>.5,events);
  const notice=events.findIndex(e=>e.scene==='frantic');
  assert.ok(notice>=0);
  const wing=events[notice+1];
  assert.equal(wing.skill,'wing_buffet');
  assert.deepEqual(wing.targets,['lyra','halo']);
  assert.deepEqual(wing.state.foes.map(foe=>foe.mp),[0,12]);
  assert.equal(events[notice].state.foes[0].hp,1);
  assert.ok(['active','awakening'].includes(resolved.outcome));
});

test('mandatory cinematic queues one manual unlock, spends no MP, and only awards XP once',()=>{
  const begun=start(), fallen=physicalVictory(begun), events=[];
  assert.equal(fallen.outcome,'awakening');
  assert.equal(fallen.party[0].xp,begun.battle.party[0].xp);
  assert.equal(fallen.foes[0].collapsed,true);
  assert.equal(canRadiant(fallen,data),false);
  const awakened=awakenRadiantBlade(fallen,data,events);
  assert.deepEqual(events[0].state.party.map(hero=>hero.mp),fallen.party.map(hero=>hero.mp));
  assert.equal(events[0].cinematic,true);
  assert.equal(events[1].state.foes[0].purified,true);
  const timeline=createChoreographedPlayback(fallen,events,{chapter1:true});
  const contact=timeline.cues.find(cue=>cue.kind==='impact').time;
  const poseAt=time=>{
    const frame=timeline.frame(time);
    return gauntBattlePose(frame.state.foes.find(foe=>foe.definition==='gaunt'),frame.action);
  };
  assert.equal(poseAt(0),'collapsed');
  assert.equal(poseAt(contact-1),'collapsed');
  assert.equal(poseAt(contact),'purified');
  assert.equal(poseAt(timeline.duration),'purified');
  assert.equal(events[2].scene,'learned');
  assert.equal(awakened.radiantUnlocked,true);
  assert.equal(awakenRadiantBlade(awakened,data),awakened);
  assert.equal(awakened.party[0].xp,fallen.party[0].xp+600);
});

test('legacy village-resident checkpoint migrates to travel with Angel until the Elder report',()=>{
  const old={...legacy(),mapId:'village',x:31,y:16,radiantUnlocked:true,finale:'resident'};
  const state=save(old);
  assert.equal(state.finale,'report');
  assert.deepEqual(save(state),state);
  assert.equal(villageMap(state).npcs.some(npc=>npc.id==='angel'),false);
  const angel=state.party.at(-1), halo=state.party[1];
  assert.deepEqual([angel.level,angel.xp],[halo.level,halo.xp]);
  const noBoost=deriveStats(data.characters.halo,halo.level,data.balance);
  for(const [stat,value] of Object.entries(angel.stats))assert.equal(value,Math.round(noBoost[stat]/2));
  assert.deepEqual(fieldSkills(angel,data),['halo_heal']);
  const wounded=state.party.map(member=>member.id==='lyra'?{...member,hp:1}:member);
  const healed=castFieldSpecial(wounded,'angel','halo_heal','lyra',data);
  assert.equal(healed.changes[0].id,'lyra');
  assert.equal(healed.party.at(-1).mp,angel.mp-3);
});

test('Auto Attack retargets in initiative order, does not spend MP, and stops after one round',()=>{
  const state=purified(), begun=beginEncounter(state,{enemies:['green_slime','shadow_touched_boar'],scripted:false},data);
  begun.battle.foes[0].hp=1;
  const session=createBattleSession({...begun,data});
  assert.equal(session.autoAvailable,true);
  session.autoAttack();
  assert.equal(session.phase,'playback');
  session.autoAttack();
  while(session.phase==='playback')session.advance(80,3);
  assert.equal(session.state.round,1);
  assert.equal(session.state.foes[0].hp,0);
  assert.ok(session.state.foes[1].hp<session.state.foes[1].stats.hp);
  assert.deepEqual(session.state.party.map(a=>a.mp),begun.battle.party.map(a=>a.mp));
  assert.equal(session.phase,'command');
  const boss=createBattleSession({...start(),data});
  assert.equal(boss.autoAvailable,false);
  boss.autoAttack();
  assert.equal(boss.phase,'command');
});

test('enemy health visibility follows difficulty and boss status',()=>{
  assert.deepEqual(['easy','normal','hard'].map(mode=>[enemyHealthVisible(mode,false),enemyHealthVisible(mode,true)]),
    [[true,true],[true,false],[false,false]]);
});

test('scripted battle dialogue holds every playback speed until acknowledged',()=>{
  const begun=start();
  Object.assign(begun.battle.foes[0],{hp:1,mp:0});
  const session=createBattleSession({...begun,data,announce:false});
  for(let round=0;round<3&&session.phase==='command';round++){
    session.select('attack');
    session.target('enemy_0');
    session.select('attack');
    session.target('enemy_0');
    session.confirm();
    for(let frame=0;frame<400&&session.phase==='playback';frame++){
      session.advance(80,3);
      if(!session.dialogue)continue;
      const held=session.visible, scene=session.dialogue;
      session.advance(5000,3);
      assert.equal(session.dialogue,scene);
      assert.equal(session.visible,held);
      session.acknowledge();
    }
  }
  assert.equal(session.phase,'awakening');
  session.confirm();
  assert.equal(session.phase,'awakening');
  session.openAwakening();
  session.confirm();
  assert.equal(session.phase,'playback');
  for(let i=0;i<350&&!session.dialogue;i++)session.advance(80,1);
  assert.equal(session.dialogue,'learned');
  session.acknowledge();
  session.advance(80,1);
  assert.equal(session.phase,'result');
});

test('regular battles keep granting shared XP after Chapter 1 completion',()=>{
  let state=parseSave(readFileSync(new URL('./fixtures/chapter-1-complete.json',import.meta.url),'utf8'),data);
  const startLevel=state.party[0].level;
  for(let round=0;round<30&&state.party[0].level===startLevel;round++){
    const {state:begun,battle}=beginEncounter(state,{enemies:Array(6).fill('iron_beetle'),scripted:false},data);
    for(const foe of battle.foes)foe.hp=1;
    const result=resolvePartyRound(battle,[{actor:'lyra',skill:'sweeping_slash'},
      ...['halo','angel'].map(actor=>({actor,skill:'attack',target:'enemy_0'}))],data,()=>.5);
    state=save(finishStoryBattle(begun,result));
  }
  assert.ok(state.party[0].level>startLevel);
  assert.equal(state.party[0].xp,state.party[1].xp);
  assert.deepEqual(state.party.map(actor=>actor.id),['lyra','halo','angel']);
  assert.equal(state.finale,'complete');
  assert.ok(state.party.every(actor=>data.characters[actor.id].skills.every(skill=>actor.level>=data.skills[skill].level)));
});


for(const fallen of ['lyra','halo']){
  test('scripted awakening revives '+fallen+' to 1 HP before selecting the free combo',()=>{
    const {battle}=start();
    battle.frantic=true;
    battle.foes[0].hp=1;
    const winner=battle.party.find(actor=>actor.id!==fallen);
    const down=battle.party.find(actor=>actor.id===fallen);
    down.hp=0;
    down.mp=0;
    winner.stats.spd=100;
    const events=[];
    const ready=resolvePartyRound(battle,[{actor:winner.id,skill:'attack',target:'enemy_0'}],data,()=>.5,events);
    assert.equal(ready.outcome,'awakening');
    assert.equal(events.find(e=>e.scene==='awakening').state.party.find(a=>a.id===fallen).hp,1);
    assert.equal(ready.party.find(a=>a.id===fallen).mp,0);
    assert.equal(down.hp,0);
    assert.equal(canRadiant({...ready,outcome:'active',radiantUnlocked:true},data),false);
    assert.equal(awakenRadiantBlade(ready,data).outcome,'victory');
  });
}

test('first and repeat Halo recovery preserve the checkpoint and all three heroes across saves',()=>{
  const started=purified();
  const battle={outcome:'defeat',party:started.party.map(hero=>({...hero,hp:0,mp:0})),foes:[]};
  const first=finishStoryBattle(started,battle);
  assert.match(first.dialogue.lines[0][1],/The last adventurer falls/);
  assert.equal(first.mapId,started.mapId);
  assert.equal(canCancelDialogue(first),false);
  const checkpoint=save(first.dialogue.checkpoint);
  assert.equal(checkpoint.mapId,'cave_recovery');
  assert.equal(checkpoint.recoverySeen,undefined);
  assert.deepEqual(checkpoint.party.map(hero=>hero.id),['lyra','halo','angel']);
  const fullyRecovered=save(drain(first));
  assert.deepEqual(fullyRecovered.recoverySeen,['halo']);
  assert.ok(fullyRecovered.party.every(hero=>hero.hp===hero.stats.hp&&hero.mp===hero.stats.mp));
  assert.equal(fullyRecovered.party[0].xp,started.party[0].xp);
  const repeat=finishStoryBattle(fullyRecovered,battle);
  assert.equal(repeat.dialogue.lines[0][1],'A faint wibble echoes through the darkness.');
  assert.equal(repeat.dialogue.lines.length,2);
  assert.deepEqual(drain(repeat).recoverySeen,['halo']);
});

test('each post-purification villager offers the correct script and the siblings can always answer No',()=>{
  const s={...purified(),mapId:'village',finale:'report'};
  const cases=[
    ['hazel',23,22,'right','hazel'],['buck',44,13,'right','buckBefore'],
    ['thimble',21,9,'right','thimble'],['pebble',40,13,'right','velma'],
    ['moss',34,20,'down','moss'],['eugene',23,12,'right','eugene'],
  ];
  for(const [id,x,y,facing,script] of cases){
    for(const finale of ['report','homecoming','bedtime','complete']){
      assert.equal(act({...s,x,y,facing,finale}).dialogue.lines,finaleScenes[id==='buck'&&finale!=='report'?'buckAfter':script]);
    }
  }
  const oldMemory={...s,x:25,y:10,facing:'down',conversations:['foxes:helped']};
  let waiting=drain(act(oldMemory));
  assert.equal(waiting.dialogue.lines,finaleScenes.wibbles);
  for(let i=0;i<12;i++){
    assert.deepEqual(dialogueChoices(waiting.dialogue),['Yes','No']);
    assert.equal(canCancelDialogue(waiting),false);
    waiting=drain(act(waiting,1));
    assert.equal(waiting.dialogue.lines,finaleScenes.wibblesNo);
  }
  const yes=act(waiting,0);
  assert.equal(yes.dialogue.lines,finaleScenes.wibblesYes);
  const repeated=drain(act(save(drain(yes))));
  assert.deepEqual(dialogueChoices(repeated.dialogue),['Yes','No']);
  assert.equal(canCancelDialogue(repeated),true);
});

test('Gaunt explains what happened before Lyra names Angel, and recruitment waits for the scene to end',()=>{
  const begun=start();
  let pending=finishStoryBattle(begun.state,awakenRadiantBlade(physicalVictory(begun),data));
  assert.deepEqual(pending.dialogue.lines.slice(2,2+finaleScenes.cleansed.length),finaleScenes.cleansed);
  const naming=pending.dialogue.lines.findIndex(([,text])=>text.includes('How about I call you Angel?'));
  assert.equal(naming,2+finaleScenes.cleansed.length);
  assert.deepEqual(pending.dialogue.lines.slice(0,2).map(([actor,text])=>[actor,text]),[
    ['gaunt','What happened? Everything feels like a terrible dream.'],
    ['gaunt',"I'm sorry I frightened you. You're free to go."],
  ]);
  const pageCount=pending.dialogue.lines.length;
  for(let page=0;page<pageCount;page++){
    assert.deepEqual(pending.party.map(hero=>hero.id),['lyra','halo']);
    pending=act(pending);
  }
  assert.equal(pending.dialogue,null);
  assert.deepEqual(pending.party.map(hero=>hero.id),['lyra','halo','angel']);
  assert.equal(pending.party[0].xp,1600);
});

test('new homecoming scripts match canonical manually advanced pages, including separate pauses',()=>{
  const document=readFileSync(new URL('../design/dialogue/chapter-1.md',import.meta.url),'utf8');
  const sections={
    'Gaunt’s explanation':'cleansed','First report to Elder Whiskerpaw':'elder',
    'Whiskerpaw after the report':'elderAfter','Homecoming with either parent':'homecoming',
    'Before the Elder report, after Angel joins':'parentsBeforeReport',
    'Bedtime':'bedtime','Hazel':'hazel','Thimble':'thimble','Velma':'velma','Moss':'moss','Eugene':'eugene',
  };
  for(const [heading,id] of Object.entries(sections)){
    const match=document.match(new RegExp('^#{3,4} '+heading+'\n([\\s\\S]*?)(?=^#|$(?![\\s\\S]))','m'));
    assert.ok(match,id);
    const pages=match[1].split('\n').flatMap(line=>{
      const spoken=line.match(/^\*\*[^*]+:\*\* (.+)$/);
      const action=line.match(/^\*([^*]+)\*$/);
      return spoken?[[false,spoken[1]]]:action?[[true,action[1]]]:[];
    });
    assert.deepEqual(finaleScenes[id].map(([speaker,line])=>[speaker===null,line]),pages,id);
  }
});

test('Buck’s two return conversations match the approved speaker, narration and page order',()=>{
  const document=readFileSync(new URL('../design/dialogue/chapter-1.md',import.meta.url),'utf8');
  const [before,after]=document.split('#### Buck — before report')[1].split('#### Thimble')[0].split('After report:');
  for(const [section,scene] of [[before,'buckBefore'],[after,'buckAfter']]){
    const pages=section.split('\n').flatMap(line=>{
      const spoken=/^\*\*(Buck|Lyra):\*\* (.+)$/.exec(line);
      const action=/^\*([^*]+)\*$/.exec(line);
      return spoken?[[spoken[1].toLowerCase(),spoken[2]]]:action?[[null,action[1]]]:[];
    });
    assert.deepEqual(finaleScenes[scene].map(([actor,text])=>[actor,text]),pages);
  }
});

test('Angel carries the captive fractions through awakening and commits once at the current shared level',()=>{
  for(const [level,hp,mp] of [[5,50,12],[5,30,3],[6,1,0],[7,49,9]]){
    const entry=legacy();
    entry.party=entry.party.map(actor=>{
      const stats=deriveStats(data.characters[actor.id],level,data.balance,actor.bonuses);
      return {...actor,stats,level,xp:cumulativeXp(level,data.balance),hp:stats.hp,mp:stats.mp};
    });
    const begun=start(entry);
    Object.assign(begun.battle.foes[1],{hp,mp});
    const awakening=physicalVictory(begun);
    const victory=awakenRadiantBlade(awakening,data);
    assert.deepEqual([victory.foes[1].hp,victory.foes[1].mp],[hp,mp]);
    const pending=finishStoryBattle(begun.state,victory);
    assert.throws(()=>serializeSave(pending),/Finish the scene/);
    assert.ok(!save(begun.state).party.some(hero=>hero.id==='angel'));
    const rescued=save(drain(pending));
    const angel=rescued.party.at(-1);
    assert.equal(angel.id,'angel');
    assert.equal(angel.level,victory.party[0].level);
    assert.deepEqual([angel.hp,angel.mp],[Math.max(1,Math.round(angel.stats.hp*hp/50)),Math.round(angel.stats.mp*mp/12)]);
    const concluded=save({...rescued,finale:'complete'});
    assert.deepEqual(concluded.party.at(-1),angel);
    assert.equal(concluded.followers.filter(hero=>hero.id==='angel').length,1);
  }
});

test('optional parents, Hazel and woodland dialogue follow the latest relevant milestone',()=>{
  const opening=departedParty(59,'normal');
  const visit=(state,mapId,id)=>{
    const npc=maps[mapId].npcs.find(n=>n.id===id);
    return act({...state,mapId,x:npc.x,y:npc.y+1,facing:'up',dialogue:null});
  };
  const noHalo={...opening,quest:'opening',followers:[],party:opening.party.slice(0,1)};
  const follower={...noHalo,quest:'escort',followers:[{id:'halo',x:4,y:5}]};
  const rescued={...purified(),finale:'report'};
  for(const [id,ordinary,later] of [['mother',/Good morning/,'momAfter'],['father',/planning on being home/,'dadAfter']]){
    assert.ok(visit(noHalo,'home',id).dialogue.lines.some(([,text])=>ordinary.test(text)));
    const withHalo=visit(follower,'home',id);
    assert.equal(withHalo.dialogue.lines[0][1],"Oh! Who's your little friend?");
    assert.equal(drain(withHalo).quest,'escort');
    const beforeReport=visit(rescued,'home',id);
    assert.equal(beforeReport.dialogue.lines,finaleScenes.parentsBeforeReport);
    assert.equal(drain(beforeReport).finale,'report');
    assert.equal(visit({...rescued,finale:'homecoming'},'home',id).dialogue.lines,finaleScenes.homecoming);
    assert.equal(visit({...rescued,finale:'complete'},'home',id).dialogue.lines,finaleScenes[later]);
  }
  const rest=act(visit(rescued,'home','bed'),0);
  assert.equal(rest.finale,'report');
  assert.ok(rest.party.every(member=>member.hp===member.stats.hp&&member.mp===member.stats.mp));
  assert.match(visit(follower,'village','hazel').dialogue.lines[0][1],/so glad you found out/);
  assert.equal(visit(rescued,'village','hazel').dialogue.lines,finaleScenes.hazel);
  assert.match(visit(opening,'lower','trail-keeper').dialogue.lines[0][1],/Slimes and squirrels/);
  assert.match(visit(rescued,'lower','trail-keeper').dialogue.lines.at(-1)[1],/what you've discovered/);
  for(const finale of ['homecoming','bedtime','complete']){
    assert.equal(visit({...rescued,finale},'lower','trail-keeper').dialogue.lines,finaleScenes.trailKeeperAfter);
  }
  assert.match(visit(opening,'lower','lookout').dialogue.lines[0][1],/boar guarding a chest/);
  for(const treasures of [[],['boar_treasure']]){
    assert.equal(visit({...opening,scriptedDefeats:['guard_boar'],treasures},'lower','lookout').dialogue.lines,finaleScenes.lookoutAfter);
  }
  for(const conversations of [[],['pebble:ordinary']]){
    assert.equal(visit({...rescued,conversations},'village','pebble').dialogue.lines,finaleScenes.velma);
  }
});

test('bedtime and recovery leave a final narrative page and use the existing transition markers',()=>{
  const s={...purified(),mapId:'home',x:2,y:3,facing:'up',finale:'bedtime'};
  let bedtime=act(act(act(s),1),0);
  assert.equal(bedtime.dialogue.next,'chapter-finish');
  assert.equal(bedtime.dialogue.lines.at(-1)[1],'Before long, all three are fast asleep.');
  assert.equal(drain(bedtime).finale,'complete');
  const recovery=finishStoryBattle(s,{outcome:'defeat',party:s.party,foes:[]});
  assert.equal(recovery.dialogue.lines.at(-1)[2],'recovery-gold');
  assert.ok(recovery.dialogue.lines.every(([,text])=>!/^Fade to black/.test(text)));
  assert.equal(drain(recovery).mapId,s.checkpoint.mapId);
});

test('assist metadata drives captive casting through impact at every speed, without a KO cue',()=>{
  for(const mp of [12,3]) {
    const {battle}=start();
    const [gaunt,angel]=battle.foes;
    gaunt.hp=190;
    angel.mp=mp;
    const events=[];
    resolvePartyRound(battle,[{actor:'lyra',skill:'defend'},{actor:'halo',skill:'defend'}],data,()=>.5,events);
    const timeline=createChoreographedPlayback(battle,events);
    const healing=timeline.cues.find(cue=>cue.kind==='action'&&cue.action.assistedBy===angel.id);
    assert.ok(healing);
    const plan=animationFor(healing.action);
    const spots=[{id:gaunt.id,x:80,y:90,w:48,size:60,side:'enemy'},
      {id:angel.id,x:120,y:92,w:30,size:40,side:'enemy'}];
    assert.ok(!timeline.audioCues.some(cue=>['enemyKO','allyKO'].includes(cue.event)));
    for(const speed of [1,1.5,2,3]){
      const clock=animationClock(timeline);
      function poseAt(time) {
        let frame=clock.advance((time-clock.elapsed)/speed,speed);
        while(clock.dialogue){
          clock.acknowledge();
          frame=clock.advance((time-clock.elapsed)/speed,speed);
        }
        const visible=frame.state.foes.find(actor=>actor.id===angel.id);
        assert.equal(visible.hp,50);
        assert.equal(visible.mp,mp-3);
        const key=animationScene(frame,spots).moves.get(angel.id)?.key;
        return wibblePose(visible,{key,captive:true});
      }
      assert.equal(poseAt(healing.time+plan.impact-1),'forced_healing');
      assert.equal(poseAt(healing.time+plan.impact+349),'forced_healing');
      clock.advance(3000,speed,true);
      assert.equal(poseAt(healing.time+plan.impact+351),mp>9?'captive':'exhausted');
    }
  }
});

test('Wibble presentation distinguishes distress, exhaustion, knockout and normal party behavior',()=>{
  const pose=(hp,mp,options={})=>wibblePose({hp,mp,stats:{mp:12}},{captive:true,...options});
  assert.equal(pose(50,12),'captive');
  assert.equal(pose(10,9),'captive');
  assert.equal(pose(10,6),'exhausted');
  assert.equal(pose(20,0),'exhausted');
  assert.equal(pose(20,0,{hurt:true}),'exhausted');
  assert.equal(pose(0,12,{key:'cast',hurt:true}),'defeated');
  assert.equal(pose(0,0,{key:'cast'}),'defeated');
  assert.equal(pose(20,0,{captive:false}),'idle');
  assert.equal(pose(20,0,{captive:false,victory:true}),'victory');
  assert.equal(pose(20,0,{captive:false,key:'defend'}),'guard');
  assert.equal(wibblePose({id:'halo',hp:50,mp:0}),'idle');
  const {battle}=start();
  battle.foes[0].hp=1;
  battle.foes[1].mp=0;
  assert.equal(gauntOutcome(battle),null);
  const won=physicalVictory({battle});
  assert.equal(won.outcome,'awakening');
  assert.equal(won.foes[1].hp,50);
  assert.equal(awakenRadiantBlade(won,data).outcome,'victory');
});

test('classic exploration holds the exhausted artwork from release until Angel joins',()=>{
  const map=maps.gaunt_room;
  const state=legacy();
  for(const [lines,key] of [[finaleScenes.confrontation,'captive'],[finaleScenes.purification,'exhausted']]){
    assert.ok(lines);
    const cast=[];
    stageFinale(map,{...state,dialogue:{lines,page:0}},cast,'',0);
    assert.equal(cast.find(actor=>actor.id==='angel').narrative.key,key);
    assert.equal(cast.find(actor=>actor.id==='angel').hoverDrop,1);
  }
});
