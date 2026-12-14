import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {data as baseData} from '../tools/simulate-trail.mjs';
import {dataForEdition} from '../src/data/game-editions.js';
import {caveSpring,redesignedCaveId} from '../src/data/gaunt-cave.js';
import {hollowSpring,phaseOneMaps,woodlandEdition} from '../src/data/woodland-phase1.js';
import {findTarget,parseSave,serializeSave,walkVillage} from '../src/engine/willowbrook.js';
import {springAppearance} from '../src/engine/woodland.js';
import {paintCaveCorruption} from '../src/ui/cave-art.js';
import {paintHollowSpring,paintSpringGlints} from '../src/ui/recovery-spring-art.js';
import {woodlandProps} from '../src/ui/woodland-phase1-art.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';

const edition=woodlandEdition,data=dataForEdition(baseData,edition);
const fixture=(key)=>woodlandPlaytestFixture(data,key,7);
const roundTrip=state=>parseSave(serializeSave(state),data,{edition});

test('landmark art sits at the existing interactions and cave transition',()=>{
  const scenarios=[
    ['woodland_entrance',[28,20,'up'],'sun-rock','sun-warmed-rock'],
    ['deep_woodland',[24,6,'up'],'damaged-trees','damaged-grove'],
    ['gathering_grounds',[34,13,'up'],'gathering-station','gathering-station'],
  ];
  for(const [id,position,target,art] of scenarios){
    const state=placeWoodlandPlaytest(fixture('rangers'),id,position);
    assert.equal(findTarget(state).id,target);
    const [prop]=woodlandProps(phaseOneMaps[id]).filter(item=>item.art===art);
    assert.ok(prop);
    assert.ok(prop.x<=state.x+.5&&prop.x+prop.w>=state.x+.5);
    assert.ok(prop.depth<state.y+.84,'nearby visitor draws in front of the landmark');
  }
  const outdoors=roundTrip(placeWoodlandPlaytest(fixture('rangers'),'rocky_foothills',[36,28,'right']));
  assert.equal(walkVillage(outdoors,'right').mapId,redesignedCaveId);
});

test('both springs keep saved usage and party data through a Level 7 Angel escort',()=>{
  const escort=fixture('cave-cleansed');
  for(const difficulty of ['normal','easy','hard']){
    const state=roundTrip({...escort,difficulty,springs:{[hollowSpring]:true,[caveSpring]:true}});
    assert.equal(state.radiantUnlocked,true);
    assert.deepEqual(state.party.map(member=>[member.id,member.level]),[['lyra',7],['halo',7],['angel',7]]);
    assert.deepEqual([state.mapId,state.x,state.y],[escort.mapId,escort.x,escort.y]);
    assert.deepEqual(state.checkpoint,escort.checkpoint);
    for(const id of [hollowSpring,caveSpring]){
      assert.equal(state.springs[id],true);
      assert.equal(springAppearance(state,id),{normal:'spring-used',easy:'spring',hard:'spring-dry'}[difficulty]);
    }
  }
});

function recordingContext() {
  const calls=[];
  const ctx=new Proxy({},{
    get:(_,name)=>name==='createRadialGradient'?()=>({addColorStop(){}}):(...args)=>calls.push([name,...args]),
    set:()=>true,
  });
  return {ctx,calls};
}

test('spring art switches between visible static magic, depleted water and a dry basin',()=>{
  const images={'hollow-spring':{id:'wet'},'hollow-spring-dry':{id:'dry'}};
  for(const appearance of ['spring','spring-used','spring-dry']){
    const first=recordingContext(),second=recordingContext();
    const paint=(pass,now)=>paintHollowSpring(pass.ctx,16,{x:10,y:13},appearance,images,now,true);
    paint(first,0);
    paint(second,850);
    assert.deepEqual(first.calls,second.calls,'reduced-motion pools should keep a stable frame');
    const image=first.calls.find(([method])=>method==='drawImage')[1];
    assert.equal(image.id,appearance==='spring-dry'?'dry':'wet');
    assert.equal(first.calls.filter(([method])=>method==='fill').length,appearance==='spring'?6:0);
  }
  const first=recordingContext(),second=recordingContext();
  paintSpringGlints(first.ctx,'cave',0,false);
  paintSpringGlints(second.ctx,'cave',850,false);
  assert.notDeepEqual(first.calls,second.calls);
});

test('cave lighting draws only pools near the exploration camera',()=>{
  const entry=recordingContext(),alcove=recordingContext(),chamber=recordingContext();
  paintCaveCorruption(entry.ctx,16,{x:8,y:26,width:10,height:6},0,true);
  paintCaveCorruption(alcove.ctx,16,{x:23,y:14,width:10,height:6},0,true);
  paintCaveCorruption(chamber.ctx,16,{x:12,y:1,width:10,height:6},0,true);
  const pools=({calls})=>calls.filter(([method])=>method==='fillRect').length;
  assert.deepEqual([pools(entry),pools(alcove),pools(chamber)],[0,2,1]);
});

test('the nineteen environmental assets are optimized local WebP files',()=>{
  const assets=[
    'sun-warmed-rock','damaged-grove','hollow-spring','hollow-spring-dry',
    'gaunt-cave-entrance','foothills-bedrock-a','foothills-bedrock-b','foothills-cliff',
    'strange-shrine','strange-shrine-purified','gaunt-ledge','cave-stone-shelf','cave-supplies','gathering-station',
    'workshop-bench','workshop-timber','workshop-tool-rack','workshop-frame','deep-woodland-root',
  ];
  let size=0;
  const shrineSize=new Map();
  for(const name of assets){
    const bytes=readFileSync(new URL(`../assets/mode-d/chapter1/${name}.webp`,import.meta.url));
    assert.equal(bytes.toString('ascii',0,4),'RIFF',name);
    assert.equal(bytes.toString('ascii',8,12),'WEBP',name);
    if(name.startsWith('strange-shrine')){
      assert.equal(bytes.toString('ascii',12,16),'VP8X',name);
      shrineSize.set(name,[bytes.readUIntLE(24,3)+1,bytes.readUIntLE(27,3)+1]);
    }
    size+=bytes.length;
  }
  assert.deepEqual(shrineSize.get('strange-shrine-purified'),shrineSize.get('strange-shrine'));
  assert.ok(size<550*1024,`environmental art totals ${size} bytes`);
});
