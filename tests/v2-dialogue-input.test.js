import test from 'node:test';
import assert from 'node:assert/strict';
import {bindDialogueInput} from '../v2/dialogue-input.js';

function setup(){
  const listeners={},screenEvents={};
  const target=(control=null)=>({closest:()=>control});
  const field=target(),copy=target(),outside=target(),button=target();
  button.closest=()=>button;
  const choice=target({});
  const screen={contains:t=>t!==outside,addEventListener:(event,fn)=>screenEvents[event]=fn};
  let page={},advances=0,selection='';
  bindDialogueInput(screen,button,()=>page,()=>{advances++;page={};},{
    addEventListener:(event,fn)=>listeners[event]=fn,getSelection:()=>selection
  });
  const send=(event,props={})=>(listeners[event]??screenEvents[event])({
    target:field,button:0,isPrimary:true,pointerId:1,pointerType:'mouse',
    timeStamp:0,clientX:10,clientY:10,detail:1,preventDefault(){},stopPropagation(){},...props});
  const tap=(t=field,type='mouse')=>{
    const props={target:t,pointerType:type};
    send('pointerdown',props);send('pointerup',{...props,timeStamp:100});send('click',props);
  };
  return {send,tap,field,copy,button,choice,outside,get advances(){return advances},
    resetPage:()=>{page={};},disable:()=>{page=null;},select:()=>{selection='text';}};
}
test('field, dialogue copy and native button advance exactly once for mouse and touch',()=>{
  for(const type of ['mouse','touch']){
    const h=setup();
    for(const target of [h.field,h.copy,h.button])h.tap(target,type);
    h.send('click');
    assert.equal(h.advances,3);
  }
});
test('fresh press, matching page and eligibility required; native keyboard Continue remains available',()=>{
  const h=setup();
  h.send('click');
  h.send('pointerdown');h.resetPage();h.send('pointerup');h.send('click');
  h.disable();h.tap();h.resetPage();h.send('pointerup');h.send('click');
  assert.equal(h.advances,0);
  h.send('click',{target:h.button,pointerType:'',detail:0});
  assert.equal(h.advances,1);
});
test('drag-return, cancel, hold, auxiliary, multitouch, selection and outside release do not advance',()=>{
  for(const invalidate of [
    h=>h.send('pointermove',{clientX:40}),
    h=>h.send('pointercancel'),
    h=>h.send('pointerleave'),
    h=>h.send('lostpointercapture'),
    h=>h.send('blur'),
    h=>h.send('pointerdown',{isPrimary:false,pointerId:2}),
    h=>h.send('pointerup',{timeStamp:600}),
    h=>h.send('pointerup',{target:h.outside}),
    h=>h.select(),
  ]){
    const h=setup();h.send('pointerdown');invalidate(h);h.send('pointerup');h.send('click');
    assert.equal(h.advances,0);
  }
  const h=setup();h.send('pointerdown',{button:2});h.send('pointerup');h.send('click');
  h.tap(h.choice);h.tap(h.outside);
  assert.equal(h.advances,0);
});
test('touch lost capture after release does not consume legitimate click; choice cannot bypass eligibility',()=>{
  const h=setup();
  h.send('pointerdown',{pointerType:'touch'});h.send('pointerup',{pointerType:'touch'});
  h.send('lostpointercapture');h.send('pointerleave');h.send('click',{pointerType:'touch'});
  assert.equal(h.advances,1);
  h.disable();h.tap();h.tap(h.button);h.tap(h.choice);
  assert.equal(h.advances,1);
});
