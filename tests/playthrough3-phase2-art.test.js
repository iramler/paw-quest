import {test} from 'node:test';
import assert from 'node:assert/strict';
import {phaseOneMaps} from '../src/data/woodland-phase1.js';
import {walkable} from '../src/engine/exploration.js';
import {animationFor,animationScene} from '../src/ui/battle-animation.js';
import {buckBattlePose} from '../src/ui/buck-battle-art.js';
import {bridgeDimensions,chapter1Bridges} from '../src/ui/chapter1-bridges.js';
import {stageWoodlandDialogue,woodlandCinematicDuration} from '../src/ui/woodland-staging.js';

function deckCovers(bridge,x,y){
  const {length,angle}=bridgeDimensions(bridge);
  const dx=x+.5-bridge.from[0],dy=y+.5-bridge.from[1];
  const along=dx*Math.cos(angle)+dy*Math.sin(angle);
  const across=-dx*Math.sin(angle)+dy*Math.cos(angle);
  return along>=0&&along<=length&&Math.abs(across)<=bridge.width/2;
}

test('continuous deck art covers every Chapter 1 bridge square once',()=>{
  const mapIds=[];
  for(const [id,map] of Object.entries(phaseOneMaps)){
    const candidates=chapter1Bridges[id]??[];
    for(const [y,row] of map.terrain.entries())for(const [x,tile] of [...row].entries()){
      if(tile==='='){
        if(!mapIds.includes(id))mapIds.push(id);
        assert.equal(candidates.filter(bridge=>deckCovers(bridge,x,y)).length,1,`${id} ${x},${y}`);
        assert.ok(walkable(map,x,y),`${id} deck is walkable at ${x},${y}`);
      }else if(tile==='b'){
        assert.equal(id,'beaver_workshop');
        assert.ok(!candidates.some(bridge=>deckCovers(bridge,x,y)));
        assert.ok(!walkable(map,x,y));
      }
    }
  }
  assert.deepEqual(mapIds.sort(),Object.keys(chapter1Bridges).sort());
  const bridges=Object.values(chapter1Bridges).flat();
  assert.equal(bridges.length,9);
  assert.deepEqual(bridges.filter(bridge=>bridge.unfinished).map(bridge=>bridge.id),['workshop']);
});

test('Oak flight settles at the painted bough and preserves the Phase 1 cinematic timing',()=>{
  const map=phaseOneMaps.woodland_entrance;
  const oak=map.npcs.find(prop=>prop.id==='ancient-oak');
  const state={x:19,y:7,followers:[{id:'halo',x:19,y:8}],dialogue:{
    woodlandScene:{id:oak.id,x:oak.x,y:oak.y},page:0,lines:[[null,'','oak-rise']],
  }};
  const cast=()=>[{id:'halo'}];
  const mid=cast(), finish=cast(), reduced=cast();
  stageWoodlandDialogue(map,state,mid,1350,false);
  stageWoodlandDialogue(map,state,finish,2700,false);
  stageWoodlandDialogue(map,state,reduced,0,true);
  assert.equal(woodlandCinematicDuration('oak-rise'),2700);
  assert.equal(woodlandCinematicDuration('oak-return'),2050);
  assert.ok(mid[0].altitude>0&&mid[0].altitude<finish[0].altitude);
  assert.deepEqual(reduced,finish);
  assert.equal(finish[0].x,oak.x-.91);
  assert.equal(finish[0].y,oak.y);
  assert.equal(state.followers[0].y,8);
});

const buck={id:'enemy_0',hp:168};
const spots=[
  {id:'enemy_0',side:'enemy',x:600,y:200,size:88,w:80,h:82,offset:0},
  {id:'lyra',side:'party',x:220,y:200,size:72,w:64,h:68,offset:0},
  {id:'halo',side:'party',x:190,y:260,size:52,w:40,h:46,offset:12},
];
function attack(skill){
  const action={actor:'enemy_0',skill,targets:skill==='blade_storm'?['lyra','halo']:['lyra']};
  return {action,plan:animationFor(action,{chapter1:true})};
}

test('Buck uses the intended contact pose on each existing damage frame',()=>{
  for(const [skill,key] of Object.entries({
    attack:'cut',power_slash:'cleave',sweeping_slash:'sweep',whirlwind:'sweep',blade_storm:'cleave',
  })){
    const frame=attack(skill);
    frame.t=frame.plan.impact;
    const view=animationScene(frame,spots).moves.get(buck.id);
    assert.equal(buckBattlePose(buck,frame,view).key,key,skill);
    const accessible=animationScene(frame,spots,true,undefined,{stationary:true}).moves.get(buck.id);
    assert.equal(buckBattlePose(buck,frame,accessible,{reduced:true}).key,key,skill);
    assert.equal(accessible.x,spots[0].x);
    assert.equal(accessible.y,spots[0].y);
    assert.ok(view.x<spots[0].x);
  }
});

test('Buck has guarded, hurt and conclusion art and suppresses Blade Storm trails in reduced motion',()=>{
  assert.equal(buckBattlePose(buck).key,'idle');
  assert.equal(buckBattlePose({...buck,defendMultiplier:2}).key,'guard');
  assert.equal(buckBattlePose(buck,null,null,{hurt:true}).key,'hurt');
  assert.equal(buckBattlePose({...buck,hp:0}).key,'hurt');
  assert.equal(buckBattlePose(buck,null,null,{won:true}).key,'finish');
  const frame={...attack('blade_storm'),t:1900};
  assert.equal(animationScene(frame,spots).ghosts.length,3);
  assert.equal(animationScene(frame,spots,true,undefined,{stationary:true}).ghosts.length,0);
});
