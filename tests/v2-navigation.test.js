import {canTravel,combineDirections,travelDistance} from '../src/engine/exploration.js';
import {recordTravel} from '../src/engine/woodland.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {data as legacy} from '../tools/simulate-trail.mjs';
import {dataForEdition,mapsForEdition} from '../src/data/game-editions.js';
import {woodlandEdition as edition} from '../src/data/woodland-phase1.js';
import {parseSave,serializeSave,mapForState,findTarget,interactVillage,walkVillage} from '../src/engine/willowbrook.js';
import {advanceExplorationEvent} from '../src/engine/proximity-events.js';
import {woodlandPlaytestFixture,placeWoodlandPlaytest} from '../src/ui/woodland-playtest.js';
import {interactiveTargetAt,planRoute} from '../v2/route.js';
import {tileAt,framing} from '../v2/viewport.js';
import {findRoute,routeSearch} from '../src/engine/pathfinding.js';

const data=dataForEdition(legacy,edition),maps=mapsForEdition(edition);
const fixture=key=>woodlandPlaytestFixture(data,key);
const plan=(state,x,y)=>planRoute(state,maps,{x,y},Infinity).next().value;

for(const [key,x,y,id] of [
  ['opening',24,22,'hazel'],['entrance',25,16,'woodland-sign'],['entrance',16,7,'B01'],
  ['guard',17,22,'fallen-tree'],['guard',13,30,'guard_boar'],['guard-cleared',11,33,'spiritstone'],
  ['hollow-spring-normal',10,13,'hollow_spring'],['cave-spring',5,16,'cave_spring']
])test('V2 approaches '+id+' through Chapter 1 movement',()=>{
  let state=fixture(key);
  const route=plan(state,x,y);
  assert.equal(route.interaction.id,id);
  for(const direction of route.steps){
    const next=walkVillage(state,direction,maps);
    assert.equal(next.steps,state.steps+1);
    assert.equal(next.mapId,state.mapId);
    state=next;
    if(state.scriptedEvent)break;
  }
  if(id==='cave_spring'){
    assert.equal(state.scriptedEvent.id,'cave-spring');
    for(let i=0;state.scriptedEvent&&i<60;i++)state=advanceExplorationEvent(state,mapForState(state,maps));
    assert.ok(state.dialogue);
    return;
  }
  state={...state,facing:route.interaction.facing};
  const target=findTarget(state,maps);
  assert.equal(target.id,id);
  if(id==='guard_boar')assert.ok(target.guard);
  else assert.ok(interactVillage(state,data,maps).dialogue);
});

test('V2 sliced and ordinary A* produce the same deterministic path',()=>{
  const state=fixture('entrance'),map=mapForState(state),goals=[[46,13]];
  const search=routeSearch(map,state,goals,{},0);
  let part=search.next();
  assert.equal(part.done,false);
  while(!part.done)part=search.next();
  assert.deepEqual(part.value,findRoute(map,state,goals));
});

test('V2 fallback avoids blocked terrain, rejects off-map taps and enters an explicit door',()=>{
  let state=placeWoodlandPlaytest(fixture('opening'),'home');
  assert.equal(plan(state,-1,2),null);
  assert.ok(plan(state,6,2).nearby);
  const route=plan(state,7,8);
  for(const direction of route.steps)state=walkVillage(state,direction,maps);
  assert.equal(state.mapId,'village');
  assert.deepEqual([state.x,state.y],[20,8]);
});

test('CSS pixels map through a fractional camera independently of backing density',()=>{
  for(const [width,height] of [[390,750],[844,340],[1320,750]]){
    const view={...framing({width:width*2,height:height*2}),x:2.25,y:3.75};
    assert.ok(Math.abs(view.width/view.height-width/height)<1e-6);
    assert.deepEqual(tileAt({width,height,top:45,left:5},view,5+width/2,45+height/2),
      {x:Math.floor(2.25+view.width/2),y:Math.floor(3.75+view.height/2)});
  }
});

test('a tap inside the spring footprint resolves to its exposed edge',()=>{
  const state=fixture('cave-spring');
  assert.equal(plan(state,4,15).interaction.id,'cave_spring');
});

test('V2 facade clicks and the visible Woodland boundary resolve to actual doors, not nearby fallback',()=>{
  const ready={...fixture('entrance'),mapId:'village',x:37,y:9,followers:[]};
  for(const [x,y,destination] of [[36,6,'elder'],[38,7,'elder'],[20,6,'home'],[47,14,'woodland_entrance']]){
    let state=ready;
    const route=plan(state,x,y);
    assert.ok(route?.entrance,JSON.stringify({x,y,route}));
    for(const direction of route.steps)state=walkVillage(state,direction,maps);
    assert.equal(state.mapId,destination);
  }
  assert.equal(plan(ready,37,8).entrance,false);
  assert.equal(plan(ready,45,14).entrance,false);
  const locked={...ready,quest:'opening',opening:{...ready.opening,buckCleared:false}};
  assert.notEqual(plan(locked,47,14)?.entrance,true);
});

