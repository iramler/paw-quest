// Pair each production boss victory with the same return in two resource states.
import {data,departedParty,route,travel} from './simulate-trail.mjs';
import {policy} from './simulate.mjs';
import {fight} from './simulate-gaunt-route.mjs';
import {maps} from '../src/data/willowbrook.js';
import {caveSpring,caveSpringCheckpoint,caveZone} from '../src/data/gaunt-cave.js';
import {beginEncounter,finishEncounter,recordTravel,recoverAtSpring} from '../src/engine/woodland.js';
import {finishStoryBattle} from '../src/engine/chapter-finale.js';
import {interactVillage,mapForState,walkVillage} from '../src/engine/willowbrook.js';
import {resolvePartyRound} from '../src/engine/party-battle.js';
import {castFieldSpecial} from '../src/engine/restoration.js';

const order=['gaunt_room','cave_recovery','cave_deep','cave_central','cave_outer','foothills','upper','middle','lower','village'];
const count=Number(process.argv[2]??200), seedBase=Number(process.argv[3]??42000);
if(!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(seedBase)||seedBase<0||seedBase+count>2**32) {
  throw Error('Expected trial count and uint32 starting seed.');
}
const ratio=(actor,stat)=>actor[stat]/actor.stats[stat];
const status=party=>party.reduce((out,actor)=>[out[0]+actor.hp,out[1]+actor.mp], [0,0]);

