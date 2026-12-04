import {pathToFileURL} from 'node:url';
import {mkdirSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {caveSpring,caveSpringCheckpoint,caveTreasure,caveZone} from '../src/data/gaunt-cave.js';
import {applyUpgrade,cumulativeXp,deriveStats} from '../src/engine/calculations.js';
import {parseSave,serializeSave} from '../src/engine/willowbrook.js';
import {data,departedParty} from './simulate-trail.mjs';

export function* arrivalFixtures() {
  for (const level of [4,5,6]) for (const boost of ['heartstone','woodland','cave','both']) {
    const woodland=boost==='woodland'||boost==='both',cave=boost==='cave'||boost==='both';
    for (const resources of ['full','partial']) {
      const state=departedParty(42000,'normal');
      const party=state.party.map(member=>{
        const character=data.characters[member.id];
        const stat=member.id==='lyra'&&cave?'atk':member.id==='halo'&&woodland?'mp':null;
        const upgraded=stat?applyUpgrade(member,character,stat,'minor',data.balance):member;
        const stats=deriveStats(character,level,data.balance,upgraded.bonuses);
        return {...upgraded,stats,level,xp:cumulativeXp(level,data.balance),
          hp:Math.ceil(stats.hp*(resources==='full'?1:.75)),mp:Math.ceil(stats.mp*(resources==='full'?1:.5))};
      });
      const save={...state,mapId:'gaunt_room',x:4,y:8,steps:0,party,
        followers:[{id:'halo',x:3,y:8}],
        checkpoint:caveSpringCheckpoint,springs:{[caveSpring]:true},
        treasures:[...(woodland?['boar_treasure']:[]),...(cave?[caveTreasure]:[])],
        scriptedDefeats:woodland?['guard_boar']:[],
        encounter:{zone:caveZone,seed:42000,steps:2,threshold:7},
      };
      yield {name:`gaunt-l${level}-${boost}-${resources}`,save};
    }
  }
}

if (process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const dir=process.argv[2];
  if (!dir) throw Error('Usage: node tools/cave-arrival-fixtures.mjs <output-directory>');
  mkdirSync(dir,{recursive:true});
  for (const {name,save} of arrivalFixtures()) {
    const exported=serializeSave(save);
    parseSave(exported,data);
    writeFileSync(resolve(dir,name+'.json'),exported+'\n');
  }
  console.log('Wrote 24 validated version 1 development saves.');
}
