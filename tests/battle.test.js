import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startBattle,attackRound} from '../src/engine/battle.js';
import {createRng} from '../src/engine/rng.js';
const load=n=>JSON.parse(readFileSync(new URL('../src/data/'+n+'.json',import.meta.url))).records;
const hero=load('characters').lyra,enemy=load('enemies').green_slime,balance=load('balance');
const round=(s,rng=()=>.5,e=enemy)=>attackRound(s,{hero,enemy:e,balance,rng});
test('initiative, immutable input, victory, XP once',()=>{
 const initial=startBattle(hero,enemy,balance);
 const a=round(initial);assert.equal(initial.hero.hp,45);assert.equal(a.enemy.hp,15);assert.equal(a.hero.hp,41);
 const b=round(a);assert.equal(b.outcome,'victory');assert.equal(b.hero.hp,41);assert.equal(b.hero.xp,enemy.xp);assert.equal(round(b),b);
});
test('faster enemy defeats hero before retaliation',()=>{
 const e={...enemy,stats:{...enemy.stats,spd:99,atk:999}};
 const s=round(startBattle(hero,e,balance),()=>.5,e);
 assert.equal(s.outcome,'defeat');assert.equal(s.hero.hp,0);assert.equal(s.enemy.hp,30);assert.equal(s.hero.xp,0);
});
test('level up restores resources',()=>{
 const a=round(startBattle(hero,enemy,balance,{xp:91}));
 const b=round(a);assert.equal(b.hero.level,2);assert.equal(b.hero.hp,59);assert.equal(b.hero.mp,21);
});
test('seed replay and tie initiative',()=>{
 const play=()=>{let s=startBattle(hero,enemy,balance);const rng=createRng(42);while(s.outcome==='active')s=round(s,rng);return s;};
 assert.deepEqual(play(),play());
 const e={...enemy,stats:{...enemy.stats,spd:13}};
 assert.match(round(startBattle(hero,e,balance),()=>.75,e).log[1],/^Green Slime attacks/);
});
