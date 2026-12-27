import test from 'node:test';
import assert from 'node:assert/strict';
import {createRng} from '../src/engine/rng.js';
import {createBattleSession} from '../src/ui/battle-session.js';
import {previewBattle} from '../src/ui/battle-preview-model.js';
import {data} from '../tools/simulate-trail.mjs';

function setup(foes=['green_slime'],extra={}) {
  const battle=previewBattle(data,{foes,party:2,level:5,...extra});
  return createBattleSession({battle,data,rng:createRng(24),quickQueue:true});
}

test('V2 queues one eligible enemy, supports editing and resumes review before execution',()=>{
  const session=setup();
  const before=structuredClone(session.state);
  session.select('attack');
  assert.equal(session.queued(session.state.party[0].id).target,'enemy_0');
  session.select('defend');
  assert.equal(session.phase,'review');
  const {battle,selection,rngState}=session.snapshot();
  const restored=createBattleSession({battle,data,rng:createRng(rngState),quickQueue:true,resume:selection});
  restored.back();
  assert.equal(restored.active,battle.party[1].id);
  restored.back();
  assert.equal(restored.phase,'review');
  restored.choose(battle.party[0].id);
  restored.openSpecial();
  restored.select('sweeping_slash','special');
  assert.equal(restored.phase,'review');
  assert.deepEqual(restored.actions().map(a=>a.skill),['sweeping_slash','defend']);
  assert.deepEqual(restored.state,before);
  restored.confirm();
  assert.equal(restored.phase,'playback');
  assert.equal(restored.state.round,before.round+1);
});

test('Back drops a draft, not the previous command or its target',()=>{
  const session=setup(['green_slime','green_slime']);
  session.select('attack');
  assert.equal(session.phase,'target');
  session.target('enemy_1');
  session.select('defend');
  const prior=session.actions();
  session.choose(prior[0].actor);
  session.openSpecial();
  session.select('lyra_heal','special');
  assert.equal(session.phase,'target');
  session.back();
  assert.equal(session.phase,'special');
  session.back();
  assert.equal(session.phase,'command');
  session.back();
  assert.equal(session.phase,'review');
  assert.deepEqual(session.actions(),prior);
  session.choose(prior[0].actor);
  session.select('attack');
  session.target('enemy_0');
  assert.equal(session.actions()[0].target,'enemy_0');
  assert.equal(session.actions()[1],prior[1]);
});

test('V2 uses living targets, preserves combo warnings, and reviews automatic commands',()=>{
  const one=setup(['green_slime','green_slime'],{radiant:true});
  one.state.foes[0].hp=0;
  one.select('attack');
  assert.equal(one.actions()[0].target,'enemy_1');
  one.openSpecial();
  one.select('radiant_blade','special');
  assert.equal(one.phase,'warning');
  one.back();
  assert.equal(one.actions()[0].skill,'attack');
  one.select('radiant_blade','special');
  one.confirm();
  assert.equal(one.phase,'review');
  assert.equal(one.actions().length,1);
  assert.equal(one.queued(one.state.party[0].id),one.queued(one.state.party[1].id));
  const auto=setup();
  auto.autoAttack();
  assert.equal(auto.phase,'review');
  assert.equal(auto.actions().length,2);
  assert.equal(auto.state.round,0);
});

test('V2 primary command and Auto Attack agree per conscious hero, including an entirely bound party',()=>{
  for(const mask of [1,2,3]){
    const manual=setup(),auto=setup();
    for(const session of [manual,auto]){
      session.state.party.forEach((hero,index)=>{if(mask&(1<<index))hero.entangled=true;});
    }
    for(const actor of manual.state.party){
      assert.equal(manual.active,actor.id);
      const primary=actor.entangled?'wait':'attack';
      assert.equal(manual.primaryCommand,primary);
      assert.equal(manual.defenseCommand,'defend');
      assert.ok(manual.blocked(actor.entangled?'attack':'wait'));
      assert.equal(manual.blocked(primary),'');
      manual.select(primary);
      assert.equal(manual.autoAvailable,false);
      manual.autoAttack();
    }
    auto.autoAttack();
    assert.equal(auto.phase,'review');
    assert.deepEqual(auto.actions(),manual.actions());
    assert.equal(auto.actions().length,2);
    auto.confirm();
    assert.equal(auto.phase,'playback',auto.error);
    assert.equal(auto.state.round,1);
    assert.ok(auto.state.party.every(a=>!a.entangled));
    assert.equal(auto.state.log.filter(line=>line.includes('breaks free')).length,mask===3?2:1);
  }
});
