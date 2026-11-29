import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deriveStats,cumulativeXp,awardXp,damage,heal,upgradeAmount} from '../src/engine/calculations.js';
const load=name=>JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url))).records;
const b=load('balance'), c=load('characters'), e=load('enemies'), s=load('skills');
test('approved hero stats and initiative',()=>{
 assert.deepEqual(deriveStats(c.lyra,1,b),{hp:45,mp:19,atk:21,def:19,spd:13});
 assert.deepEqual(deriveStats(c.lyra,6,b,{hp:5}),{hp:120,mp:28,atk:61,def:54,spd:33});
 assert.equal(deriveStats(c.halo,6,b).spd,37);
});
test('XP curve and cap',()=>{
 assert.equal(cumulativeXp(6,b),1500);
 assert.deepEqual(awardXp({level:1,xp:0},300,b),{level:3,xp:300,leveledUp:true});
 assert.equal(awardXp({level:1,xp:0},999999,b).xp,43500);
 assert.equal(awardXp({level:31,xp:46500},100,b).level,31);
});
test('damage, critical immunity, minimum and healing',()=>{
 assert.deepEqual(damage(21,13,1,b,()=>.5),{amount:15,critical:false});
 assert.deepEqual(damage(21,13,1,b,()=>0),{amount:26,critical:true});
 assert.equal(damage(1,100,1,b,()=>0).amount,1);
 assert.equal(damage(21,13,1,b,()=>0,true).critical,false);
 assert.equal(heal(1,29,.4),13);assert.equal(heal(28,29,.4),29);
});
test('upgrades and data references',()=>{
 assert.equal(upgradeAmount(c.lyra,'hp','minor',b),5);
 assert.equal(upgradeAmount(c.halo,'spd','major',b),8);
 assert.throws(()=>upgradeAmount(c.halo,'atk','minor',b));
 assert.equal(Object.keys(e).length,11);
 for(const hero of Object.values(c)) for(const id of hero.skills) assert.ok(s[id]);
 for(const enemy of Object.values(e)) if(enemy.ai){
  assert.equal(Object.values(enemy.ai).reduce((a,v)=>a+v,0),100);
  for(const id of Object.keys(enemy.ai)) assert.ok(s[id]);
 }
 assert.equal(e.gaunt.xp,600);assert.equal(e.angel.criticalImmune,true);
});
