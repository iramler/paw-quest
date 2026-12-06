import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {startPartyBattle,resolvePartyRound,availableSkills} from '../src/engine/party-battle.js';
const data=Object.fromEntries(['characters','enemies','skills','balance'].map(k=>[k,JSON.parse(readFileSync(new URL('../src/data/'+k+'.json',import.meta.url))).records]));
const start=(level=1,foes=['green_slime','green_slime'])=>startPartyBattle(data,[{id:'lyra',level},{id:'halo',level}],foes);
const run=(s,c)=>resolvePartyRound(s,c,data,()=>.5);
test('AoE, healing, MP and immutable state',()=>{const s=start();s.party[0].hp=10;const n=run(s,[{actor:'lyra',skill:'sweeping_slash'},{actor:'halo',skill:'halo_heal',target:'lyra'}]);assert.equal(n.party[0].mp,16);assert.equal(n.party[1].mp,22);assert.equal(n.foes[0].hp,19);assert.equal(n.foes[1].hp,19);assert.ok(n.party[0].hp>10);assert.equal(s.party[0].hp,10);});
test('level unlock and invalid command',()=>{const s=start();assert.ok(!availableSkills(s.party[0],data).includes('power_slash'));assert.throws(()=>run(s,[{actor:'lyra',skill:'power_slash',target:'enemy_0'},{actor:'halo',skill:'attack',target:'enemy_0'}]));assert.throws(()=>run(s,[]));});
test('retarget and full XP including KO',()=>{const s=start(6);const n=run(s,[{actor:'lyra',skill:'attack',target:'enemy_0'},{actor:'halo',skill:'holy_light',target:'enemy_0'}]);assert.equal(n.outcome,'victory');assert.equal(n.party[0].xp,1500+2*data.enemies.green_slime.xp);assert.equal(n.party[1].xp,1500+2*data.enemies.green_slime.xp);const k=start(6,['green_slime']);k.party[1].hp=0;const v=run(k,[{actor:'lyra',skill:'attack',target:'enemy_0'}]);assert.equal(v.party[1].xp,1500+data.enemies.green_slime.xp);});
test('group cap and party healing',()=>{assert.throws(()=>start(1,Array(7).fill('green_slime')));const s=start(6);s.party[0].hp=1;s.party[1].hp=1;const n=run(s,[{actor:'lyra',skill:'sweeping_slash'},{actor:'halo',skill:'healing_wave'}]);assert.equal(n.party[0].hp,36);assert.equal(n.party[1].hp,31);});

test('Power Slash and Healing Wave unlock at level five',()=>{
 for(const [index,skill] of ['power_slash','healing_wave'].entries()){
  assert.ok(!availableSkills(start(4).party[index],data).includes(skill));
  assert.ok(availableSkills(start(5).party[index],data).includes(skill));
 }
});

for (const [first,second,skill] of [
 ['lyra','halo','attack'],
 ['lyra','halo','holy_light'],
 ['halo','lyra','power_slash'],
]) {
 test(`${second} retargets ${skill} when both heroes chose the same enemy`,()=>{
  const s=start(5,['green_slime','green_slime','green_slime']);
  const lead=s.party.find(hero=>hero.id===first);
  const follow=s.party.find(hero=>hero.id===second);
  lead.stats.spd=100;
  follow.stats.spd=99;
  s.foes[0].hp=1;
  s.foes[1].hp=0;
  s.foes[2].hp=100;
  const events=[];
  const result=resolvePartyRound(s,[
   {actor:first,skill:'attack',target:'enemy_0'},
   {actor:second,skill,target:'enemy_0'},
  ],data,()=>.5,events);
  assert.deepEqual(events.filter(e=>e.type==='action').slice(0,2).map(({state,logLength,...event})=>event),[
   {type:'action',actor:first,skill:'attack',targets:['enemy_0']},
   {type:'action',actor:second,skill,targets:['enemy_2']},
  ]);
  assert.equal(result.foes[0].hp,0);
  assert.ok(result.foes[2].hp<100);
  assert.equal(result.party.find(hero=>hero.id===second).mp,follow.mp-data.skills[skill].mp);
 });
}

test('a queued offensive special spends no MP when the earlier attack ends the battle',()=>{
 const s=start(5,['green_slime']);
 s.foes[0].hp=1;
 s.party[0].stats.spd=100;
 const events=[];
 const result=resolvePartyRound(s,[
  {actor:'lyra',skill:'attack',target:'enemy_0'},
  {actor:'halo',skill:'holy_light',target:'enemy_0'},
 ],data,()=>.5,events);
 assert.equal(result.outcome,'victory');
 assert.equal(result.party[1].mp,s.party[1].mp);
 assert.equal(events.some(event=>event.type==='action'&&event.actor==='halo'),false);
});
