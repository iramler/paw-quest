import {caveSpring,caveSpringCheckpoint,redesignedCaveId} from '../data/gaunt-cave.js';
import {redesignedSpringCheckpoint} from '../data/gaunt-cave-redesign.js';
import {hollowId,hollowSpring,phaseOneMaps,woodlandEdition} from '../data/woodland-phase1.js';
import {mapsForEdition} from '../data/game-editions.js';
import {weakEncounter} from './weak-encounters.js';
import {startPartyBattle} from './party-battle.js';
import {createRng} from './rng.js';
import {placeAt} from './elevation.js';
import {applyUpgrade, heal} from './calculations.js';

export const springId='trail_spring';
const home={mapId:'home',x:3,y:3};
// Integer windows drawn at 0.84 produce a 15% measured direct-route reduction.
const legacyEncounterPace={beforeGaunt:.84,afterGaunt:.5};
const chapter1EncounterPace={beforeGaunt:.74,afterGaunt:.18};
export const springCheckpoints={
  [springId]:{mapId:'upper',x:40,y:8},
  [caveSpring]:caveSpringCheckpoint,
  [hollowSpring]:phaseOneMaps[hollowId].spring.checkpoint,
};
export const springAppearance=(state,id=springId)=>state.difficulty==='hard'?'spring-dry':
  state.difficulty==='normal'&&state.springs[id]?'spring-used':'spring';
const emptyCounter=(zone,seed)=>({zone,steps:0,threshold:null,seed});
const partyFields=({id,definition,name,level,xp,bonuses,stats,hp,mp})=>
  ({id,definition,name,level,xp,bonuses,stats,hp,mp});

function nextRoll(counter) {
  const rng=createRng(counter.seed??0);
  return [rng(),{...counter,seed:rng.snapshot()}];
}
export function sampleGroup(groups,random) {
  let ticket=random*groups.reduce((sum,group)=>sum+group.weight,0);
  return groups.find(group=>(ticket-=group.weight)<0).enemies;
}
function setThreshold(counter,table,pace,interval) {
  const [random,next]=nextRoll(counter);
  const [minimum,maximum]=table.steps;
  const weights=table.stepWeights;
  let offset;
  if (weights) {
    let ticket=random*weights.reduce((sum,weight)=>sum+weight,0);
    offset=weights.findIndex(weight=>(ticket-=weight)<0);
  } else {
    offset=Math.floor(random*(maximum-minimum+1));
  }
  const original=Math.round((minimum+offset)/pace);
  return {...next,threshold:Math.round(interval*original)};
}

export function recordTravel(previous,next,data,{deferEncounter=false}={}) {
  const maps=mapsForEdition(next.edition);
  const before=maps[previous.mapId].zone??null;
  const zone=maps[next.mapId].zone??null;
  if (before!==zone) {
    return {state:{...next,springs:{},encounter:emptyCounter(zone,previous.encounter.seed)},encounter:null};
  }
  const map=maps[next.mapId];
  const region=map.region;
  if (!region||next.encounter.deferred||previous.mapId!==next.mapId||previous.steps===next.steps||map.safe?.(next.x,next.y))
    return {state:next,encounter:null};
  const table=data.encounters[region];
  const pace=next.edition===woodlandEdition?chapter1EncounterPace:legacyEncounterPace;
  const playtest=data.balance?.xmas05;
  const rate=next.radiantUnlocked&&!playtest?pace.afterGaunt:pace.beforeGaunt;
  let counter=next.encounter.threshold===null
    ? setThreshold(next.encounter,table,rate,playtest?data.balance.encounterInterval:1) : next.encounter;
  // Keep the saved whole-step unit, including existing checkpoints and
  // thresholds. Regions can lower main-trail credit; side paths add one.
  const main=map.mainTrail?.[next.y]?.[next.x];
  const diagonal=Math.abs(next.x-previous.x)===1&&Math.abs(next.y-previous.y)===1;
  const credit=(main?map.mainTrailCredit:4)*(diagonal?Math.SQRT2:1)+(counter.tickRemainder??0);
  const ticks=(counter.trailQuarter??0)+Math.floor(credit);
  const trailQuarter=ticks%4;
  counter={...counter,steps:Math.min(counter.threshold,counter.steps+Math.floor(ticks/4)),
    ...(diagonal?{tickRemainder:credit-Math.floor(credit)}:{}),
    ...(trailQuarter||counter.trailQuarter!==undefined?{trailQuarter}:{})};
  if (counter.steps<counter.threshold) return {state:{...next,encounter:counter},encounter:null};
  if(deferEncounter||next.scriptedEvent)return {state:{...next,encounter:{...counter,deferred:region}},encounter:null};
  return rollTravelEncounter(next,counter,table,data);
}

