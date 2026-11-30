import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {startPartyBattle,resolvePartyRound,availableSkills} from '../src/engine/party-battle.js';
const data=Object.fromEntries(['characters','enemies','skills','balance'].map(k=>[k,JSON.parse(readFileSync(new URL('../src/data/'+k+'.json',import.meta.url))).records]));
const start=(level=1,foes=['green_slime','green_slime'])=>startPartyBattle(data,[{id:'lyra',level},{id:'halo',level}],foes);
const run=(s,c)=>resolvePartyRound(s,c,data,()=>.5);
test('AoE, healing, MP and immutable state',()=>{const s=start();s.party[0].hp=10;const n=run(s,[{actor:'lyra',skill:'sweeping_slash'},{actor:'halo',skill:'halo_heal',target:'lyra'}]);assert.equal(n.party[0].mp,16);assert.equal(n.party[1].mp,22);assert.equal(n.foes[0].hp,19);assert.equal(n.foes[1].hp,19);assert.ok(n.party[0].hp>10);assert.equal(s.party[0].hp,10);});
test('level unlock and invalid command',()=>{const s=start();assert.ok(!availableSkills(s.party[0],data).includes('power_slash'));assert.throws(()=>run(s,[{actor:'lyra',skill:'power_slash',target:'enemy_0'},{actor:'halo',skill:'attack',target:'enemy_0'}]));assert.throws(()=>run(s,[]));});
test('retarget and full XP including KO',()=>{const s=start(6);const n=run(s,[{actor:'lyra',skill:'attack',target:'enemy_0'},{actor:'halo',skill:'holy_light',target:'enemy_0'}]);assert.equal(n.outcome,'victory');assert.equal(n.party[0].xp,1518);assert.equal(n.party[1].xp,1518);const k=start(6,['green_slime']);k.party[1].hp=0;const v=run(k,[{actor:'lyra',skill:'attack',target:'enemy_0'}]);assert.equal(v.party[1].xp,1509);});
test('group cap and party healing',()=>{assert.throws(()=>start(1,Array(7).fill('green_slime')));const s=start(6);s.party[0].hp=1;s.party[1].hp=1;const n=run(s,[{actor:'lyra',skill:'sweeping_slash'},{actor:'halo',skill:'healing_wave'}]);assert.equal(n.party[0].hp,36);assert.equal(n.party[1].hp,31);});

test('Power Slash and Healing Wave unlock at level five',()=>{
 for(const [index,skill] of ['power_slash','healing_wave'].entries()){
  assert.ok(!availableSkills(start(4).party[index],data).includes(skill));
  assert.ok(availableSkills(start(5).party[index],data).includes(skill));
 }
});
