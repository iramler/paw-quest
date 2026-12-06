import {travel} from './simulate-trail.mjs';

const count=Number(process.argv[2]??300),seed=Number(process.argv[3]??42000);
const policyName=process.argv[4]??'coordinated';
if (!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(seed)||seed<0||seed+count>2**32||
    !['basic','coordinated','specials'].includes(policyName)) throw Error('Expected count, uint32 seed and optional combat policy');

function distribution(values) {
  if (!values.length) return null;
  const sorted=values.toSorted((a,b)=>a-b);
  const pick=q=>sorted[Math.floor(q*(sorted.length-1))];
  return {min:pick(0),p10:pick(.10),median:pick(.50),p90:pick(.90),max:pick(1),
    mean:Math.round(100*sorted.reduce((sum,n)=>sum+n,0)/sorted.length)/100};
}
const levels=samples=>Object.fromEntries([...new Set(samples)].toSorted((a,b)=>a-b)
  .map(level=>[level,samples.filter(sample=>sample===level).length]));
const caveBattles=t=>['cave_outer','cave_central','cave_deep','cave_treasure_room'].reduce((n,id)=>n+(t.regularByRegion[id]??0),0);
const profiles=[
  ['normal','direct',false],['normal','treasure',false],['normal','explore',false],
  ['normal','treasure',true],['normal','challenge',false],['easy','direct',false],['hard','direct',false],
];
const results=profiles.map(([difficulty,caveRoute,woodlandTreasure])=>{
  const runs=Array.from({length:count},(_,i)=>travel(seed+i,difficulty,woodlandTreasure,{caveRoute,policyName}));
  const completed=runs.filter(r=>r.finished),entered=runs.filter(r=>r.entry);
  const point=(trials,key)=>({
    levels:levels(trials.map(t=>t[key][0].level)),
    xp:distribution(trials.map(t=>t[key][0].xp)),
    party:Object.fromEntries(['lyra','halo'].map((id,index)=>[id,Object.fromEntries(['hp','mp','maxHp','maxMp']
      .map(stat=>[stat,distribution(trials.map(t=>t[key][index][stat]))]))])),
  });
  return {difficulty,caveRoute,woodlandTreasure,trials:count,completed:completed.length,
    runsWithDefeat:runs.filter(r=>r.defeats>0).length,
    runsWithCaveDefeat:runs.filter(r=>Object.keys(r.defeatRegions).some(id=>id.startsWith('cave_'))).length,
    regularEncounters:distribution(completed.map(t=>t.battles)),
    caveEncounters:distribution(completed.map(caveBattles)),
    entry:point(entered,'entry'),beforeSpring:point(completed,'beforeSpring'),arrival:point(completed,'arrival'),
    exampleSeeds:Object.fromEntries([4,5,6].map(level=>[level,completed.filter(t=>t.level===level)
      .slice(0,3).map(t=>seed+runs.indexOf(t))])),
  };
});
console.log(JSON.stringify({seed,count,policyName,results},null,2));
