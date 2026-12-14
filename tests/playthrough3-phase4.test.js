import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {data as baseData} from '../tools/simulate-trail.mjs';
import {dataForEdition} from '../src/data/game-editions.js';
import {removedGatheringBridgeTiles} from '../src/data/woodland-phase2-layouts.js';
import {phaseOneMaps,woodlandEdition} from '../src/data/woodland-phase1.js';
import {canStep,directions,walkable} from '../src/engine/exploration.js';
import {decodeBattleContinuation,encodeBattleContinuation} from '../src/engine/battle-continuation.js';
import {resolvePartyRound,startPartyBattle} from '../src/engine/party-battle.js';
import {createChoreographedPlayback} from '../src/ui/battle-animation.js';
import {actionNarration} from '../src/ui/battle-interface-view.js';
import {advanceAmbient,explorationCompassVisible,residentPose} from '../src/ui/willowbrook-staging.js';
import {findTarget,interactVillage,parseSave,serializeSave} from '../src/engine/willowbrook.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';

const edition=woodlandEdition, data=dataForEdition(baseData,edition);
const load=raw=>parseSave(raw,data,{edition});
const at=(mapId,position)=>placeWoodlandPlaytest(woodlandPlaytestFixture(data,'entrance'),mapId,position);

test('the crossroads is continuous and the nearby rock, berries and signs stay interactive',()=>{
  const ground=phaseOneMaps.gathering_grounds;
  for(const [x,y] of [[13,7],[12,8],[13,8],[14,8],[12,9],[12,10]])assert.ok(walkable(ground,x,y));
  assert.ok(!walkable(ground,11,9));
  assert.equal(findTarget(at('gathering_grounds',[12,9,'left'])).id,'gathering-north-sign');
  const rock=at('woodland_entrance',[28,20,'up']);
  assert.equal(findTarget(rock).id,'sun-rock');
  assert.equal(interactVillage(rock,data).dialogue.woodlandScene.x,28);
  assert.equal(findTarget(at('woodland_entrance',[32,18,'down'])).id,'B02');
  assert.equal(interactVillage(at('rocky_foothills',[32,28,'up']),data).dialogue.lines[0][1],
    'No unannounced visitors.\n\n— Gaunt');
  for(const [x,y] of [[11,34],[11,35]])assert.equal(findTarget(at('gathering_grounds',[x,y,y===34?'left':'right'])).kind,'berry');
});

test('old western bridge saves land on dry connected ground and preserve unrelated state',()=>{
  const raw=readFileSync(new URL('./fixtures/before-pr114-northern-crossroads.json',import.meta.url),'utf8');
  const baseline=load(raw);
  assert.equal(baseline.regionalMapAcquired,true);
  const map=phaseOneMaps.gathering_grounds;
  const queue=[[13,1]], visited=new Set();
  for(const [x,y] of queue){
    if(visited.has(x+','+y))continue;
    visited.add(x+','+y);
    for(const [dx,dy] of Object.values(directions)){
      if(canStep(map,{x,y},x+dx,y+dy))queue.push([x+dx,y+dy]);
    }
  }
  for(const point of [...map.doors.map(({x,y})=>[x,y]),[5,22],[15,15],[16,16]])assert.ok(visited.has(String(point)),point.join(','));
  for(const [x,y] of removedGatheringBridgeTiles){
    assert.equal(map.terrain[y][x],'~');
    assert.ok(!walkable(map,x,y));
    const save=JSON.parse(raw);
    Object.assign(save.game,{x,y});
    const migrated=load(JSON.stringify(save));
    assert.ok(walkable(map,migrated.x,migrated.y));
    assert.ok(visited.has(migrated.x+','+migrated.y));
    assert.deepEqual(migrated.party,baseline.party);
    assert.deepEqual(migrated.checkpoint,baseline.checkpoint);
    assert.deepEqual(migrated.woodland,baseline.woodland);
    assert.deepEqual(load(serializeSave(migrated)),migrated);
  }
});

test('new scenery relocates older saves occupying its collision tile',()=>{
  for(const [id,x,y] of [['gathering_grounds',11,9],['woodland_entrance',28,19],
    ['gathering_grounds',10,34],['gathering_grounds',12,35]]){
    const source=at(id,[x,y,'down']);
    const restored=load(serializeSave(source));
    assert.equal(Math.abs(restored.x-x)+Math.abs(restored.y-y),1);
    assert.equal(restored.mapId,id);
  }
});