test('V2 region edge clicks resolve only to the same aperture; nearby legal trail stays ground',()=>{
  const state=fixture('entrance');
  const route=plan(state,-1,17);
  assert.ok(route?.entrance);
  assert.equal(route.x,0);
  assert.equal(plan(state,2,17).entrance,false);
  const home=placeWoodlandPlaytest(fixture('opening'),'home');
  assert.equal(plan(home,6,8).entrance,true);
  assert.equal(plan(home,7,7).entrance,false);
});

test('V2 hover shares pointer aperture and object geometry but suppresses known unavailable targets',()=>{
  const home=placeWoodlandPlaytest(fixture('opening'),'home');
  const ready={...fixture('entrance'),mapId:'village',x:37,y:9,followers:[]};
  const hover=(state,x,y)=>interactiveTargetAt(state,maps,{x,y});
  for(const [x,y] of [[4,4],[10,3],[2,2],[7,8]])assert.ok(hover(home,x,y));
  for(const [x,y] of [[6,2],[7,7],[8,0]])assert.equal(hover(home,x,y),false);
  for(const [x,y] of [[36,6],[38,7],[20,6],[47,14]])assert.ok(hover(ready,x,y));
  for(const [x,y] of [[37,8],[45,14]])assert.equal(hover(ready,x,y),false);
  assert.equal(hover(fixture('opening'),47,14),false);
  assert.equal(hover(fixture('cave-locked'),37,27),false);
  assert.ok(hover(fixture('foothills-upper'),37,27));
  assert.ok(hover(fixture('entrance'),16,7));
  assert.ok(hover(fixture('cave-spring'),4,15));
});

test('a destination beyond an entry scene routes through it and stops at the first crossing',()=>{
  for(const [key,x,y,id] of [
    ['cave-entrance',12,24,'cave-arrival'],['cave-cry',18,11,'cave-cry'],
    ['cave-gaunt',18,7,'cave-confrontation'],['hollow-first',12,10,'hidden-hollow-friendship'],
    ['deep-first',15,11,'deep-woodland-unease'],['deep-return',8,8,'deep-woodland-unease'],
  ]){
    let state=fixture(key);
    const route=plan(state,x,y);
    assert.ok(route&&!route.nearby,key);
    for(const direction of route.steps){
      state=walkVillage(state,direction,maps);
      if(state.scriptedEvent)break;
    }
    assert.equal(state.scriptedEvent?.id,id,key);
    assert.notDeepEqual([state.x,state.y],[x,y]);
    assert.equal(walkVillage(state,'up',maps),state);
  }
});

test('Diagonal steps respect corners, occupants, gates, scripted tiles and slope edges',()=>{
  const floor={tiles:['...','...','...'],npcs:[],doors:[]};
  const from={x:1,y:1};
  assert.ok(canTravel(floor,from,2,2));
  for(const obstacle of [
    {tiles:['...','..#','...']},{npcs:[{x:1,y:2}]},{doors:[{x:2,y:2}]},
    {doors:[{x:2,y:1}]},{events:[{activation:'on-enter',tiles:[[1,2]]}]},
    {elevations:['000','000','001']},{terrain:['...','...','..s']},
  ])assert.equal(canTravel({...floor,...obstacle},from,2,2),false);
  assert.equal(canTravel(floor,from,2,2,(x,y)=>x===2&&y===1),false);
  assert.equal(combineDirections('right','up'),'upRight');
  assert.equal(combineDirections('up','down'),'down');
  assert.equal(travelDistance('downLeft'),Math.SQRT2);
  assert.equal(travelDistance('down'),1);
});

test('Diagonal distance survives saves without changing the next roll or the threshold',()=>{
  const state={...fixture('foothills-southern'),x:16,y:31};
  const map=maps[state.mapId];
  const zone=map.zone;
  let s={...state,encounter:{zone,steps:0,threshold:99,seed:314}};
  const credit=()=>s.encounter.steps*4+(s.encounter.trailQuarter??0)+(s.encounter.tickRemainder??0);
  let expected=0;
  for(let i=0;i<8;i++){
    const next=walkVillage(s,i%2?'upLeft':'downRight',maps);
    assert.equal(next.steps,s.steps+1);
    const result=recordTravel(s,next,data);
    assert.equal(result.encounter,null);
    if(!map.safe?.(next.x,next.y)){
      expected+=(map.mainTrail?.[next.y]?.[next.x]?map.mainTrailCredit:4)*Math.SQRT2;
    }
    s=parseSave(serializeSave(result.state),data,{edition});
    assert.ok(Math.abs(credit()-expected)<1e-9);
    assert.equal(s.encounter.seed,314);
    assert.equal(s.encounter.threshold,99);
  }
  assert.ok(expected>0);
});
