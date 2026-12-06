// Count seeded return-route encounters without conflating pace with combat or defeat.
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';

const tree=resolve(process.argv[2]??'.');
const trials=Number(process.argv[3]??120);
const load=path=>import(pathToFileURL(resolve(tree,path)));
const [{data,departedParty,route},{maps},{mapForState,walkVillage},{recordTravel,beginEncounter,finishEncounter}]=
  await Promise.all(['tools/simulate-trail.mjs','src/data/willowbrook.js','src/engine/willowbrook.js',
    'src/engine/woodland.js'].map(load));

const rows=[];
for(const [phase,unlocked] of [['pre-Gaunt pace reference',false],['return after purification',true],['post-chapter',true]]){
  const totals={cave:0,woodland:0};
  for(let seed=42000;seed<42000+trials;seed++){
    let state={...departedParty(seed,'normal'),mapId:'gaunt_room',x:1,y:8,
      radiantUnlocked:unlocked,finale:phase==='post-chapter'?'complete':unlocked?'escort':undefined,
      encounter:{zone:'gaunts_cave',steps:0,threshold:null,seed}};
    for(const nextMap of ['cave_recovery','cave_deep','cave_central','cave_outer','foothills','upper','middle','lower','village']){
      const door=maps[state.mapId].doors.find(candidate=>candidate.map===nextMap);
      for(const direction of route(state,[door.x,door.y],mapForState(state))){
        const next=recordTravel(state,walkVillage(state,direction),data);
        state=next.state;
        if(next.encounter){
          const region=state.encounter.zone==='gaunts_cave'?'cave':'woodland';
          totals[region]++;
          const begun=beginEncounter(state,next.encounter,data);
          state=finishEncounter(begun.state,{...begun.battle,outcome:'fled'});
        }
      }
    }
  }
  rows.push({phase,cave:totals.cave/trials,woodland:totals.woodland/trials});
}
console.log(JSON.stringify({trials,startingSeed:42000,rows},null,2));
