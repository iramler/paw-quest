import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startPartyBattle,resolvePartyRound} from '../src/engine/party-battle.js';
import {deriveStats,levelUpResources} from '../src/engine/calculations.js';

const data=Object.fromEntries(['characters','enemies','skills','balance'].map(key=>[
  key,JSON.parse(readFileSync(new URL('../src/data/'+key+'.json',import.meta.url))).records,
]));

test('Normal restores half of each new maximum, rounded up, including permanent MP bonuses',()=>{
  const {balance,characters}=data;
  const bonuses={mp:2};
  const actor={level:1,hp:3,mp:0,bonuses,stats:deriveStats(characters.lyra,1,balance,bonuses)};
  const level2=deriveStats(characters.lyra,2,balance,bonuses);
  const level3=deriveStats(characters.lyra,3,balance,bonuses);
  const afterTwo=levelUpResources(actor,characters.lyra,3,balance,'normal');
  assert.equal(afterTwo.mp,Math.min(level3.mp,Math.ceil(level2.mp/2)+Math.ceil(level3.mp/2)));
  assert.equal(afterTwo.hp,level3.hp);
  const nearCap={...actor,mp:actor.stats.mp-1};
  assert.equal(levelUpResources(nearCap,characters.lyra,2,balance,'normal').mp,level2.mp);
});

for(const difficulty of ['easy','normal','hard']){
  test('victory across several levels and KO revival on '+difficulty,()=>{
    const battle=startPartyBattle(data,[
      {id:'lyra',level:1,xp:98,bonuses:{hp:5}},{id:'halo',level:1,xp:98,bonuses:{mp:2}},
    ],Array(6).fill('iron_beetle'),{difficulty});
    battle.party[0].hp=20;
    battle.party[0].mp=3;
    battle.party[1].hp=0;
    battle.party[1].mp=0;
    for(const foe of battle.foes)foe.hp=1;
    const result=resolvePartyRound(battle,[{actor:'lyra',skill:'sweeping_slash'}],data,()=>.5);
    assert.equal(result.outcome,'victory');
    for(let i=0;i<2;i++){
      const actor=result.party[i],original=battle.party[i];
      const intermediate=deriveStats(data.characters[actor.id],2,data.balance,actor.bonuses);
      assert.equal(actor.level,3);
      assert.equal(actor.xp,98+6*data.enemies.iron_beetle.xp);
      assert.equal(actor.hp,difficulty==='hard'?original.hp+actor.stats.hp-original.stats.hp:actor.stats.hp);
      assert.equal(actor.mp,{
        easy:actor.stats.mp,
        normal:Math.min(actor.stats.mp,Math.ceil(intermediate.mp/2)+Math.ceil(actor.stats.mp/2)),
        hard:actor.stats.mp-original.stats.mp,
      }[difficulty]);
    }
  });
}
