// Run the same tool and telemetry-enabled simulate-trail on the baseline and review trees.
import {data,travel} from './simulate-trail.mjs';
import {fight} from './simulate-gaunt-route.mjs';
import {damage,deriveStats} from '../src/engine/calculations.js';
import {createRng} from '../src/engine/rng.js';

const trials=Number(process.argv[2]??120), seed=42000;
const sum=(runs,key)=>runs.reduce((total,run)=>total+run[key],0);
const round=value=>Number(value.toFixed(2));
const levels=heroes=>Object.fromEntries([2,3,4,5,6,7,8].map(level=>[level,heroes.filter(hero=>hero.level===level).length]).filter(([,n])=>n));
const rows=[];
for(const difficulty of ['normal','easy','hard']){
  for(const route of ['direct','woodland','treasure']){
    const runs=Array.from({length:trials},(_,i)=>travel(seed+i,difficulty,route==='woodland',{
      caveRoute:route==='treasure'?'treasure':'direct',woodlandDetour:'south',
    })).map((run,index)=>({...run,index}));
    const arrived=runs.filter(run=>run.finished);
    const wins=arrived.map(run=>fight(run.arrival,difficulty,(seed+run.index+0x123456)>>>0,'tactical'));
    rows.push({difficulty,route,arrived:arrived.length,regular:round(sum(runs,'battles')/trials),
      withDefeat:runs.filter(r=>r.defeats).length,entrance:levels(arrived.map(r=>r.entry[0])),
      bossArrival:levels(arrived.map(r=>r.arrival[0])),bossWins:wins.filter(b=>b.outcome==='victory').length,
      completion:levels(wins.filter(b=>b.outcome==='victory').map(b=>b.party[0])),
      caveDamage:round(sum(runs,'caveDamage')/trials),caveMpSpent:round(sum(runs,'caveMpSpent')/trials),
      caveMinimumPct:round(100*sum(runs,'caveMinimum')/sum(runs,'caveHits')),
      caveSpecialPct:round(100*sum(runs,'caveSpecials')/sum(runs,'caveActions'))});
  }
}
const hits=[];
for(const id of ['cave_beetle','iron_beetle'])for(const level of [4,5,6])for(const hero of ['lyra','halo']){
  const rng=createRng(seed);
  const defense=deriveStats(data.characters[hero],level,data.balance).def;
  const amounts=Array.from({length:1000},()=>damage(data.enemies[id].stats.atk,defense,1,data.balance,rng).amount);
  hits.push({id,level,hero,min:Math.min(...amounts),max:Math.max(...amounts),
    average:round(amounts.reduce((a,b)=>a+b,0)/amounts.length),floor:amounts.filter(n=>n===1).length/10});
}
console.log(JSON.stringify({trials,seed,rows,hits},null,2));
