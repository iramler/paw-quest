import test from 'node:test';
import assert from 'node:assert/strict';
import {data as base} from '../tools/simulate-trail.mjs';
import {mapsForEdition,dataForEdition,withPlaytestProgression} from '../src/data/game-editions.js';
import {woodlandEdition as edition,rockyFoothillsId as mapId} from '../src/data/woodland-phase1.js';
import {recordTravel} from '../src/engine/woodland.js';
import {weakEncounter} from '../src/engine/weak-encounters.js';
import {woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';
import {parseSave,serializeSave} from '../src/engine/willowbrook.js';

test('Rocky Foothills ordinary rolls and fights after weak groups leave',()=>{
  const data=withPlaytestProgression(dataForEdition(base,edition));
  const map=mapsForEdition(edition)[mapId];
  const groups=data.encounters[map.region].groups;
  const hasBeetle=ids=>ids.some(id=>id.endsWith('_beetle'));
  const total=groups.reduce((n,g)=>n+g.weight,0);
  for(const [level,expected] of [[3,40],[4,40],[5,40.06],[6,38.28],[9,40],[10,40]]){
    const fixture=woodlandPlaytestFixture(data,'foothills-southern',level);
    const start=parseSave(serializeSave(fixture),data,{edition});
    assert.equal(start.mapId,mapId);
    assert.ok(start.party.every(actor=>actor.level===level));
    let visible=0,visibleBeetles=0;
    for(const {enemies,weight} of groups){
      const effective=weight*(1-weakEncounter(start.party,enemies,data).flee);
      visible+=effective;
      if(hasBeetle(enemies))visibleBeetles+=effective;
    }
    assert.equal(+(100*visibleBeetles/visible).toFixed(2),expected);
    let generated=0,shown=0,beetles=0;
    const seen=new Set();
    for(let seed=0;seed<20000;seed++){
      const s={...start,encounter:{zone:map.zone,threshold:1,steps:0,seed,trailQuarter:3}};
      const r=recordTravel(s,{...s,steps:s.steps+1},data);
      const group=r.encounter?.enemies??r.departing;
      if(hasBeetle(group))generated++;
      if(!r.encounter)continue;
      shown++;
      if(hasBeetle(group)){
        beetles++;
        seen.add(group.join());
      }
    }
    assert.equal(seen.size,3);
    assert.ok(Math.abs(generated/20000-.4)<.015);
    assert.ok(Math.abs(shown/20000-visible/total)<.015);
    assert.ok(Math.abs(100*beetles/shown-expected)<1.5);
    console.log({level,generated,shown,beetles});
  }
});
