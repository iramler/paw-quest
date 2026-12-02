import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {animationClock,animationFor,animationScene,createChoreographedPlayback,lyraPose} from '../src/ui/battle-animation.js';
import {animationFixture,createAnimationDemo,previewMoves} from '../src/ui/battle-animation-preview.js';
import {previewData} from '../src/ui/battle-preview-model.js';
import {startPartyBattle,resolvePartyRound} from '../src/engine/party-battle.js';
import {createRng} from '../src/engine/rng.js';

const raw=Object.fromEntries(['balance','characters','enemies','skills','combos'].map(name=>[
  name,JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url))).records,
]));
const data=previewData(raw);
const options={count:5,group:'full',condition:'ko',haloInner:false,finish:false};
const fixture=(who,skill,extra={})=>animationFixture(data,{...options,who,skill,...extra});
const slot=(id,x,y,side='party',offset=0)=>({id,x,y,w:68,size:105,h:64,side,offset});
const foe=slot('enemy_0',160,275,'enemy');

test('all approved moves select a distinct intended choreography and finish',()=>{
  const families=new Set();
  for(const [who,moves] of Object.entries(previewMoves))for(const move of moves){
    const {before,events}=fixture(who,move.id);
    const plan=animationFor(events[0]);
    assert.notEqual(plan.kind,'ordinary',move.id);
    assert.ok(plan.impact<plan.duration);
    const timeline=createChoreographedPlayback(before,events);
    assert.deepEqual(timeline.frame(timeline.duration).state,events[1].state);
    families.add(plan.kind);
  }
  for(const kind of ['sword','sweep','power','spin','storm','lunge','projectile','burst','restore','wave','revive','miracle','radiant'])
    assert.ok(families.has(kind),kind);
});

test('the two sword swings are presentation beats around a single mechanical hit',()=>{
  const {before,events}=fixture('lyra','attack',{finish:true});
  const timeline=createChoreographedPlayback(before,events);
  const [first,second]=animationFor(events[0]).strikes;
  assert.equal(timeline.frame(first).damage.length,0);
  assert.ok(timeline.frame(second-1).state.foes[0].hp>0);
  assert.equal(timeline.frame(second).damage.length,1);
  assert.equal(timeline.frame(second).state.foes[0].hp,0);
});

test('speed changes and modal pauses preserve the current animation position',()=>{
  const {before,events}=fixture('lyra','power_slash');
  const timeline=createChoreographedPlayback(before,events);
  const clock=animationClock(timeline);
  clock.advance(410,1);
  clock.advance(1000,3,true);
  assert.equal(clock.elapsed,410);
  assert.equal(clock.advance(180,3).contact,true);
  assert.equal(clock.elapsed,950);
  clock.advance(3000,1.5);
  assert.equal(clock.done,true);
  assert.equal(clock.elapsed,timeline.duration);
});

test('group impacts and HP bars move together, and healing excludes KO',()=>{
  const strike=fixture('halo','radiant_burst');
  const t=createChoreographedPlayback(strike.before,strike.events);
  assert.equal(t.frame(1699).damage.length,0);
  assert.equal(t.frame(1700).damage.length,6);
  assert.equal(t.frame(1700).feedback.filter(hit=>hit.type==='damage').length,6);
  const wave=fixture('halo','greater_healing_wave');
  const restore=createChoreographedPlayback(wave.before,wave.events);
  assert.equal(restore.frame(1649).state.party[0].hp,wave.before.party[0].hp);
  assert.equal(restore.frame(1650).feedback.filter(hit=>hit.type==='heal').length,4);
  assert.equal(restore.frame(1650).state.party.at(-1).hp,0);
});

