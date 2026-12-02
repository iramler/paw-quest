import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startPartyBattle} from '../src/engine/party-battle.js';
import {previewData, previewBattle, createPreviewSession, formation, presets} from '../src/ui/battle-preview-model.js';

const records = Object.fromEntries(['balance','characters','enemies','skills','combos'].map(key=>[
  key, JSON.parse(readFileSync(new URL('../src/data/'+key+'.json',import.meta.url))).records,
]));
const data = previewData(records);
const create = (preset='woodland', extra={}) => createPreviewSession(data,{preset,...extra});
const attack=(session,target='enemy_0')=>{session.select('attack');session.target(target);};
const complete = session => {while(session.phase==='playback')session.advance(50,3);};

test('presets reuse the supported roster and keep the five-member fixture local',()=>{
  const woodland=previewBattle(data,{preset:'woodland'});
  assert.deepEqual(woodland.foes.map(actor=>actor.definition),presets.woodland.foes);
  assert.deepEqual(woodland, startPartyBattle(records,[{id:'lyra',level:3},{id:'halo',level:3}],presets.woodland.foes));
  const cave=create('gaunt');
  assert.equal(cave.state.boss,true);
  assert.equal(cave.state.party[1].name,'Halo');
  assert.equal(cave.state.foes[1].name,'Angel');
  assert.match(cave.blocked('flee'),/Scripted/);
  assert.equal(cave.history.length,0);
  const room=formation(cave.state);
  assert.equal(room.find(spot=>spot.id==='enemy_0').boss,true);
  assert.ok(room.find(spot=>spot.id==='enemy_1').x>room.find(spot=>spot.id==='enemy_0').x);

  const stress=create('stress');
  assert.deepEqual(stress.state.party.map(actor=>actor.name),['Lyra','Halo','Tibbons','Silkena','Spruce']);
  assert.deepEqual(stress.state.foes.map(actor=>actor.name),['Green Slime A','Green Slime B','Green Bramble A','Green Bramble B','Shadow-Touched Squirrel','Cave Beetle']);
  assert.equal(records.characters.spruce,undefined);
  for(let index=0;index<5;index++)attack(stress);
  stress.confirm();
  complete(stress);
  assert.equal(stress.state.round,1);
});

test('round confirmation preserves unaffected actions and a canceled revision',()=>{
  const session=create();
  attack(session,'enemy_1');
  session.openSpecial();
  session.select('halo_heal','special');
  assert.deepEqual(session.targets().map(actor=>actor.id),['lyra','halo']);
  session.back();
  assert.equal(session.phase,'special');
  session.select('halo_heal','special');
  session.target('lyra');
  assert.equal(session.phase,'review');
  assert.equal(session.state.round,0);
  session.choose('lyra');
  session.select('attack');
  session.back();
  session.back();
  assert.equal(session.phase,'review');
  assert.equal(session.actions()[0].target,'enemy_1');
  session.choose('lyra');
  session.select('defend');
  assert.equal(session.actions()[0].skill,'defend');
  assert.equal(session.actions()[1].skill,'halo_heal');
  session.confirm();
  complete(session);
  assert.equal(session.state.round,1);
});

test('a finishing blow changes displayed HP at impact and preserves other slots',()=>{
  const session=create();
  session.state.foes[0].hp=1;
  const before=formation(session.state);
  attack(session);
  attack(session,'enemy_1');
  session.confirm();
  assert.equal(session.visible.foes[0].hp,1);
  let sawFinisher=false;
  while(session.phase==='playback') {
    const hp=session.visible.foes[0].hp;
    session.advance(16,1);
    if(hp>0&&session.visible.foes[0].hp===0) {
      assert.ok(session.frame.damage.some(hit=>hit.actor==='enemy_0'));
      sawFinisher=true;
    }
  }
  assert.ok(sawFinisher);
  assert.deepEqual(formation(session.state),before);
});

test('Gaunt uses the engine captive defeat route without a persistent objective',()=>{
  const session=create('gaunt');
  session.state.foes[1].hp=1;
  attack(session,'enemy_1');
  attack(session,'enemy_0');
  session.confirm();
  complete(session);
  assert.equal(session.state.outcome,'defeat');
  assert.ok(session.history.some(line=>line.includes('enraged Wing Buffet')));
  assert.ok(!session.history.some(line=>line.includes('Protect Angel')));
});

test('Radiant Blade reuses the two-hero joint action and requires confirmation',()=>{
  const session=create('custom',{party:2,foes:['shadow_touched_boar'],radiant:true});
  attack(session);
  session.select('radiant_blade','special');
  session.target('enemy_0');
  assert.equal(session.phase,'decision');
  session.back();
  session.back();
  assert.equal(session.actions()[0].skill,'attack');
  session.select('radiant_blade','special');
  session.target('enemy_0');
  const before=session.state.party.map(actor=>actor.mp);
  session.confirm();
  complete(session);
  assert.deepEqual(session.state.party.map(actor=>actor.mp),before.map(mp=>mp-3));
});

test('custom KO and status fixtures preserve engine turn rules',()=>{
  const session=create('custom',{party:2,foes:['green_slime'],injured:true,status:true,ko:true});
  assert.equal(formation(session.state).length,3);
  assert.equal(session.state.party[1].hp,0);
  assert.equal(session.blocked('defend'),'Entangled');
  assert.ok(session.state.party[0].hp<session.state.party[0].stats.hp);
  session.select('lyra_heal','special');
  assert.deepEqual(session.targets().map(actor=>actor.id),['lyra']);
  session.target('lyra');
  assert.equal(session.phase,'review');
  session.confirm();
  complete(session);
  assert.equal(session.state.party[0].entangled,undefined);
});
