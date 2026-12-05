import test from 'node:test';
import assert from 'node:assert/strict';
import {maps} from '../src/data/willowbrook.js';
import {encounterIntros} from '../src/data/encounter-intros.js';
import {walkable} from '../src/engine/exploration.js';
import {beginEncounter,recordTravel} from '../src/engine/woodland.js';
import {encounterPose,planEncounterIntro} from '../src/ui/encounter-intro.js';
import {explorationView} from '../src/ui/willowbrook-art.js';
import {data,departedParty} from '../tools/simulate-trail.mjs';

const present=()=>true;
const configuration=(...enemies)=>({enemies,scripted:false});
const at=(x,y,facing='right',followers=[])=>({x,y,facing,followers});
const planner=(id,party,encounter,available=present)=>planEncounterIntro(encounter,maps[id],party,
  explorationView(maps[id],id,party.x,party.y),available);

test('chooses the first supported member of the actual group and skips unavailable art and scripted battles',()=>{
  const party=at(15,16);
  const group=configuration('green_bramble','shadow_touched_songbird','shadow_touched_boar');
  assert.equal(planner('lower',party,group).enemy,'shadow_touched_songbird');
  assert.equal(planner('lower',party,group,id=>id!=='shadow_touched_songbird').enemy,'shadow_touched_boar');
  assert.equal(planner('lower',party,configuration('amber_slime')).enemy,'amber_slime');
  assert.equal(planner('lower',party,configuration('cave_beetle')),null);
  assert.equal(planner('lower',party,group,()=>false),null);
  assert.equal(planner('lower',party,{...group,scripted:true}),null);
});

test('finds a visible and collision-free approach at a cave boundary and along woodland obstacles',()=>{
  for(const [id,party] of [['cave_outer',at(1,10,'left',[at(1,11)])],['upper',at(43,8,'right',[at(42,8)])]]){
    const map=maps[id],view=explorationView(map,id,party.x,party.y);
    for(const enemy of Object.keys(encounterIntros)){
      const plan=planner(id,party,configuration(enemy));
      assert.ok(plan);
      assert.ok(plan.from.x>=view.x&&plan.from.x<view.x+view.width);
      assert.ok(plan.from.y>=view.y&&plan.from.y<view.y+view.height);
      for(let time=0;time<=plan.duration;time+=10){
        const pose=encounterPose(plan,time);
        assert.ok(walkable(map,Math.round(pose.x),Math.round(pose.y)));
        assert.ok(!party.followers.some(f=>Math.hypot(f.x-pose.x,f.y-pose.y)<.7));
      }
    }
  }
});

test('missing space or obscured spawn points fall back to the immediate transition',()=>{
  const arena={tiles:['#####','#...#','#####'],npcs:[],art:[]};
  const view={x:0,y:-1,width:5,height:5};
  assert.equal(planEncounterIntro(configuration('green_slime'),arena,at(2,1),view,present),null);
  assert.equal(planEncounterIntro(configuration('green_slime'),arena,at(1,1,'right',[at(2,1)]),view,present),null);
  assert.equal(planEncounterIntro(configuration('green_slime'),arena,at(1,1),view,()=>false),null);
});

test('a hop lands repeatedly, a swoop descends, and the boar anticipates before landing contact',()=>{
  const party=at(15,16);
  const slime=planner('lower',party,configuration('green_slime'));
  assert.ok(encounterPose(slime,slime.duration/6).lift>.4);
  assert.ok(encounterPose(slime,slime.duration/3).lift<.001);
  const bird=planner('lower',party,configuration('shadow_touched_songbird'));
  assert.ok(encounterPose(bird,0).lift>.8);
  const boar=planner('lower',party,configuration('shadow_touched_boar'));
  const crouch=encounterPose(boar,boar.duration*.12);
  assert.equal(crouch.x,boar.from.x);
  assert.ok(crouch.stretch<.85);
  for(const plan of [slime,bird,boar]){
    assert.ok(plan.duration>=500&&plan.duration<=1000);
    const end=encounterPose(plan,plan.duration);
    assert.ok(Math.hypot(end.x-party.x,end.y-party.y)<.3);
    assert.ok(end.lift<.001);
  }
});

test('presenting an already-selected group never changes the encounter counter or battle RNG',()=>{
  const before={...departedParty(42000,'normal'),mapId:'lower',x:14,y:16,
    encounter:{zone:'woodland',steps:0,threshold:1,seed:42000}};
  const {state,encounter}=recordTravel(before,{...before,x:15,steps:before.steps+1},data);
  assert.ok(encounter);
  const classic=beginEncounter(state,encounter,data);
  const copy=structuredClone({state,encounter});
  const plan=planner('lower',state,encounter);
  assert.ok(plan);
  encounterPose(plan,470);
  assert.deepEqual({state,encounter},copy);
  const dynamic=beginEncounter(state,encounter,data);
  assert.deepEqual(dynamic.state,classic.state);
  assert.deepEqual(dynamic.battle,classic.battle);
  assert.deepEqual(Array.from({length:8},()=>dynamic.rng()),Array.from({length:8},()=>classic.rng()));
});
