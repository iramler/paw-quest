// Measure search only, excluding fixture setup, rendering and inter-frame delays.
import {data as legacy} from './simulate-trail.mjs';
import {dataForEdition,mapsForEdition} from '../src/data/game-editions.js';
import {woodlandEdition as edition} from '../src/data/woodland-phase1.js';
import {woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';
import {planRoute} from '../v2/route.js';

const data=dataForEdition(legacy,edition),maps=mapsForEdition(edition);
const cases=[
  ['opening',24,22],['entrance',25,16],['entrance',16,7],['guard',17,22],
  ['guard',13,30],['guard-cleared',11,33],['hollow-spring-normal',10,13],
  ['cave-spring',5,16],['deep-first',4,6],['entrance',46,13]
];
const elapsed=[],slices=[];
for(let round=0;round<60;round++){
  for(const [key,x,y] of cases){
    const state=woodlandPlaytestFixture(data,key);
    const search=planRoute(state,maps,{x,y});
    const start=performance.now();
    let part;
    do {
      const before=performance.now();
      part=search.next();
      if(round>=10)slices.push(performance.now()-before);
    }while(!part.done);
    if(!part.value)throw Error('Missing route for '+key);
    if(round>=10)elapsed.push(performance.now()-start);
  }
}
function summary(values){
  values.sort((a,b)=>a-b);
  const quantile=p=>values[Math.ceil(p*values.length)-1].toFixed(3);
  return {count:values.length,medianMs:quantile(.5),p95Ms:quantile(.95),maxMs:quantile(1)};
}
console.log({node:process.version,search:summary(elapsed),slice:summary(slices)});