function rollTravelEncounter(state,counter,table,data) {
  const [random,rolled]=nextRoll(counter);
  const enemies=sampleGroup(table.groups,random);
  const regular=!table.scripted&&(!table.kind||table.kind==='regular')&&table.xpEligible!==false;
  const chance=regular&&data.balance?.xmas05?weakEncounter(state.party,enemies,data).flee:0;
  const encounter={enemies,scripted:!!table.scripted,...(table.kind?{kind:table.kind}:{}),
    ...(table.xpEligible===false?{xpEligible:false}:{})};
  if(chance){
    const [roll,after]=nextRoll(rolled);
    if(roll<chance){
      return {state:{...state,encounter:emptyCounter(rolled.zone,after.seed)},encounter:null,departing:enemies};
    }
    return {state:{...state,encounter:after},encounter};
  }
  return {state:{...state,encounter:rolled},encounter};
}

export function releaseDeferredEncounter(state,data) {
  if(state.scriptedEvent||state.dialogue||!state.encounter.deferred)return {state,encounter:null};
  const {deferred,...counter}=state.encounter;
  return rollTravelEncounter(state,counter,data.encounters[deferred],data);
}

export function beginEncounter(state,encounter,data,{bossStory=false}={}) {
  const [random,counter]=nextRoll(state.encounter);
  const battle=startPartyBattle(data,state.party,encounter.enemies,{difficulty:state.difficulty,scripted:encounter.scripted,allowFlee:encounter.allowFlee,radiantUnlocked:state.radiantUnlocked,bossStory,
    encounterKind:encounter.kind,xpEligible:encounter.xpEligible,xpParticipation:encounter.xpParticipation});
  if(battle.individualXp&&encounter.kind==='miniboss'&&encounter.xpPercent){
    battle.individualXp.basePercent=encounter.xpPercent;
  }
  return {state:{...state,encounter:counter},battle,rng:createRng(Math.floor(random*0x100000000))};
}

export function finishEncounter(state,battle,guardId) {
  const maps=mapsForEdition(state.edition);
  if (battle.outcome==='active') throw new Error('Finish the battle before returning to exploration');
  const victories=battle.outcome==='victory';
  const bestiary=new Map(state.bestiary.map(entry=>[entry.id,entry]));
  for(const foe of battle.foes){
    if(foe.definition==='angel'&&battle.bossStory)continue;
    const old=bestiary.get(foe.definition)??{id:foe.definition,seen:0,defeated:0};
    const observed=[...new Set([...(old.observed??[]),...(battle.observations?.[foe.definition]??[])])];
    // A later escape or release cannot undo an earlier knockout. Scripted
    // opponents still require victory (e.g. Gaunt's forced defeat scene).
    const defeated=foe.hp===0&&(victories||(!battle.boss&&['fled','released'].includes(battle.outcome)));
    bestiary.set(foe.definition,{...old,seen:old.seen+1,defeated:old.defeated+Number(defeated),
      ...(observed.length?{observed}:{})});
  }
  const next={
    ...state,party:battle.party.map(partyFields),bestiary:[...bestiary.values()],
    ...(battle.boss&&victories&&battle.radiantUnlocked ? {radiantUnlocked:true} : {}),
    encounter:emptyCounter(maps[state.mapId].zone??null,state.encounter.seed),
    scriptedDefeats:victories&&guardId&&!state.scriptedDefeats.includes(guardId)
      ? [...state.scriptedDefeats,guardId] : state.scriptedDefeats,
  };
  if (battle.outcome!=='defeat') return next;
  const checkpoint=state.difficulty==='hard'?home:state.checkpoint;
  const destination=maps[checkpoint.mapId];
  return placeAt(destination,{
    ...next,...checkpoint,checkpoint,springs:{},facing:'down',
    encounter:emptyCounter(maps[checkpoint.mapId].zone??null,state.encounter.seed),
    followers:next.followers.map(follower=>placeAt(destination,follower,checkpoint.x,checkpoint.y)),
    party:next.party.map(hero=>({...hero,hp:hero.stats.hp,mp:hero.stats.mp})),
  },checkpoint.x,checkpoint.y);
}
export function recoverAtSpring(state,id=springId) {
  if (!Object.hasOwn(springCheckpoints,id)||id===hollowSpring&&state.mapId!==hollowId||springAppearance(state,id)!=='spring') return state;
  const fraction=state.difficulty==='easy'?1:.5;
  const checkpoint=id===caveSpring&&state.mapId===redesignedCaveId?redesignedSpringCheckpoint:springCheckpoints[id];
  return {
    ...state,checkpoint:{...checkpoint},
    springs:state.difficulty==='normal'?{...state.springs,[id]:true}:state.springs,
    party:state.party.map(hero=>({...hero,hp:heal(hero.hp,hero.stats.hp,fraction),mp:heal(hero.mp,hero.stats.mp,fraction)})),
  };
}
export function collectGuardedTreasure(state,data) {
  if (!state.scriptedDefeats.includes('guard_boar')||state.treasures.includes('boar_treasure')) return state;
  return {...state,treasures:[...state.treasures,'boar_treasure'],
    party:state.party.map(hero=>hero.id==='halo'?applyUpgrade(hero,data.characters.halo,'mp','minor',data.balance):hero)};
}
