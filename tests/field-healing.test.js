import test from 'node:test';
import assert from 'node:assert/strict';
import {data,departedParty} from '../tools/simulate-trail.mjs';
import {deriveStats,cumulativeXp} from '../src/engine/calculations.js';
import {castFieldSpecial,fieldRestoration,fieldSkills} from '../src/engine/restoration.js';
import {parseSave,serializeSave} from '../src/engine/willowbrook.js';

function ready(level=5){
  const state=departedParty(42000,'normal');
  return {...state,party:state.party.map(actor=>{
    const stats=deriveStats(data.characters[actor.id],level,data.balance,actor.bonuses);
    return {...actor,level,stats,xp:cumulativeXp(level,data.balance),hp:stats.hp-30,mp:stats.mp};
  })};
}

test('field healing uses the approved per-character learned skills and restoration formula',()=>{
  const {party}=ready();
  assert.deepEqual(fieldSkills(party[0],data),['lyra_heal']);
  assert.deepEqual(fieldSkills(party[1],data),['halo_heal','healing_wave']);
  assert.deepEqual(fieldSkills(ready(2).party[0],data),[]);
  const result=castFieldSpecial(party,'halo','halo_heal','lyra',data);
  assert.equal(result.party[0].hp,party[0].stats.hp);
  assert.equal(result.party[1].hp,party[1].hp);
  assert.equal(result.party[1].mp,party[1].mp-3);
  assert.equal(result.party[0].xp,party[0].xp);
  assert.equal(party[0].hp,party[0].stats.hp-30);
  const wave=castFieldSpecial(party,'halo','healing_wave',undefined,data);
  assert.deepEqual(wave.party.map(actor=>actor.hp),party.map(actor=>Math.min(actor.stats.hp,actor.hp+Math.ceil(actor.stats.hp*.3))));
  assert.equal(wave.party[1].mp,party[1].mp-6);
});

test('unlearned, offensive, combat-only, full-HP, KO, and insufficient-MP field selections cost nothing',()=>{
  const {party}=ready(2);
  const [lyra,halo]=party;
  const rejected=[
    [party,'lyra','lyra_heal','halo'],[party,'lyra','sweeping_slash','halo'],
    [party,'lyra','radiant_blade','halo'],[party,'halo','halo_heal',undefined],
    [[{...lyra,hp:lyra.stats.hp},halo],'halo','halo_heal','lyra'],
    [[{...lyra,hp:0},halo],'halo','halo_heal','lyra'],
    [[lyra,{...halo,mp:2}],'halo','halo_heal','lyra'],
    [[lyra,{...halo,hp:0}],'halo','halo_heal','lyra'],
  ];
  for(const [members,actor,skill,target] of rejected) {
    const before=structuredClone(members);
    assert.ok(castFieldSpecial(members,actor,skill,target,data).reason);
    assert.deepEqual(members,before);
  }
});

test('explicit field revival and combined restoration support future data without unlocking fixture skills',()=>{
  const {party}=ready();
  const fixture={...data,characters:{...data.characters,halo:{...data.characters.halo,skills:['revive','miracle']}},
    skills:{...data.skills,revive:{field:true,revive:.25,mp:4,target:'ally'},miracle:{field:true,heal:.3,revive:.4,mp:5,target:'allies'}}};
  assert.equal(fieldRestoration(party,'halo','revive',fixture).reason,'No eligible recipients');
  party[0].hp=0;
  const revive=castFieldSpecial(party,'halo','revive','lyra',fixture);
  assert.equal(revive.changes[0].revived,true);
  assert.equal(revive.party[0].hp,Math.ceil(party[0].stats.hp*.25));
  const miracle=castFieldSpecial(party,'halo','miracle',undefined,fixture);
  assert.deepEqual(miracle.changes.map(change=>change.revived),[true,false]);
  assert.equal(miracle.party[0].hp,Math.ceil(party[0].stats.hp*.4));
  assert.equal(miracle.party[1].hp,Math.min(party[1].stats.hp,party[1].hp+Math.ceil(party[1].stats.hp*.3)));
});

test('regular v1 saves persist field healing and sanitize Special focus without changing the game state',()=>{
  const state=ready();
  const cast=castFieldSpecial(state.party,'halo','halo_heal','lyra',data);
  const saved=parseSave(serializeSave({...state,party:cast.party,lastSpecials:{lyra:'power_slash',halo:'miracle',unknown:'other'}}),data);
  assert.deepEqual(saved.party,cast.party);
  assert.deepEqual(saved.lastSpecials,{lyra:'power_slash'});
  for(const key of ['encounter','steps','quest','springs','checkpoint','treasures','opening'])assert.deepEqual(saved[key],state[key]);
});
