import {data as legacyData} from './simulate-trail.mjs';
import {bossCommands,fight as fightGaunt} from './simulate-gaunt-route.mjs';
import {policy} from './simulate.mjs';
import {caveSpring,redesignedCaveId} from '../src/data/gaunt-cave.js';
import {dataForEdition} from '../src/data/game-editions.js';
import {beetleGuard,deepWoodlandId,hollowSpring,mightstone,rockyFoothillsId,woodlandEdition} from '../src/data/woodland-phase1.js';
import {finishStoryBattle} from '../src/engine/chapter-finale.js';
import {awardEnhancement} from '../src/engine/woodland-phase1.js';
import {cumulativeXp} from '../src/engine/calculations.js';
import {createRng} from '../src/engine/rng.js';
import {awakenRadiantBlade,canWait,resolvePartyRound,startPartyBattle} from '../src/engine/party-battle.js';
import {advanceExplorationEvent} from '../src/engine/proximity-events.js';
import {findRoute} from '../src/engine/pathfinding.js';
import {dialogueChoices,interactVillage,mapForState,walkVillage} from '../src/engine/willowbrook.js';
import {beginEncounter,finishEncounter,recordTravel,recoverAtSpring,releaseDeferredEncounter} from '../src/engine/woodland.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';

const data=dataForEdition(legacyData,woodlandEdition);
const trials=Number(process.argv[2]??160),seed=Number(process.argv[3]??47300);
const difficulties=['easy','normal','hard'];
const stat=(state,id)=>state.party.reduce((n,hero)=>n+hero[id],0);
const direct=[
  {to:[46,14],exit:true}, {to:[47,12],exit:true}, {to:[7,12],face:'up'},
  {to:[13,23],exit:true}, {to:[26,37],exit:true}, {to:[49,19],exit:true},{to:[37,28],exit:true},
];
const scenic=[
  ...direct.slice(0,4),
  {to:[34,13],face:'up'}, {to:[39,13],exit:true}, {to:[14,13],face:'right'},{to:[0,13],exit:true},
  {to:[11,37],exit:true}, {to:[10,12],spring:hollowSpring}, {to:[11,0],exit:true},direct[4],
  {to:[24,6],face:'up'},{to:[15,32],face:'down'},direct[5],
  {to:[11,19],face:'up'},{to:[18,35]},{to:[34,29],face:'down'},direct[6],
];
const intermediate=[
  ...direct.slice(0,4),{to:[34,13],face:'up'},{to:[11,37],exit:true},
  {to:[10,12],spring:hollowSpring},{to:[11,0],exit:true},direct[4],
  {to:[24,6],face:'up'},direct[5],direct[6],
];
const cave=[{to:[6,16],spring:caveSpring},{to:[18,10],boss:true}];
const homeward=[
  {to:[12,31],exit:true},{to:[0,19],exit:true},{to:[4,0],exit:true},
  {to:[13,0],exit:true},{to:[0,12],exit:true},{to:[0,17],exit:true},
  {to:[37,7],exit:true},{to:[6,3],face:'up'},{to:[6,6],exit:true},
  {to:[20,7],exit:true},{to:[4,3],face:'down'},{to:[2,3],face:'up',bed:true},
];
const regions=['woodland_entrance','gathering_grounds',deepWoodlandId,rockyFoothillsId];

function actions(state) {
  return policy(state,'coordinated',data).map(command=>{
    if(command.skill==='attack'&&canWait(state.party.find(actor=>actor.id===command.actor))){
      return {actor:command.actor,skill:'wait'};
    }
    return command;
  });
}

function playBattle(state,configuration,guard) {
  const begun=beginEncounter(state,configuration,data);
  const spent={hp:0,mp:0};
  let current=begun.battle;
  while(current.outcome==='active'&&current.round<100){
    const events=[];
    current=resolvePartyRound(current,actions(current),data,begun.rng,events);
    for(const event of events){
      if(event.type==='impact'){
        spent.hp+=(event.damage??[]).filter(hit=>['lyra','halo'].includes(hit.actor))
          .reduce((sum,hit)=>sum+Math.max(0,hit.amount),0);
      }
      if(event.type==='action'&&['lyra','halo'].includes(event.actor))spent.mp+=data.skills[event.skill]?.mp??0;
    }
  }
  if(current.outcome==='active')throw Error('Battle reached its round cap');
  return {state:finishEncounter(begun.state,current,guard),won:current.outcome==='victory',
    rounds:current.round,spent};
}

