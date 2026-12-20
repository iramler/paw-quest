import test from 'node:test';
import assert from 'node:assert/strict';
import {data as legacy} from '../tools/simulate-trail.mjs';
import {dataForEdition,mapsForEdition,progressionKey} from '../src/data/game-editions.js';
import {woodlandEdition as edition} from '../src/data/woodland-phase1.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';
import {walkVillage,serializeSave} from '../src/engine/willowbrook.js';
import {bindNavigation} from '../v2/navigation.js';
import {namespace} from '../v2/viewport.js';

// Exercise the same adapter as the browser using deterministic input timestamps.
// Keep the fake surface and event handlers confined to this test process.
function setup(t) {
  const original=new Map(),handlers={};
  function install(name,value){
    original.set(name,Object.getOwnPropertyDescriptor(globalThis,name));
    Object.defineProperty(globalThis,name,{value,configurable:true});
  }
  t.after(()=>{
    for(const [name,descriptor] of original){
      if(descriptor)Object.defineProperty(globalThis,name,descriptor);
      else delete globalThis[name];
    }
  });
  const listen=(type,fn)=>{handlers[type]=fn;};
  install('addEventListener',listen);
  install('document',{addEventListener:listen,hidden:false});
  install('ResizeObserver',class {constructor(fn){handlers.resizeCanvas=fn;} observe(){}});
  const canvas={dataset:{},setPointerCapture(){},
    fieldView:{x:0,y:0,width:15,height:9},
    getBoundingClientRect:()=>({top:0,left:0,width:600,height:360})};
  const maps={...mapsForEdition(edition)};
  let state=placeWoodlandPlaytest(woodlandPlaytestFixture(dataForEdition(legacy,edition),'opening'),'home');
  const calls=[];
  const nav=bindNavigation(canvas,maps,()=>state,dir=>calls.push(dir),()=>{});
  function send(type,x=7,y=4,fields={}){
    handlers[type]({target:canvas,pointerId:1,isPrimary:true,pointerType:'touch',
      button:0,clientX:40*x+20,clientY:40*y+20,timeStamp:100,...fields});
  }
  function tap(x,y,fields){send('pointerdown',x,y,fields);send('pointerup',x,y,fields);}
  function tick(){
    const move=nav.advance(state);
    if(move)state=walkVillage(state,move.direction,maps);
    return move;
  }
  return {maps,nav,canvas,calls,send,tap,tick,get state(){return state;}};
}

test('V2 rejects drags, multitouch, overlays and interrupted gestures',t=>{
  const {send,nav,tap}=setup(t);
  send('pointerdown');send('pointermove',9);send('pointerup');
  assert.equal(nav.active,false);
  send('pointerdown');send('pointerdown',8,4,{pointerId:2,isPrimary:false});
  send('pointerup',8,4,{pointerId:2});send('pointerup');
  assert.equal(nav.active,false);
  tap(7,4,{target:{}});
  assert.equal(nav.active,false);
  for(const event of ['resize','resizeCanvas','pointercancel']){
    send('pointerdown');send(event);send('pointerup');
    assert.equal(nav.active,false);
  }
  tap(7,4);
  assert.equal(nav.active,true);
});

test('V2 runs to the original tile after camera motion, retains committed route on rotation and cancels on blur',t=>{
  const h=setup(t);
  h.tap(8,3);
  assert.equal(h.tick().run,false);
  h.canvas.fieldView.x=1;
  h.tap(8,3,{timeStamp:370});
  h.send('resize');
  assert.equal(h.tick().run,true);
  const raw=serializeSave(h.state);
  assert.doesNotMatch(raw,/navigation|route|pointerId|fieldView/);
  for(let i=0;i<20&&h.nav.active;i++)h.tick();
  assert.deepEqual([h.state.x,h.state.y],[8,3]);
  for(const event of ['blur','pagehide','visibilitychange']){
    h.tap(3,4);
    assert.ok(h.nav.active);
    if(event==='visibilitychange')document.hidden=true;
    h.send(event);
    assert.equal(h.nav.active,false);
    assert.equal(h.tick(),undefined);
  }
  assert.deepEqual(h.calls,[]);
});

test('V2 replans around new occupancy and does not interact with a replacement resident',t=>{
  const h=setup(t);
  h.tap(8,3);
  h.tick();
  const home=h.maps.home;
  h.maps.home={...home,npcs:[...home.npcs,{id:'temporary',x:5,y:3}]};
  for(let i=0;h.nav.active&&i<25;i++){
    h.tick();
    assert.notDeepEqual([h.state.x,h.state.y],[5,3]);
  }
  assert.deepEqual([h.state.x,h.state.y],[8,3]);
  h.tap(10,3);
  h.tick();
  h.maps.home={...home,npcs:home.npcs.map(n=>n.id==='mother'?{...n,id:'replacement'}:n)};
  for(let i=0;h.nav.active&&i<20;i++)h.tick();
  assert.deepEqual(h.calls,[]);
  assert.equal(h.nav.active,false);
});

test('V2 ordinary and developer storage do not overlap any Chapter 1 slot or continuation',()=>{
  const keys=new Set();
  for(const development of [true,false]){
    for(const slot of ['auto',1,2,3,'battle-continuation']){
      keys.add(progressionKey(slot,{edition,development}));
      keys.add(namespace(development)+'save.'+slot);
    }
  }
  assert.equal(keys.size,20);
});
