import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {dataForEdition} from '../src/data/game-editions.js';
import {woodlandEdition} from '../src/data/woodland-phase1.js';
import {damage} from '../src/engine/calculations.js';
import {resolvePartyRound,startPartyBattle} from '../src/engine/party-battle.js';
import {createRng} from '../src/engine/rng.js';

const raw=Object.fromEntries(['balance','characters','combos','encounters','enemies','skills'].map(id=>
  [id,JSON.parse(readFileSync(new URL('../src/data/'+id+'.json',import.meta.url))).records]));
const data=dataForEdition(raw,woodlandEdition);

test('an eligible damage component uses one variance draw and one critical draw',()=>{
  for(const [criticalImmune,roll,expected,draws] of [
    [false,.049,{amount:30,critical:true},2],
    [false,.05,{amount:15,critical:false},2],
    [true,0,{amount:15,critical:false},1],
  ]){
    let consumed=0;
    const rng=()=>[.5,roll][consumed++];
    assert.deepEqual(damage(20,10,1,data.balance,rng,criticalImmune),expected);
    assert.equal(consumed,draws);
  }
});

test('both sides’ basic attacks and damaging abilities roll the configured critical chance at each difficulty',()=>{
  const enemy={...data.enemies.buck_practice,stats:{hp:999,mp:99,atk:17,def:12,spd:8}};
  const config={...data,enemies:{...data.enemies,
    audit_basic:{...enemy,ai:{attack:100}},
    audit_ability:{...enemy,ai:{reckless_charge:100}},
  }};
  for(const [i,difficulty] of ['easy','normal','hard'].entries()){
    const rng=createRng(20261213+i);
    const start=startPartyBattle(config,[{id:'lyra',level:5},{id:'halo',level:5}],
      ['audit_basic','audit_ability'],{difficulty});
    const frequencies=new Map();
    for(let trial=0;trial<2500;trial++){
      const commands=trial%2?[
        {actor:'lyra',skill:'sweeping_slash'},{actor:'halo',skill:'holy_light',target:'enemy_0'},
      ]:[
        {actor:'lyra',skill:'attack',target:'enemy_0'},{actor:'halo',skill:'attack',target:'enemy_0'},
      ];
      const events=[];
      resolvePartyRound(start,commands,config,rng,events);
      for(const [index,event] of events.entries()){
        const hits=events[index+1]?.damage;
        if(event.type!=='action'||!hits?.length)continue;
        if(event.skill==='sweeping_slash')assert.equal(hits.length,2);
        const key=event.actor+' '+event.skill;
        const frequency=frequencies.get(key)??{hits:0,critical:0};
        for(const hit of hits){
          frequency.hits++;
          frequency.critical+=Number(hit.critical);
        }
        frequencies.set(key,frequency);
      }
    }
    assert.equal(frequencies.size,6);
    for(const [action,frequency] of frequencies){
      assert.ok(frequency.hits>=1250);
      const rate=frequency.critical/frequency.hits;
      assert.ok(Math.abs(rate-data.balance.criticalChance)<.02,difficulty+' '+action+' '+rate);
    }
  }
});
