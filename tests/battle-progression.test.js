import test from 'node:test';
import assert from 'node:assert/strict';
import {data} from '../tools/simulate-trail.mjs';
import {previewBattle,previewData} from '../src/ui/battle-preview-model.js';
import {victoryProgression} from '../src/ui/battle-progression.js';
import {startPartyBattle,resolvePartyRound} from '../src/engine/party-battle.js';
import {cumulativeXp} from '../src/engine/calculations.js';
import {createBattleSession} from '../src/ui/battle-session.js';

test('shared XP has one threshold stage per level, including a five-hero KO and cap',()=>{
  const records=previewData(data);
  const before=previewBattle(records,{preset:'stress',level:3,ko:true});
  const final=structuredClone(before);
  for(const actor of final.party){
    actor.level=5;
    actor.xp=cumulativeXp(5,records.balance)+20;
  }
  const result=victoryProgression(before,final,records);
  assert.equal(result.gained,final.party[0].xp-before.party[0].xp);
  assert.deepEqual(result.stages.map(stage=>stage.level),[3,4,5]);
  assert.deepEqual(result.stages.slice(0,2).map(stage=>stage.to),[1,1]);
  assert.equal(result.stages[2].xp,20);
  assert.deepEqual(result.levelPages.map(page=>page.heroes.length),[5,5]);
  assert.deepEqual(result.levelPages[1].heroes.slice(0,2).map(hero=>hero.learned),[['power_slash'],['healing_wave']]);
  assert.ok(result.levelPages[1].heroes.every(hero=>hero.current.hp>hero.previous.hp));
  const capped=structuredClone(before);
  for(const actor of capped.party){actor.level=8;actor.xp=cumulativeXp(8,records.balance);}
  assert.equal(victoryProgression(capped,capped,{...records,balance:{...records.balance,chapterCap:8}}).stages[0].required,0);
});

test('Radiant Blade can be initiated and revised by either hero, remembering only a committed Special',()=>{
  const battle=startPartyBattle(data,[{id:'lyra',level:5},{id:'halo',level:5}],['shadow_touched_boar'],{radiantUnlocked:true});
  const remembered=[];
  const session=createBattleSession({battle,data,rng:()=>.5,remembered:{lyra:'power_slash'},remember:(...pick)=>remembered.push(pick)});
  assert.equal(session.lastSpecial,'power_slash');
  session.openSpecial();
  session.select('radiant_blade','special');
  session.back();
  assert.deepEqual(remembered,[]);
  session.select('radiant_blade','special');
  session.target('enemy_0');
  assert.equal(session.queued('halo'),session.queued('lyra'));
  assert.deepEqual(remembered,[['lyra','radiant_blade']]);
  session.choose('halo');
  session.select('defend');
  assert.equal(session.active,'lyra');
  assert.equal(session.queued('lyra'),undefined);
  session.openSpecial();
  session.select('radiant_blade','special');
  assert.equal(session.phase,'warning');
  session.confirm();
  session.back();
  assert.equal(session.queued('halo').skill,'defend');
  session.back();
  session.choose('halo');
  session.openSpecial();
  session.select('radiant_blade','special');
  session.target('enemy_0');
  assert.equal(session.phase,'review');
  assert.equal(session.actions()[0].actor,'halo');
  assert.deepEqual(remembered.at(-1),['halo','radiant_blade']);
});

test('a combo interrupted before its slowest participant acts does not consume MP',()=>{
  const battle=startPartyBattle(data,[{id:'lyra',level:5},{id:'halo',level:5}],['green_bramble'],{radiantUnlocked:true});
  battle.foes[0].stats.spd=1000;
  const fixture={...data,enemies:{...data.enemies,green_bramble:{...data.enemies.green_bramble,ai:{tangled_vines:1}}}};
  const events=[];
  const next=resolvePartyRound(battle,[{actor:'halo',skill:'radiant_blade',target:'enemy_0'}],fixture,()=>0,events);
  assert.deepEqual(next.party.map(hero=>hero.mp),battle.party.map(hero=>hero.mp));
  assert.ok(next.log.includes('Radiant Blade is interrupted!'));
  assert.ok(events.some(event=>event.narration=== 'Radiant Blade is interrupted!'));
});
