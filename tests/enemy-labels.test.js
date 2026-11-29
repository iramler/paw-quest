import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startPartyBattle,resolvePartyRound} from '../src/engine/party-battle.js';
const data=Object.fromEntries(['characters','enemies','skills','balance'].map(k=>[k,JSON.parse(readFileSync(new URL('../src/data/'+k+'.json',import.meta.url))).records]));
test('species labels are independent, stable and unique',()=>{
 const s=startPartyBattle(data,[{id:'lyra',level:8}],['green_slime','green_bramble','green_slime','green_slime','green_bramble','iron_beetle']);
 assert.deepEqual(s.foes.map(f=>f.name),['Green Slime A','Green Bramble A','Green Slime B','Green Slime C','Green Bramble B','Iron Beetle']);
 const n=resolvePartyRound(s,[{actor:'lyra',skill:'attack',target:'enemy_0'}],data,()=>.5);
 assert.equal(n.foes[0].hp,0);assert.equal(n.foes[2].name,'Green Slime B');assert.ok(n.log.some(l=>l.includes('Green Slime A')));
});