test('entanglement narration follows the unchanged launch and contact states',()=>{
  const foe='green_bramble';
  const setup={...data,enemies:{...data.enemies,[foe]:{...data.enemies[foe],ai:{tangled_vines:1}}}};
  const battle=startPartyBattle(setup,[{id:'lyra',level:7}],[foe],{scripted:true});
  const names=id=>id==='lyra'?'Lyra':'Bramble';
  function frames(state,skill,findSkill){
    const events=[];
    const result=resolvePartyRound(state,[{actor:'lyra',skill}],setup,()=>.5,events);
    const timeline=createChoreographedPlayback(state,events,{chapter1:true});
    const relevant=Array.from({length:Math.ceil(timeline.duration/15)},(_,i)=>timeline.frame(i*15))
      .filter(frame=>frame.action?.skill===findSkill);
    return {result,begin:relevant.find(frame=>!frame.contact),impact:relevant.find(frame=>frame.contact)};
  }
  const bound=frames(battle,'defend','tangled_vines');
  assert.match(actionNarration(bound.impact,names,1,true),/Lyra tangled in vines/);
  assert.equal(bound.result.party[0].entangled,true);
  const released=frames(bound.result,'wait','wait');
  assert.equal(actionNarration(released.begin,names,2,true),'Lyra struggles to break free from the vines!');
  assert.equal(actionNarration(released.impact,names,2,true),'Lyra breaks free from the vines!');
  assert.match(actionNarration(released.begin,names,2),/struggles against/);
});

test('camp and workshop work routines stay inside the original reserved tile and pause for dialogue',()=>{
  for(const id of ['ranger_encampment','beaver_workshop']){
    for(const npc of phaseOneMaps[id].npcs.filter(point=>!point.object)){
      let moves=false;
      for(let t=0;t<20000;t+=50){
        const pose=residentPose(npc,t,true);
        moves||=pose.moving;
        assert.deepEqual([Math.round(pose.x),Math.round(pose.y)],[npc.x,npc.y]);
        const paused=residentPose(npc,t,false);
        assert.equal(paused.moving,false);
        assert.deepEqual([paused.x,paused.y],[pose.x,pose.y]);
        assert.equal(residentPose(npc,t,true,true),npc);
      }
      assert.ok(moves,npc.id);
    }
  }
  assert.equal(advanceAmbient(100,40,'play',{dialogue:{}}),100);
});

test('compass remains visible for ordinary interaction and respects cutaways and settings',()=>{
  const state={dialogue:{page:0,lines:[[null,'An ordinary inspection.']]}};
  assert.equal(explorationCompassVisible(true,'play',state),true);
  for(const scene of ['battle','regional-map','chapter1-menu','story-transition']){
    assert.equal(explorationCompassVisible(true,scene,state),false,scene);
  }
  assert.equal(explorationCompassVisible(false,'play',state),false);
  assert.equal(explorationCompassVisible(true,'play',state,true),false);
  assert.equal(explorationCompassVisible(true,'play',{dialogue:{...state.dialogue,next:'purification'}}),false);
});

test('representative version 1 woodland and level 7 rescue states keep party and progression',()=>{
  for(const key of ['rangers','deep-first','cave-inner','cave-return','complete']){
    const state=woodlandPlaytestFixture(data,key,7);
    const raw=serializeSave(state);
    const restored=load(raw);
    assert.equal(JSON.parse(raw).version,1);
    for(const field of ['party','quest','mapId','finale','radiantUnlocked','woodland','checkpoint','regionalMapAcquired']){
      assert.deepEqual(restored[field],state[field],key+' '+field);
    }
  }
});

test('a previously suspended encounter on the retired bridge resumes from the dry bank',()=>{
  let game=at('gathering_grounds',[7,18,'up']);
  game={...game,encounter:{...game.encounter,seed:63}};
  const group=data.encounters.middle.groups[0].enemies;
  const battle=startPartyBattle(data,game.party,group,{difficulty:game.difficulty});
  const raw=encodeBattleContinuation({game,battle,rngState:42,selection:{
    active:'lyra',phase:'command',actions:[],observed:[],
  }});
  const restored=decodeBattleContinuation(raw,data,{edition});
  assert.ok(walkable(phaseOneMaps.gathering_grounds,restored.game.x,restored.game.y));
  assert.deepEqual(restored.battle,battle);
  assert.equal(restored.rng.snapshot(),42);
});
