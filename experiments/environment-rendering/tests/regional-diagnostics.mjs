import {readFileSync,writeFileSync} from 'node:fs';
import {generateAnchors,assignSpecies,diagnostics,DEFAULTS} from '../src/vegetation.js';
import {SPECIES,REGIONS} from '../src/world.js';
const m=Object.fromEntries(JSON.parse(readFileSync(new URL('../assets/manifest.json',import.meta.url))).trees.map(t=>[t.id,t]));
// Keep anchor/seed distribution fixed; compare assignment to permuting labels within regions.
const results=[];
for(const strength of [0,1,2.3,4]){
 const total=Object.fromEntries(REGIONS.map(r=>[r,{n:0,counts:Object.fromEntries(SPECIES.map(k=>[k,0]))}]));
 const bins=[144,288,576].map(upper=>({upper,pairs:0,same:0,regionalNull:0,semivariogram:Object.fromEntries(SPECIES.map(k=>[k,0]))}));
 const run=[];
 for(let seed=1;seed<=50;seed++){
  const c={...DEFAULTS,seed,strength,range:380},anchors=generateAnchors(c),p=assignSpecies(c,anchors,m).filter(t=>!t.manual),d=diagnostics(p);
  for(let [r,a] of Object.entries(d.regions)){total[r].n+=a.n;for(let k of SPECIES)total[r].counts[k]+=a.counts[k]}
  const per=bins.map(b=>({pairs:0,same:0,regionalNull:0}));
  for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){
   let x=p[i],y=p[j],dist=Math.hypot(x.x-y.x,x.y-y.y),index=bins.findIndex(b=>dist<b.upper);if(index<0)continue;
   let a=d.regions[x.region],b=d.regions[y.region],within=x.region===y.region;
   let nullProb=SPECIES.reduce((s,k)=>s+(within?a.counts[k]*(a.counts[k]-1)/(a.n*(a.n-1)):a.counts[k]*b.counts[k]/(a.n*b.n)),0);
   let v=bins[index],q=per[index];v.pairs++;q.pairs++;v.same+=Number(x.species===y.species);q.same+=Number(x.species===y.species);v.regionalNull+=nullProb;q.regionalNull+=nullProb;
   for(let k of SPECIES)v.semivariogram[k]+=.5*Number((x.species===k)!==(y.species===k));
  }
  run.push(per[0].pairs?(per[0].same-per[0].regionalNull)/per[0].pairs:0);
 }
 const avg=run.reduce((s,v)=>s+v,0)/run.length;
 results.push({strength,range:380,seeds:50,regionalProportions:Object.fromEntries(REGIONS.map(r=>[r,{n:total[r].n,proportions:Object.fromEntries(SPECIES.map(k=>[k,total[r].n?total[r].counts[k]/total[r].n:null]))}])),bands:bins.map(b=>({...b,sameRate:b.same/b.pairs,regionalNullRate:b.regionalNull/b.pairs,excess:(b.same-b.regionalNull)/b.pairs,semivariogram:Object.fromEntries(SPECIES.map(k=>[k,b.semivariogram[k]/b.pairs]))})),meanSeedNearExcessOverRegionalNull:avg,sdSeedNearExcess:Math.sqrt(run.reduce((s,v)=>s+(v-avg)**2,0)/run.length)});
}
writeFileSync(new URL('../docs/regional-experiment.json',import.meta.url),JSON.stringify(results,null,2)+'\n');
console.table(results.map(r=>({strength:r.strength,meanSeedNearExcess:r.meanSeedNearExcessOverRegionalNull.toFixed(3),pooledNearRate:r.bands[0].sameRate.toFixed(3),pooledRegionalNull:r.bands[0].regionalNullRate.toFixed(3),pooledExcess:r.bands[0].excess.toFixed(3)})));