function returning(start,full) {
  let state=start;
  if(full)state={...start,party:start.party.map(hero=>hero.id==='angel'?{...hero,hp:hero.stats.hp,mp:hero.stats.mp}:hero)};
  const angel=()=>state.party.find(hero=>hero.id==='angel');
  const [startingHp,startingMp]=status(state.party);
  const report={battles:0,rounds:0,defeats:0,fieldHeals:0,combatHeals:0,healingMp:0,springUses:0,angelKos:0,
    angelStartHp:angel().hp,angelStartMp:angel().mp,minHp:startingHp,minMp:startingMp};
  function record() {
    const [hp,mp]=status(state.party);
    report.minHp=Math.min(report.minHp,hp);
    report.minMp=Math.min(report.minMp,mp);
  }
  function fieldCare() {
    const needy=state.party.filter(hero=>hero.hp>0&&ratio(hero,'hp')<.55).sort((a,b)=>ratio(a,'hp')-ratio(b,'hp'))[0];
    if(!needy)return;
    for(const caster of ['angel','halo','lyra']){
      const healed=castFieldSpecial(state.party,caster,caster==='lyra'?'lyra_heal':'halo_heal',needy.id,data);
      if(healed.reason)continue;
      report.fieldHeals++;
      report.healingMp+=healed.mp;
      state={...state,party:healed.party};
      break;
    }
  }
  function battle(encounter) {
    const begun=beginEncounter(state,encounter,data);
    let combat=begun.battle, angelFell=false;
    for(let i=0;i<60&&combat.outcome==='active';i++){
      const events=[];
      const commands=policy(combat,'coordinated');
      const caster=combat.party.find(hero=>hero.id==='angel'&&hero.hp>0&&hero.mp>=3);
      const lowest=combat.party.filter(hero=>hero.hp>0).sort((a,b)=>ratio(a,'hp')-ratio(b,'hp'))[0];
      if(caster&&ratio(lowest,'hp')<.55){
        commands.splice(commands.findIndex(action=>action.actor==='angel'),1,{actor:'angel',skill:'halo_heal',target:lowest.id});
      }
      combat=resolvePartyRound(combat,commands,data,begun.rng,events);
      for(const event of events){
        if(event.type==='action'&&['halo_heal','lyra_heal','healing_wave'].includes(event.skill)){
          report.combatHeals++;
          report.healingMp+=data.skills[event.skill].mp;
        }
        if(event.state.party.some(hero=>hero.id==='angel'&&!hero.hp))angelFell=true;
      }
    }
    if(combat.outcome==='active')throw Error('Battle exceeded return simulation limit.');
    report.battles++;
    report.rounds+=combat.round;
    report.angelKos+=Number(angelFell);
    if(combat.outcome==='defeat')report.defeats++;
    state=finishEncounter(begun.state,combat);
    record();
    return combat.outcome==='defeat';
  }
  let lastSpringVisits=0;
  for(let attempts=0;attempts<40&&report.defeats<6;attempts++){
    if(state.mapId==='village'||state.mapId==='home')break;
    const targetMap=order[order.indexOf(state.mapId)+1];
    if(!targetMap)throw Error('Unknown return route position '+state.mapId);
    const exit=maps[state.mapId].doors.find(door=>door.map===targetMap);
    fieldCare();
    if(state.mapId==='cave_recovery'&&state.difficulty!=='hard'&&lastSpringVisits<=report.defeats&&
        state.party.some(hero=>ratio(hero,'hp')<.65||ratio(hero,'mp')<.40)){
      lastSpringVisits=report.defeats+1;
      const steps=route(state,[7,8],mapForState(state));
      for(const direction of steps)state=recordTravel(state,walkVillage(state,direction),data).state;
      const after=recoverAtSpring(state,caveSpring);
      report.springUses+=Number(after!==state);
      state=after;
    }
    for(const direction of route(state,[exit.x,exit.y],mapForState(state))){
      const traveled=recordTravel(state,walkVillage(state,direction),data);
      state=traveled.state;
      if(traveled.encounter){
        if(battle(traveled.encounter))break;
        fieldCare();
      }
    }
  }
  Object.assign(report,{onFoot:state.mapId==='village',viaHome:state.mapId==='home',angelEndHp:angel().hp,angelEndMp:angel().mp});
  return report;
}
const average=values=>values.length?Math.round(100*values.reduce((sum,value)=>sum+value,0)/values.length)/100:null;
function summary(runs) {
  const sums={pairRuns:runs.length,onFoot:runs.filter(run=>run.onFoot).length,viaHome:runs.filter(run=>run.viaHome).length,
    runsWithDefeat:runs.filter(run=>run.defeats).length,runsWithAngelKo:runs.filter(run=>run.angelKos).length};
  for(const stat of ['battles','rounds','defeats','fieldHeals','combatHeals','healingMp','springUses',
    'angelStartHp','angelStartMp','angelEndHp','angelEndMp','minHp','minMp']){
    sums[stat]=average(runs.map(run=>run[stat]));
  }
  return sums;
}
const results=[];
for(const difficulty of ['easy','normal','hard']){
  let arrivals=0,victories=0;
  const rows={full:[],carryover:[]};
  for(let seed=seedBase;seed<seedBase+count;seed++){
    const entry=travel(seed,difficulty,false,{caveRoute:'direct'}).arrival;
    if(!entry)continue;
    arrivals++;
    const boss=fight(entry,difficulty,(seed^0xa36d15e7)>>>0,'tactical');
    if(boss.outcome!=='victory')continue;
    victories++;
    const departure=departedParty(seed,difficulty);
    let rescued=finishStoryBattle({...departure,mapId:'gaunt_room',x:11,y:8,facing:'right',gauntAttempted:true,
      encounter:{zone:caveZone,seed:(seed^0x95c29371)>>>0,steps:0,threshold:null},
      checkpoint:difficulty==='hard'?departure.checkpoint:caveSpringCheckpoint,
      springs:difficulty==='normal'?{[caveSpring]:true}:{}},boss);
    while(rescued.dialogue)rescued=interactVillage(rescued,data);
    rows.full.push(returning(rescued,true));
    rows.carryover.push(returning(rescued,false));
  }
  results.push({difficulty,arrivals,victories,full:summary(rows.full),carryover:summary(rows.carryover),
    additionalDefeat:rows.carryover.filter((row,i)=>row.defeats>rows.full[i].defeats).length});
}
console.log(JSON.stringify({count,seedBase,results},null,2));
