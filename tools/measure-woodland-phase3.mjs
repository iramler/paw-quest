import {data as legacyData} from './simulate-trail.mjs';
import {fight as fightGaunt} from './simulate-gaunt-route.mjs';
import {policy} from './simulate.mjs';
import {caveSpring} from '../src/data/gaunt-cave.js';
import {dataForEdition} from '../src/data/game-editions.js';
import {beetleGuard,deepWoodlandId,hollowSpring,mightstone,rockyFoothillsId,woodlandEdition} from '../src/data/woodland-phase1.js';
import {canWait,resolvePartyRound} from '../src/engine/party-battle.js';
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
const cave=[
  {to:[28,6],exit:true},{to:[30,9],exit:true},{to:[33,16],exit:true},
  {to:[7,8],spring:caveSpring},{to:[15,6],exit:true},
];
const regions=['woodland_entrance','gathering_grounds',deepWoodlandId,rockyFoothillsId,'cave_outer','cave_central','cave_deep'];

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

function runRoute(route,difficulty,roll,{nest=false,trialBoss=false}={}) {
  let state=placeWoodlandPlaytest(woodlandPlaytestFixture(data,'entrance',1),'village',[45,14,'right']);
  state={...state,difficulty,encounter:{...state.encounter,seed:roll}};
  const result={steps:0,fights:{},damage:0,mp:0,at:{},recovery:[],defeat:null};
  function snapshot(){
    return {level:state.party[0].level,hp:stat(state,'hp'),mp:stat(state,'mp')};
  }
  function battle(configuration,guard) {
    const id=state.mapId;
    const played=playBattle(state,configuration,guard);
    if(!guard)result.fights[id]=(result.fights[id]??0)+1;
    result.damage+=played.spent.hp;
    result.mp+=played.spent.mp;
    if(!played.won)result.defeat=guard??id;
    state=played.state;
    return played.won;
  }
  function settle(){
    while(state.scriptedEvent)state=advanceExplorationEvent(state,mapForState(state));
    while(state.dialogue)state=interactVillage(state,data,undefined,dialogueChoices(state.dialogue)?1:undefined);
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
    if([deepWoodlandId,rockyFoothillsId,'cave_outer','gaunt_room'].includes(state.mapId)&&state.mapId!==old.mapId){
      result.at[state.mapId]??=snapshot();
    }
    return settle();
  }
  if(nest){
    const guarded=woodlandPlaytestFixture(data,'beetle-nest',nest.level);
    state={...guarded,difficulty,encounter:{...guarded.encounter,seed:roll},
      party:guarded.party.map(hero=>({...hero,hp:Math.ceil(hero.hp*nest.hp),mp:Math.ceil(hero.mp*nest.mp)}))};
    battle(data.encounters[beetleGuard],beetleGuard);
    return result;
  }
  for(const {to,exit,face,spring} of route){
    const from=state.mapId;
    const arrived=()=>exit?state.mapId!==from:state.x===to[0]&&state.y===to[1];
    for(let attempt=0;!arrived();attempt++){
      if(attempt>4)throw Error('Movement did not reach '+from+':'+to);
      const map=mapForState(state);
      const path=findRoute(map,state,[to],{blocked:(x,y)=>map.doors.some(door=>
        door.x===x&&door.y===y&&(!exit||x!==to[0]||y!==to[1]))});
      if(!path?.length)throw Error('No route to '+from+':'+to);
      for(const direction of path){
        const before=state.steps;
        if(!move(direction))return result;
        if(arrived()||state.steps>before+1)break; // The script changed authoritative coordinates.
      }
    }
    if(face){
      if(!move(face))return result;
      state=interactVillage(state,data);
      if(!settle())return result;
    }
    if(spring){
      const recovered=recoverAtSpring(state,spring);
      if(state!==recovered)result.recovery.push(spring);
      state=recovered;
    }
    if(trialBoss&&state.mapId===rockyFoothillsId&&to[0]===18&&to[1]===35){
      if(!battle(data.encounters[beetleGuard],beetleGuard))return result;
      if(!move('down')||!move('down')||!move('down'))return result;
      state=interactVillage({...state,facing:'down'},data);
      settle();
      result.bonus=state.treasures.includes(mightstone)?state.party[0].bonuses.atk:0;
    }
  }
  if(state.mapId==='gaunt_room'){
    const battle=fightGaunt(state.party,difficulty,(roll^0xa36d15e7)>>>0,'conserve');
    result.gaunt=battle.outcome;
    if(battle.outcome==='victory')result.completionLevel=battle.party[0].level;
  }
  return result;
}