function runRoute(route,difficulty,roll,{trialBoss=false}={}) {
  let state=placeWoodlandPlaytest(woodlandPlaytestFixture(data,'entrance',1),'village',[45,14,'right']);
  state={...state,difficulty,encounter:{...state.encounter,seed:roll}};
  const result={steps:0,fights:{},damage:0,mp:0,at:{},recovery:[],defeat:null};
  function snapshot(){
    return {level:state.party[0].level,xp:state.party[0].xp,hp:stat(state,'hp'),mp:stat(state,'mp'),
      lyraHp:state.party[0].hp,lyraMp:state.party[0].mp,haloHp:state.party[1].hp,haloMp:state.party[1].mp};
  }
  function battle(configuration,guard) {
    const id=state.mapId;
    const played=playBattle(state,configuration,guard);
    if(result.gaunt){
      result.returnFights=(result.returnFights??0)+Number(!guard);
    } else {
      if(!guard)result.fights[id]=(result.fights[id]??0)+1;
      result.damage+=played.spent.hp;
      result.mp+=played.spent.mp;
    }
    if(!played.won)result.defeat=guard??id;
    state=played.state;
    return played.won;
  }
  function settle(choices=[]){
    while(state.scriptedEvent)state=advanceExplorationEvent(state,mapForState(state));
    while(state.dialogue)state=interactVillage(state,data,undefined,
      dialogueChoices(state.dialogue)?(choices.shift()??1):undefined);
    const released=releaseDeferredEncounter(state,data);
    state=released.state;
    return !released.encounter||battle(released.encounter);
  }
  function move(direction){
    const old=state;
    const travel=recordTravel(old,walkVillage(old,direction),data);
    state=travel.state;
    result.steps+=state.steps-old.steps;
    if(travel.encounter&&!battle(travel.encounter))return false;
    if([deepWoodlandId,rockyFoothillsId,redesignedCaveId].includes(state.mapId)&&state.mapId!==old.mapId){
      result.at[state.mapId]??=snapshot();
    }
    return settle();
  }
  function followRoute(waypoints){
    for(const {to,exit,face,spring,boss,bed} of waypoints){
      const from=state.mapId;
      const arrived=()=>boss?state.startGaunt:exit?state.mapId!==from:state.x===to[0]&&state.y===to[1];
      for(let attempt=0;!arrived();attempt++){
        if(attempt>4)throw Error('Movement did not reach '+from+':'+to);
        const map=mapForState(state);
        const path=findRoute(map,state,[to],{blocked:(x,y)=>map.doors.some(door=>
          door.x===x&&door.y===y&&(!exit||x!==to[0]||y!==to[1]))});
        if(!path?.length)throw Error('No route to '+from+':'+to);
        for(const direction of path){
          const before=state.steps;
          if(!move(direction))return false;
          if(arrived()||state.steps>before+1)break; // The script changed authoritative coordinates.
        }
      }
      if(face){
        if(!move(face))return false;
        state=interactVillage(state,data);
        if(!settle(bed?[1,0]:[]))return false;
      }
      if(spring){
        const recovered=recoverAtSpring(state,spring);
        if(state!==recovered)result.recovery.push(spring);
        state=recovered;
        if(spring===caveSpring)result.at.spring=snapshot();
      }
      if(trialBoss&&state.mapId===rockyFoothillsId&&to[0]===18&&to[1]===35){
        if(!battle(data.encounters[beetleGuard],beetleGuard))return false;
        if(!move('down')||!move('down')||!move('down'))return false;
        state=interactVillage({...state,facing:'down'},data);
        settle();
        result.bonus=state.treasures.includes(mightstone)?state.party[0].bonuses.atk:0;
      }
    }
    return true;
  }
  if(!followRoute(route))return result;
  result.at.gaunt=snapshot();
  const {startGaunt,...ready}=state;
  const gaunt=fightGaunt(ready.party,difficulty,(roll^0xa36d15e7)>>>0,'conserve');
  result.gaunt=gaunt.outcome;
  if(gaunt.outcome==='victory'){
    result.completionLevel=gaunt.party[0].level;
    // The comparison uses the same Gaunt RNG as Phase 3. Spend the ordinary
    // encounter RNG draw as production does, then follow the direct way home.
    const begun=beginEncounter(ready,data.encounters.gaunt,data,{bossStory:true});
    state=finishStoryBattle(begun.state,gaunt);
    if(settle()&&followRoute(homeward)){
      if(state.finale!=='complete')throw Error('Return did not complete Chapter 1');
      result.homeLevel=state.party[0].level;
    }
  }
  return result;
}

