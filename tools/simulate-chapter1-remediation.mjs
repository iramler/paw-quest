import {data as legacyData} from './simulate-trail.mjs';
import {dataForEdition,mapsForEdition} from '../src/data/game-editions.js';
import {beetleGuard,boarGuard,entranceId,rockyFoothillsId,woodlandEdition} from '../src/data/woodland-phase1.js';
import {awardXp,damage,deriveStats} from '../src/engine/calculations.js';
import {findRoute} from '../src/engine/pathfinding.js';
import {advanceExplorationEvent} from '../src/engine/proximity-events.js';
import {beginEncounter,finishEncounter,recordTravel,releaseDeferredEncounter} from '../src/engine/woodland.js';
import {interactVillage,mapForState,walkVillage} from '../src/engine/willowbrook.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';
import {createRng} from '../src/engine/rng.js';
import {availableSkills,resolvePartyRound,startPartyBattle} from '../src/engine/party-battle.js';

const data=dataForEdition(legacyData,woodlandEdition);
const samples=Number(process.argv[2]??100);
const firstSeed=Number(process.argv[3]??42000);
const seeds=Array.from({length:samples},(_,i)=>firstSeed+i);

function arrival(seed,style) {
  let state=woodlandPlaytestFixture(data,'deep-first',1);
  state=placeWoodlandPlaytest({...state,encounter:{...state.encounter,seed}},entranceId);
  let regular=0, scripted=0;
  function win(encounter,id) {
    const begun=beginEncounter(state,encounter,data);
    const xp=encounter.enemies.reduce((sum,foe)=>sum+data.enemies[foe].xp,0);
    const battle={...begun.battle,outcome:'victory',
      foes:begun.battle.foes.map(foe=>({...foe,hp:0})),
      party:begun.battle.party.map(actor=>({...actor,...awardXp(actor,xp,data.balance)}))};
    state=finishEncounter(begun.state,battle,id);
    if(id)scripted++;
    else regular++;
  }
  function go(goal,destination) {
    for(let attempt=0;attempt<8;attempt++){
      const map=mapForState(state);
      const goals=destination?map.doors.filter(door=>door.map===destination).map(({x,y})=>[x,y]):[goal];
      const path=findRoute(map,state,goals,{blocked:(x,y)=>map.doors.some(door=>
        door.x===x&&door.y===y&&door.map!==destination)});
      if(!path)throw new Error('Unreachable '+[state.mapId,state.x,state.y,goal]);
      for(const direction of path){
        const before=state;
        const result=recordTravel(state,walkVillage(state,direction),data);
        state=result.state;
        if(result.encounter)win(result.encounter);
        while(state.scriptedEvent)state=advanceExplorationEvent(state,mapForState(state));
        while(state.dialogue)state=interactVillage(state,data);
        const released=releaseDeferredEncounter(state,data);
        state=released.state;
        if(released.encounter)win(released.encounter);
        if(state.mapId!==before.mapId||state.steps>before.steps+1)break;
      }
      if(destination?state.mapId===destination:state.x===goal[0]&&state.y===goal[1])return;
    }
    throw new Error('Route diverged at '+[state.mapId,state.x,state.y,goal]);
  }
  function exit(destination) {
    const door=mapForState(state).doors.find(candidate=>candidate.map===destination);
    if(!door)throw new Error('No exit from '+state.mapId+' to '+destination);
    go([door.x,door.y],destination);
  }
  exit('ranger_encampment');
  exit('gathering_grounds');
  if(style!=='direct'){
    exit('beaver_workshop');exit('gathering_grounds');
    exit('brookside_trail');go([13,29]);win(data.encounters[boarGuard],boarGuard);exit('gathering_grounds');
    exit('hidden_hollow');go([10,12]);exit('gathering_grounds');
  }
  exit('deep_woodland');
  if(style==='preparation'){
    go([15,32]);go([44,20]);go([15,32]);
  }
  exit(rockyFoothillsId);
  if(style==='preparation'){
    go([18,35]);win(data.encounters[beetleGuard],beetleGuard);
  }
  exit('gaunts_cave');
  const {level,xp}=state.party[0];
  return {level,xp,regular,scripted};
}

