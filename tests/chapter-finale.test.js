import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {data,departedParty,route} from '../tools/simulate-trail.mjs';
import {maps,villageMap} from '../src/data/willowbrook.js';
import {finaleScenes,angelResident} from '../src/data/chapter-finale.js';
import {caveSpringCheckpoint,caveZone} from '../src/data/gaunt-cave.js';
import {deriveStats,cumulativeXp} from '../src/engine/calculations.js';
import {attemptFlee,resolvePartyRound,canRadiant} from '../src/engine/party-battle.js';
import {gauntAction} from '../src/engine/gaunt.js';
import {beginEncounter,recordTravel} from '../src/engine/woodland.js';
import {finishStoryBattle} from '../src/engine/chapter-finale.js';
import {dialogueChoices,interactVillage,parseSave,serializeSave,walkVillage} from '../src/engine/willowbrook.js';
import {createBattlePlayback} from '../src/ui/battle-playback.js';
import {createBattleSession} from '../src/ui/trail-battle.js';
import {explorationMusic} from '../src/data/music.js';

const legacy=(difficulty='normal')=>{
  const state=departedParty(42000,difficulty);
  return {...state,mapId:'gaunt_room',x:13,y:8,facing:'up',checkpoint:caveSpringCheckpoint,
    encounter:{zone:caveZone,seed:42000,steps:2,threshold:7},
    followers:[{id:'halo',x:12,y:8}],party:state.party.map(actor=>{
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
function win(begun) {
  begun.battle.foes[0].hp=1;
  const commands=[{actor:'lyra',skill:'attack',target:'enemy_0'},{actor:'halo',skill:'holy_light',target:'enemy_0'}];
  return resolvePartyRound(begun.battle,commands,data,()=>.5);
}
const purified=()=>{
  const begun=start();
  return drain(finishStoryBattle(begun.state,win(begun)));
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
  assert.equal(act(state).dialogue.lines,finaleScenes.cleansed);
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
  assert.equal(start({...saved,mapId:'gaunt_room',x:13,y:8,facing:'up'}).battle.foes[0].hp,380);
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
  const result=win(begun);
  assert.equal(result.outcome,'victory');
  assert.equal(result.radiantUnlocked,false);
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
  assert.deepEqual(rescued.party.map(a=>a.id),['lyra','halo']);
  assert.equal(explorationMusic(rescued,maps.gaunt_room),'cave');
  assert.equal(act(rescued).dialogue.lines,finaleScenes.cleansed);
  assert.equal(drain(act(rescued)).party[0].xp,1600);
  assert.equal(rescued.bestiary.some(a=>a.id==='angel'),false);
});

test('Angel follows on foot and through woodland battles and defeat without becoming a combatant',()=>{
  let state=purified();
  for(const [door,next] of [
    [[0,8],'cave_recovery'],[[0,8],'cave_deep'],[[0,9],'cave_central'],
    [[0,11],'cave_outer'],[[0,10],'foothills'],[[0,8],'upper'],
    [[0,15],'middle'],[[0,10],'lower'],[[0,13],'village'],
  ]){
    for (const dir of route(state,door)) {
      const travel=step(state,dir);
      if(state.mapId.startsWith('cave_')||state.mapId==='gaunt_room') assert.equal(travel.encounter,null);
      state=travel.state;
      // Simulate escaping on this routing test, and reset the finished encounter.
      if(travel.encounter) {
        const begun=beginEncounter(state,travel.encounter,data);
        assert.equal(begun.battle.party.length,2);
        assert.equal(begun.battle.radiantUnlocked,true);
        state=finishStoryBattle(begun.state,{...begun.battle,outcome:'fled'});
      }
    }
    assert.equal(state.mapId,next);
    state=save(state);
    if(next!=='village')assert.deepEqual(state.followers.map(a=>a.id),['halo','angel']);
  }
  assert.equal(state.finale,'resident');
  assert.deepEqual(state.followers.map(a=>a.id),['halo']);
  assert.equal(villageMap(state).npcs.filter(a=>a.id==='angel').length,1);
  const resident=act({...state,x:angelResident.x,y:angelResident.y+1,facing:'up'});
  assert.equal(resident.dialogue.lines,finaleScenes.resident);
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
  const blocked=step({...complete,mapId:'upper',x:22,y:4},'up').state;
  assert.equal(blocked.mapId,'upper');
  assert.equal(villageMap(complete).npcs.filter(a=>a.id==='angel').length,1);
});

test('production combo menu can cancel a replacement without losing the prior command',()=>{
  const state=purified();
  const begun=beginEncounter(state,{enemies:['amber_slime'],scripted:false},data);
  const session=createBattleSession({...begun,data,render:()=>{},finish:()=>{},speed:1});
  const click=label=>session.view().choices.find(choice=>choice[0]===label)[1]();
  click('Attack');
  click('Amber Slime');
  assert.match(session.view().title,/Halo/);
  click('Special');
  click('Radiant Blade · 3 MP each');
  assert.match(session.view().title,/Replace/);
  click('Choose target');
  click('Back');
  assert.match(session.view().title,/Halo/);
  click('Special');
  click('Radiant Blade · 3 MP each');
  click('Choose target');
  click('Amber Slime');
  assert.equal(session.view().title,'Battle in progress');
  session.update(performance.now()+10000);
  assert.ok(session.displayed.log.some(line=>line.includes('unleash Radiant Blade')));
  assert.deepEqual(session.displayed.party.map(a=>a.mp),begun.battle.party.map(a=>a.mp-3));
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
