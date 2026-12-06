import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {data,departedParty,route} from '../tools/simulate-trail.mjs';
import {maps,villageMap} from '../src/data/willowbrook.js';
import {finaleScenes,angelResident} from '../src/data/chapter-finale.js';
import {caveSpringCheckpoint,caveZone} from '../src/data/gaunt-cave.js';
import {deriveStats,cumulativeXp} from '../src/engine/calculations.js';
import {awakenRadiantBlade,attemptFlee,resolvePartyRound,canRadiant} from '../src/engine/party-battle.js';
import {gauntAction} from '../src/engine/gaunt.js';
import {beginEncounter,recordTravel} from '../src/engine/woodland.js';
import {finishStoryBattle} from '../src/engine/chapter-finale.js';
import {dialogueChoices,interactVillage,parseSave,serializeSave,walkVillage} from '../src/engine/willowbrook.js';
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
  assert.equal(begun.battle.foes[1].name,'Captive slime');
  assert.deepEqual(begun.battle.log,['Free the captive slime.']);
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
  assert.equal(recovered.dialogue.lines,finaleScenes.captiveFailure);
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
  const healed=finishStoryBattle(begun.state,result);
  assert.equal(healed.dialogue.lines,finaleScenes.gauntDefeat);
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
  assert.deepEqual(save(defeated).followers.map(a=>a.id),['halo','angel']);
});

test('elder concludes once and completed saves retain location and content gates',()=>{
  const s=purified();
  const arrived=step({...s,mapId:'lower',x:1,y:13},'left').state;
  const closing=act({...arrived,mapId:'elder',x:6,y:3,facing:'up'});
  assert.equal(closing.dialogue.lines,finaleScenes.elder);
  const complete=save(drain(closing));
  assert.equal(complete.finale,'complete');
  assert.deepEqual([complete.mapId,complete.x,complete.y],['elder',6,3]);
  assert.equal(act(complete).dialogue.lines,finaleScenes.elderAfter);
  assert.equal(complete.chapter,1);
  assert.deepEqual(complete.party.map(actor=>actor.id),['lyra','halo']);
  const resident=act({...complete,mapId:'village',x:angelResident.x,y:angelResident.y+1,facing:'up'});
  assert.equal(resident.dialogue.lines,finaleScenes.resident);
  const blocked=step({...complete,mapId:'upper',x:22,y:4},'up').state;
  assert.equal(blocked.mapId,'upper');
  assert.equal(villageMap(complete).npcs.filter(a=>a.id==='angel').length,1);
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
  assert.equal(villageMap(state).npcs.filter(actor=>actor.id==='angel').length,1);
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
    const result=resolvePartyRound(battle,[{actor:'lyra',skill:'sweeping_slash'},{actor:'halo',skill:'attack',target:'enemy_0'}],data,()=>.5);
    state=save(finishStoryBattle(begun,result));
  }
  assert.ok(state.party[0].level>startLevel);
  assert.equal(state.party[0].xp,state.party[1].xp);
  assert.deepEqual(state.party.map(actor=>actor.id),['lyra','halo']);
  assert.equal(state.finale,'complete');
  assert.ok(state.party.every(actor=>data.characters[actor.id].skills.every(skill=>actor.level>=data.skills[skill].level)));
});
