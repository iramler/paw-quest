import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startPartyBattle} from '../src/engine/party-battle.js';
import {previewData, previewBattle, createPreviewSession, presets} from '../src/ui/battle-preview-model.js';

import {battleFormation} from '../src/ui/battle-formation.js';

const records = Object.fromEntries(['balance','characters','enemies','skills','combos'].map(key=>[
  key, JSON.parse(readFileSync(new URL('../src/data/'+key+'.json',import.meta.url))).records,
]));
const data = previewData(records);
const create = (preset='woodland', extra={}) => createPreviewSession(data,{preset,...extra});
const attack=(session,target='enemy_0')=>{session.select('attack');session.target(target);};
const complete = session => {while(session.phase==='playback')session.advance(50,3);};

const shapes={
  lyra:{width:.70,height:.68,float:0}, halo:{width:.54,height:.39,float:.27},
  green_slime:{width:.54,height:.35,float:0}, green_bramble:{width:.73,height:.54,float:0},
  shadow_touched_squirrel:{width:.69,height:.53,float:0}, cave_beetle:{width:.74,height:.46,float:0},
  shadow_touched_boar:{width:.89,height:.58,float:0}, gaunt:{width:1.42,height:.87,float:.10,boss:true},
  angel:{width:.45,height:.27,float:.16}, tibbons:{width:.60,height:.79,float:0},
  silkena:{width:.77,height:.57,float:0}, spruce:{width:.94,height:.65,float:0},
};
const geometry=(width=1180,height=570)=>({
  width,height,sideInset:10,header:48,menuWidth:Math.max(142,Math.min(width*.29,340)),
});
const formation=(state,field=geometry())=>battleFormation(state,shapes,field).spots;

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
  assert.ok(room.find(spot=>spot.id==='enemy_0').w>room.find(spot=>spot.id==='enemy_1').w);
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
  session.openSpecial();
  session.select('radiant_blade','special');
  assert.equal(session.phase,'warning');
  session.confirm();
  assert.equal(session.phase,'target');
  session.target('obsolete-target');
  session.back();
  session.back();
  assert.equal(session.actions()[0].skill,'attack');
  session.openSpecial();
  session.select('radiant_blade','special');
  session.confirm();
  session.target('enemy_0');
  assert.equal(session.phase,'review');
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
  session.openSpecial();
  session.select('lyra_heal','special');
  assert.deepEqual(session.targets().map(actor=>actor.id),['lyra']);
  session.target('lyra');
  assert.equal(session.phase,'review');
  session.confirm();
  complete(session);
  assert.equal(session.state.party[0].entangled,undefined);
});


test('zero-MP Entangled party can Wait with Flee disabled and activate Resolve only once',()=>{
  const session=create('gaunt',{status:'party',emptyMp:true});
  assert.match(session.blocked('flee'),/Scripted/);
  for(const name of ['Lyra','Halo']) {
    assert.equal(session.defenseCommand,'wait');
    assert.match(session.blocked('attack'),/Entangled/);
    assert.ok(session.specials().every(id=>session.blocked(id)),name);
    session.select('wait');
  }
  assert.equal(session.phase,'review');
  assert.deepEqual(session.actions().map(action=>action.skill),['wait','wait']);
  session.confirm();
  session.confirm();
  session.choose('lyra');
  session.target('enemy_0');
  assert.equal(session.phase,'playback');
  complete(session);
  assert.equal(session.state.round,1);
  assert.deepEqual(session.state.party.map(actor=>actor.mp),[0,0]);
  assert.equal(session.defenseCommand,'defend');
});