test('revival and Miracle hold KO to the revival beat and leave recipient MP unchanged',()=>{
  for(const name of ['revive','greater_revive','miracle']){
    const {before,events}=fixture('halo',name);
    const timeline=createChoreographedPlayback(before,events);
    assert.equal(timeline.frame(2249).state.party.at(-1).hp,0);
    const impact=timeline.frame(2250);
    assert.ok(impact.state.party.at(-1).hp>0);
    assert.ok(impact.feedback.some(hit=>hit.type==='revive'));
    assert.equal(impact.state.party.at(-1).mp,before.party.at(-1).mp);
  }
});

test('real Radiant Blade separates the presentation beats without changing the results',()=>{
  const before=startPartyBattle(raw,[{id:'lyra',level:5,hp:23},{id:'halo',level:5,hp:21}],['green_bramble'],{radiantUnlocked:true});
  const events=[];
  const resolved=resolvePartyRound(before,[{actor:'lyra',skill:'radiant_blade',target:'enemy_0'}],raw,createRng(11),events);
  const timeline=createChoreographedPlayback(before,events);
  const combo=timeline.cues.find(c=>c.action.skill==='radiant_blade').time;
  const atStrike=timeline.frame(combo+1680), atHeal=timeline.frame(combo+3050);
  assert.ok(atStrike.damage.length);
  assert.equal(atStrike.state.party[0].hp,23);
  assert.ok(atHeal.state.party[0].hp>23);
  assert.deepEqual(atHeal.state.party.map(p=>p.hp),resolved.party.map(p=>p.hp));
  assert.deepEqual(atHeal.state.party.map(p=>p.mp),before.party.map(p=>p.mp-3));
  const lyra=slot('lyra',700,330);
  for(const halo of [slot('halo',810,345,'party',30),slot('halo',580,235,'party',25)]){
    const formation=[foe,lyra,halo];
    const scene=animationScene(timeline.frame(combo+500),formation);
    assert.equal(scene.transfer.from.x,halo.x);
    assert.equal(scene.moves.get('halo').x,halo.x);
    assert.equal(scene.moves.get('lyra').key,'raise');
    assert.ok(scene.transfer.to.x>lyra.x);
    assert.equal(animationScene(timeline.frame(combo+1680),formation).moves.get('lyra').key,'powerStrike');
    assert.equal(animationScene(atHeal,formation).moves.get('lyra').x,lyra.x);
    assert.deepEqual(formation,[foe,lyra,halo]);
  }
});

test('Power Slash uses fixed ground anchors and missing optional art keeps the timeline',()=>{
  const {before,events}=fixture('lyra','power_slash');
  const timeline=createChoreographedPlayback(before,events);
  const lyra=slot('lyra',740,320);
  const spots=[foe,lyra];
  const atRush=animationScene(timeline.frame(300),spots);
  assert.ok(atRush.moves.get('lyra').x<lyra.x);
  assert.equal(atRush.moves.get('lyra').key,'powerReady');
  assert.equal(lyraPose('powerReady',{}).key,'heavy');
  assert.equal(lyraPose('powerStrike',{}).key,'slash');
  const supplied={};
  assert.equal(lyraPose('powerReady',{powerReady:supplied}).image,supplied);
  assert.equal(animationScene(timeline.frame(1890),spots).moves.get('lyra').x,lyra.x);
});

test('demo replay, pause, loop and KO scaffolding stay local to the fixture',()=>{
  const active=startPartyBattle(raw,[{id:'lyra'}],['green_slime']);
  const snapshot=structuredClone(active);
  const demo=createAnimationDemo(data,{...options,who:'halo',skill:'miracle'});
  demo.advance(500,1);
  demo.paused=true;
  demo.advance(700,3);
  assert.equal(demo.elapsed,500);
  demo.replay();
  assert.equal(demo.elapsed,0);
  demo.advance(6000,1);
  assert.equal(demo.done,true);
  demo.loop=true;
  demo.advance(500,1);
  assert.equal(demo.done,false);
  assert.deepEqual(active,snapshot);
  assert.equal(raw.skills.miracle,undefined);
});
