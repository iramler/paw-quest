import {readFileSync,writeFileSync} from 'node:fs';
import {generateAnchors,assignSpecies,diagnostics,DEFAULTS} from '../src/vegetation.js';
import {SPECIES} from '../src/world.js';
const m=Object.fromEntries(JSON.parse(readFileSync(new URL('../assets/manifest.json',import.meta.url))).trees.map(t=>[t.id,t]));
const seeds=Array.from({length:50},(_,i)=>i+1);
const results=[];
for(let strength of [0,1,2.3,4])for(let range of [120,380,700]){
 let data=seeds.map(seed=>{let c={...DEFAULTS,seed,strength,range};return diagnostics(assignSpecies(c,generateAnchors(c),m))});
 let avg=fn=>data.reduce((a,r)=>a+fn(r),0)/data.length;
 const mean=avg(d=>d.bins[0].rate),sd=Math.sqrt(avg(d=>(d.bins[0].rate-mean)**2));
 results.push({strength,range,seeds:seeds.length,meanN:avg(d=>d.n),sameSpeciesNear:mean,sdNear:sd,randomLabelExpected:avg(d=>d.expected),excessNear:avg(d=>d.bins[0].excess),sameSpeciesMid:avg(d=>d.bins[1].rate),sameSpeciesFar:avg(d=>d.bins[2].rate),shannon:avg(d=>d.shannon),proportions:Object.fromEntries(SPECIES.map(k=>[k,avg(d=>d.counts[k]/d.n)]))});
}
writeFileSync(new URL('../docs/spatial-experiment.json',import.meta.url),JSON.stringify(results,null,2)+'\n');
console.table(results.map(({strength,range,meanN,sameSpeciesNear,randomLabelExpected,excessNear,shannon})=>({strength,range,meanN:meanN.toFixed(1),sameSpeciesNear:sameSpeciesNear.toFixed(3),randomLabelExpected:randomLabelExpected.toFixed(3),excessNear:excessNear.toFixed(3),shannon:shannon.toFixed(3)})));