test('Wait can be revised and canceled independently of attacks and Specials',()=>{
  const session=create('stress',{status:'lyra',ko:true});
  session.select('wait');
  session.openSpecial();
  session.select('halo_heal','special');
  session.target('lyra');
  attack(session);
  attack(session,'enemy_1');
  assert.equal(session.phase,'review');
  const before=session.actions().slice(1);
  session.choose('lyra');
  session.openSpecial();
  session.select('lyra_heal','special');
  session.back();
  session.back();
  session.back();
  assert.equal(session.actions()[0].skill,'wait');
  session.choose('lyra');
  session.openSpecial();
  session.select('lyra_heal','special');
  session.target('lyra');
  assert.equal(session.actions()[0].skill,'lyra_heal');
  assert.deepEqual(session.actions().slice(1),before);
  session.confirm();
  complete(session);
  assert.equal(session.state.round,1);
});

test('invalid queue remains available for revision and reports the rejection',()=>{
  const session=create();
  attack(session);
  attack(session);
  session.actions()[0].target='obsolete-target';
  session.confirm();
  assert.equal(session.phase,'review');
  assert.equal(session.state.round,0);
  assert.match(session.error,/Invalid target.*Revise/);
  session.choose('lyra');
  attack(session);
  session.confirm();
  complete(session);
  assert.equal(session.state.round,1);
  assert.equal(session.error,'');
});

test('grounding and command clearance hold across viewport sizes and side counts',()=>{
  const pool=['green_slime','shadow_touched_boar','green_bramble','cave_beetle','shadow_touched_squirrel','green_slime'];
  for(const [width,height] of [[1180,570],[1920,570],[1024,630],[844,320],[568,254],[480,230]]) {
    const field=geometry(width,height);
    for(let party=1;party<=5;party++)for(let foes=1;foes<=6;foes++){
      const state=create('custom',{party,foes:pool.slice(0,foes)}).state;
      const {ground,spots}=battleFormation(state,shapes,field);
      assert.equal(spots.length,party+foes);
      for(const spot of spots){
        assert.ok(spot.x>=ground.left&&spot.x<=ground.right);
        assert.ok(spot.y>=ground.top&&spot.y<=ground.bottom);
        assert.ok(spot.side==='enemy'?spot.x+spot.w/2<(width-field.menuWidth)/2:spot.x-spot.w/2>(width+field.menuWidth)/2);
      }
      state.party.at(-1).hp=0;
      state.foes[0].hp=0;
      assert.deepEqual(formation(state,field),spots);
    }
  }
});

test('Wait expires Tangled Vines through its regular opportunity and gives no defense or resources',()=>{
  const session=create('woodland',{status:'lyra'});
  const prior=session.state.party[0];
  prior.hp=55;
  prior.modifiers={def:{fraction:.1,expires:2}};
  session.select('wait');
  session.select('defend');
  session.confirm();
  let waitFrame;
  while(session.phase==='playback'){
    if(session.frame.action?.skill==='wait'&&!session.frame.contact)waitFrame=session.frame;
    session.advance(16,1);
  }
  assert.match(waitFrame.action.narration,/struggles against/);
  const waiting=waitFrame.state.party[0];
  const after=session.state.party[0];
  assert.ok(waiting.entangled);
  assert.equal(waiting.defendMultiplier,undefined);
  assert.equal(after.mp,prior.mp);
  assert.ok(after.hp<=prior.hp);
  assert.deepEqual(after.modifiers,prior.modifiers);
  assert.equal(after.entangled,undefined);
});

test('boss presentation can fit a captive and extra visual slots without engine changes',()=>{
  const state=create('gaunt').state;
  const ordinary=create('custom',{party:1,foes:['green_slime','shadow_touched_boar']}).state.foes;
  state.foes.push(...ordinary.map((actor,index)=>({...actor,id:'extra_'+index})));
  const {ground,spots}=battleFormation(state,shapes,geometry(568,254));
  assert.equal(spots.filter(spot=>spot.side==='enemy').length,4);
  assert.ok(spots.find(spot=>spot.id==='enemy_0').w>spots.find(spot=>spot.id==='enemy_1').w);
  assert.ok(spots.every(spot=>spot.y>=ground.top&&spot.y<ground.bottom));
});