const mean=rows=>rows.length?+(rows.reduce((n,x)=>n+x,0)/rows.length).toFixed(2):null;
const count=items=>Object.fromEntries([...new Set(items)].map(item=>[item,items.filter(x=>x===item).length]));
const rows=(run)=>Array.from({length:trials},(_,i)=>run(seed+i));
const xpForLevelFive=cumulativeXp(5,data.balance);
for(const difficulty of difficulties){
  for(const [name,route,trialBoss] of [
    ['direct',direct,false],['intermediate',intermediate,false],
    ['scenic',scenic,false],['scenic + nest',scenic,true],
  ]){
    const runs=rows(roll=>runRoute([...route,...cave],difficulty,roll,{trialBoss}));
    const outside=runs.filter(run=>run.at[redesignedCaveId]);
    const arrivals=runs.filter(run=>run.at.gaunt);
    const victories=runs.filter(run=>run.gaunt==='victory');
    const completed=runs.filter(run=>run.homeLevel!==undefined);
    const measure=id=>{
      const points=runs.flatMap(run=>run.at[id]?[run.at[id]]:[]);
      return {n:points.length,levels:count(points.map(x=>x.level)),...Object.fromEntries(
        ['hp','mp','lyraHp','lyraMp','haloHp','haloMp'].map(key=>[key,mean(points.map(p=>p[key]))]))};
    };
    console.log(JSON.stringify({name,difficulty,trials,seed,entrants:outside.length,approachingGaunt:arrivals.length,
      at:Object.fromEntries([redesignedCaveId,'spring','gaunt'].map(id=>[id,measure(id)])),
      xpShortOfFive:mean(arrivals.map(x=>Math.max(0,xpForLevelFive-x.at.gaunt.xp))),
      meanOutdoorFights:mean(outside.map(x=>regions.reduce((n,id)=>n+(x.fights[id]??0),0))),
      meanFightsByRegion:Object.fromEntries(regions.map(id=>[id,mean(outside.map(x=>x.fights[id]??0))])),
      meanHpDamage:mean(arrivals.map(x=>x.damage)),meanMpSpent:mean(arrivals.map(x=>x.mp)),
      recovery:count(arrivals.flatMap(x=>x.recovery)),mightstone:count(arrivals.flatMap(x=>x.bonus?[x.bonus]:[])),
      gauntOutcomes:count(arrivals.map(x=>x.gaunt)),completionLevels:count(victories.map(x=>x.completionLevel)),
      level4Wins:arrivals.filter(x=>x.at.gaunt.level===4&&x.gaunt==='victory').length,
      home:completed.length,homeLevels:count(completed.map(x=>x.homeLevel)),
      meanReturnFights:mean(victories.map(x=>x.returnFights??0))}));
  }
}

// Isolate permanent bonuses from the extra XP and the resource cost of the
// fights that award them. Heartstone is present in every controlled party.
for(const difficulty of difficulties)for(const level of [4,5]){
  for(const [reward,upgrades] of [['none',[]],['Mightstone',[mightstone]],['Spiritstone',['spiritstone']],['both',[mightstone,'spiritstone']]]){
    const start=upgrades.reduce((state,id)=>awardEnhancement(state,id,data),
      woodlandPlaytestFixture(data,'cave-gaunt',level));
    for(const [resources,hp,mp] of [['full',1,1],['partial',.75,.5]]){
      const party=start.party.map(hero=>({...hero,hp:Math.ceil(hero.stats.hp*hp),mp:Math.ceil(hero.stats.mp*mp)}));
      const results=rows(roll=>fightGaunt(party,difficulty,(roll^0xa36d15e7)>>>0,'conserve'));
      console.log(JSON.stringify({name:'controlled Gaunt',difficulty,level,reward,resources,trials,seed,
        outcomes:count(results.map(x=>x.outcome))}));
    }
  }
}

// Test a more aggressive Level 4 tactic without rewriting the matched policy:
// Halo spends surplus MP on single-target Holy Light in place of a basic
// attack, while the same healing decisions and captive protection remain.
for(const difficulty of difficulties){
  const {party}=woodlandPlaytestFixture(data,'cave-gaunt',4);
  for(const reserve of [6,12,18]){
    const outcomes=rows(roll=>{
      let battle=startPartyBattle(data,party,data.encounters.gaunt.enemies,{difficulty,bossStory:true});
      const rng=createRng((roll^0xa36d15e7)>>>0);
      while(battle.outcome==='active'&&battle.round<120){
        const halo=battle.party.find(actor=>actor.id==='halo');
        const actions=bossCommands(battle,'conserve').map(command=>
          command.actor==='halo'&&command.skill==='attack'&&halo.mp>=reserve+data.skills.holy_light.mp
            ? {...command,skill:'holy_light'}:command);
        battle=resolvePartyRound(battle,actions,data,rng);
      }
      return battle.outcome==='awakening'?awakenRadiantBlade(battle,data).outcome:battle.outcome;
    });
    console.log(JSON.stringify({name:'aggressive Level 4',difficulty,reserve,trials,seed,outcomes:count(outcomes)}));
  }
}