const mean=rows=>rows.length?+(rows.reduce((n,x)=>n+x,0)/rows.length).toFixed(2):null;
const count=items=>Object.fromEntries([...new Set(items)].map(item=>[item,items.filter(x=>x===item).length]));
const rows=(run)=>Array.from({length:trials},(_,i)=>run(seed+i));
for(const difficulty of difficulties){
  for(const [name,route,trialBoss] of [['direct',direct,false],['scenic',scenic,false],['scenic + nest',scenic,true]]){
    const runs=rows(roll=>runRoute([...route,...cave],difficulty,roll,{trialBoss}));
    const outside=runs.filter(run=>run.at.cave_outer);
    const complete=runs.filter(run=>run.at.gaunt_room);
    const measure=id=>{
      const points=runs.flatMap(run=>run.at[id]?[run.at[id]]:[]);
      return {n:points.length,levels:count(points.map(x=>x.level)),hp:mean(points.map(x=>x.hp)),mp:mean(points.map(x=>x.mp))};
    };
    console.log(JSON.stringify({name,difficulty,trials,seed,entrants:outside.length,approachingGaunt:complete.length,
      earlyDefeats:count(runs.flatMap(x=>x.defeat?[x.defeat]:[])),
      at:Object.fromEntries([deepWoodlandId,rockyFoothillsId,'cave_outer','gaunt_room'].map(id=>[id,measure(id)])),
      meanOutdoorFights:mean(outside.map(x=>regions.slice(0,4).reduce((n,id)=>n+(x.fights[id]??0),0))),
      meanFightsByRegion:Object.fromEntries(regions.map(id=>[id,mean((id.startsWith('cave_')?complete:outside).map(x=>x.fights[id]??0))])),
      meanHpDamage:mean(complete.map(x=>x.damage)),meanMpSpent:mean(complete.map(x=>x.mp)),
      recovery:count(complete.flatMap(x=>x.recovery)),mightstone:count(complete.flatMap(x=>x.bonus?[x.bonus]:[])),
      gauntOutcomes:count(complete.map(x=>x.gaunt)),completionLevels:count(complete.flatMap(x=>x.completionLevel?[x.completionLevel]:[]))}));
  }
  for(const level of [3,4,5,6,7])for(const [hp,mp] of [[1,1],[.65,.6]]){
    const runs=rows(roll=>runRoute(null,difficulty,roll,{nest:{level,hp,mp}}));
    console.log(JSON.stringify({name:'nest',difficulty,trials,seed,level,startHp:hp,startMp:mp,
      defeated:runs.filter(run=>run.defeat).length,
      meanHpDamage:mean(runs.map(x=>x.damage)),meanMpSpent:mean(runs.map(x=>x.mp))}));
  }
}

const comparisonEnemies=['green_bramble','shadow_touched_boar'];
for(const [name,atk,mp] of [['none',0,0],['Mightstone',2,0],['Spiritstone',0,2],['both',2,2]]){
  const party=woodlandPlaytestFixture(data,'beetle-nest',5);
  const results=rows(roll=>{
    const start={...party,encounter:{...party.encounter,seed:roll},party:party.party.map(hero=>{
      const bonuses=hero.id==='lyra'?{atk}:{mp};
      return {...hero,bonuses:{...hero.bonuses,...bonuses},stats:{...hero.stats,
        atk:hero.stats.atk+(bonuses.atk??0),mp:hero.stats.mp+(bonuses.mp??0)},
      hp:Math.ceil(hero.hp*.65),mp:Math.ceil(hero.mp*.6)+(bonuses.mp??0)};
    })};
    return playBattle(start,{enemies:comparisonEnemies,scripted:false});
  });
  console.log(JSON.stringify({name:'reward comparison',reward:name,trials,seed,level:5,
    defeats:results.filter(battle=>!battle.won).length,meanRounds:mean(results.map(x=>x.rounds)),
    meanHpDamage:mean(results.map(x=>x.spent.hp)),meanMpSpent:mean(results.map(x=>x.spent.mp))}));
}