function returnTrip(seed,purified){
  let state=woodlandPlaytestFixture(data,'cave-return',5);
  const priorScenes=mapsForEdition(woodlandEdition).deep_woodland.events.flatMap(event=>
    event.variants.map(variant=>variant.completionFlag));
  state={...state,radiantUnlocked:purified,encounter:{...state.encounter,seed},
    woodland:{...state.woodland,flags:[...new Set([...state.woodland.flags,...priorScenes])]}};
  let regular=0;
  for(const destination of [rockyFoothillsId,'deep_woodland','gathering_grounds','ranger_encampment',entranceId,'village']){
    const map=mapForState(state);
    const door=map.doors.find(candidate=>candidate.map===destination);
    const directions=findRoute(map,state,[[door.x,door.y]],{blocked:(x,y)=>map.doors.some(candidate=>
      candidate.x===x&&candidate.y===y&&candidate!==door)});
    for(const direction of directions){
      const result=recordTravel(state,walkVillage(state,direction),data);
      state=result.state;
      if(result.encounter){
        regular++;
        const begun=beginEncounter(state,result.encounter,data);
        state=finishEncounter(begun.state,{...begun.battle,outcome:'victory'});
      }
    }
    if(state.mapId!==destination)throw new Error('Return route diverged before '+destination+' at '+[state.mapId,state.x,state.y,state.dialogue?.lines[0]?.[1],state.scriptedEvent?.id]);
  }
  return regular;
}

function battle(seed,level,enemies){
  const rng=createRng(seed);
  let battle=startPartyBattle(data,[{id:'lyra',level,bonuses:{hp:5}},{id:'halo',level}],enemies,{scripted:true});
  const initialHP=battle.party.reduce((total,actor)=>total+actor.stats.hp,0);
  let hit=0;
  while(battle.outcome==='active'&&battle.round<35){
    const foes=battle.foes.filter(actor=>actor.hp>0);
    const target=foes.reduce((first,foe)=>foe.hp<first.hp?foe:first);
    const weakest=battle.party.reduce((first,actor)=>actor.hp/actor.stats.hp<first.hp/first.stats.hp?actor:first);
    const commands=battle.party.filter(actor=>actor.hp>0).map(actor=>{
      const skills=availableSkills(actor,data);
      const heal=actor.id==='halo'?'halo_heal':'lyra_heal';
      if(weakest.hp&&weakest.hp/weakest.stats.hp<.48&&skills.includes(heal))return {actor:actor.id,skill:heal,target:weakest.id};
      if(actor.entangled)return {actor:actor.id,skill:'wait'};
      if(foes.length>=3&&skills.includes('sweeping_slash'))return {actor:actor.id,skill:'sweeping_slash'};
      if(skills.includes('power_slash'))return {actor:actor.id,skill:'power_slash',target:target.id};
      return {actor:actor.id,skill:'attack',target:target.id};
    });
    const events=[];
    battle=resolvePartyRound(battle,commands,data,rng,events);
    hit+=events.flatMap(event=>event.damage??[]).filter(impact=>impact.actor==='lyra'||impact.actor==='halo')
      .reduce((total,impact)=>total+impact.amount,0);
  }
  return {win:Number(battle.outcome==='victory'),rounds:battle.round,
    remaining:battle.party.reduce((total,actor)=>total+actor.hp,0)/initialHP,hit};
}

const mean=(values,field)=>+(values.reduce((sum,value)=>sum+(field?value[field]:value),0)/values.length).toFixed(2);
const arrivalResults=Object.fromEntries(['direct','thorough','preparation'].map(style=>{
  const group=seeds.map(seed=>arrival(seed,style));
  return [style,{xp:mean(group,'xp'),regular:mean(group,'regular'),scripted:mean(group,'scripted'),
    levels:Object.fromEntries([3,4,5,6,7,8].map(level=>[level,group.filter(result=>result.level===level).length]))}];
}));
const battleResults=Object.fromEntries([
  ['stumpcrusher-level-2',2,data.encounters[boarGuard].enemies],
  ['beetle-nest-level-5',5,data.encounters[beetleGuard].enemies],
  ['beetle-nest-level-6',6,data.encounters[beetleGuard].enemies],
].map(([label,level,enemies])=>{
  const group=seeds.map(seed=>battle(seed,level,enemies));
  return [label,Object.fromEntries(['win','rounds','remaining','hit'].map(field=>[field,mean(group,field)]))];
}));
const lyra=deriveStats(data.characters.lyra,5,data.balance);
const halo=deriveStats(data.characters.halo,5,data.balance);
const damageExamples={
  amberCritical:damage(data.enemies.amber_slime.stats.atk,lyra.def,1,data.balance,()=>0).amount,
  thornWhip:damage(data.enemies.autumn_bramble.stats.atk,halo.def,data.skills.thorn_whip.multiplier,data.balance,()=>.5).amount,
  stumpcrusher:damage(data.enemies.shadow_touched_boar.stats.atk,lyra.def,1,data.balance,()=>.5).amount,
};
console.log(JSON.stringify({samples,firstSeed,arrivalResults,battleResults,damageExamples,
  returnFights:{uncleansed:mean(seeds.map(seed=>returnTrip(seed,false))),purified:mean(seeds.map(seed=>returnTrip(seed,true)))}},null,2));
