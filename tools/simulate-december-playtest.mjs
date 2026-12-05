import {data,travel} from './simulate-trail.mjs';
import {policy} from './simulate.mjs';
import {bossCommands} from './simulate-gaunt-route.mjs';
import {resolvePartyRound,startPartyBattle} from '../src/engine/party-battle.js';
import {damage,deriveStats} from '../src/engine/calculations.js';
import {createRng} from '../src/engine/rng.js';

const trials=250,seed=42000;
const profiles=[
  {id:'boar-only',enemies:['shadow_touched_boar']},
  {id:'boar-with-songbird',enemies:['shadow_touched_boar','shadow_touched_songbird']},
];
const mean=(runs,fn)=>Number((runs.reduce((sum,run)=>sum+fn(run),0)/runs.length).toFixed(2));
function combat(definition,level,guard,reduceHalo=false){
  const rules=structuredClone(data);
  if(reduceHalo)rules.skills.holy_light.multiplier*=1.18;
  const runs=Array.from({length:trials},(_,i)=>{
    const party=[{id:'lyra',level,bonuses:{hp:5}},{id:'halo',level}];
    if(guard&&level===2){Object.assign(party[0],{hp:54,mp:15});Object.assign(party[1],{hp:41,mp:28});}
    let state=startPartyBattle(rules,party,definition.enemies,{scripted:true});
    if(reduceHalo)state.party[1].stats.atk=Math.round(state.party[1].stats.atk*.87);
    const rand=createRng(seed+i);
    while(state.outcome==='active'&&state.round<60){
      const choices=guard?policy(state,'coordinated',rules):bossCommands(state,'tactical');
      state=resolvePartyRound(state,choices,rules,rand);
    }
    return state;
  });
  const wins=runs.filter(run=>run.outcome==='victory');
  return {id:definition.id,level,reduceHalo,victories:wins.length,trials,
    meanRounds:mean(runs,s=>s.round),winResources:wins.length?
      wins[0].party.map((hero,i)=>({name:hero.name,hp:mean(wins,s=>s.party[i].hp),mp:mean(wins,s=>s.party[i].mp)})):[]};
}
const enemy=data.enemies.autumn_bramble;
const halo=deriveStats(data.characters.halo,3,data.balance);
const observedCritical=[0,.9999999].map(variance=>{
  let first=true;
  return damage(enemy.stats.atk,halo.def,data.skills.thorn_whip.multiplier,data.balance,()=>{
    if(first){first=false;return variance;}return 0;
  }).amount;
});
const guard=profiles.flatMap(profile=>[2,3].map(level=>combat(profile,level,true)));
const haloCandidate=[false,true].map(variant=>combat({id:'gaunt',enemies:['gaunt','angel']},5,false,variant));
const routes=['direct','pond','south','both'].map(woodlandDetour=>{
  const runs=Array.from({length:trials},(_,i)=>travel(seed+i,'normal',woodlandDetour!=='direct',{caveRoute:'direct',woodlandDetour}));
  const levels=(items,fn)=>Object.fromEntries([1,2,3,4,5,6,7].map(level=>[level,items.filter(item=>fn(item)===level).length]).filter(([,n])=>n));
  return {woodlandDetour,trials,finished:runs.filter(s=>s.finished).length,battles:mean(runs,r=>r.battles),
    woodlandBattles:mean(runs,r=>['lower','middle','upper'].reduce((n,id)=>n+(r.regularByRegion[id]??0),0)),
    arrival:levels(runs,r=>r.level),boarApproach:levels(runs,r=>r.guardApproach?.[0].level)};
});
console.log(JSON.stringify({trials,seed,guard,haloCandidate,observedCritical,routes},null,2));
