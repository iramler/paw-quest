import test from 'node:test';
import assert from 'node:assert/strict';
import {bindChapterIntro} from '../v2/chapter-intro.js';

function setup(){
  const listeners={},overlay={hidden:false,addEventListener:(event,fn)=>listeners[event]=fn,
    getBoundingClientRect:()=>({left:0,top:0,right:400,bottom:600})};
  const button={hidden:false,disabled:false};
  let advances=0,eligible=true;
  bindChapterIntro(overlay,button,()=>eligible,()=>{advances++;eligible=false;overlay.hidden=true;});
  const send=(event,props={})=>listeners[event]({isPrimary:true,button:0,pointerId:1,clientX:100,clientY:100,
    detail:1,pointerType:'mouse',target:overlay,preventDefault(){},stopPropagation(){},...props});
  return {send,button,overlay,set eligible(v){eligible=v},get advances(){return advances}};
}
test('a deliberate mouse or touch click continues once; release alone does not advance',()=>{
  for(const pointerType of ['mouse','touch']){
    const h=setup(),send=(e)=>h.send(e,{pointerType});
    send('pointerdown');send('pointerup');
    assert.equal(h.advances,0);
    send('lostpointercapture');send('pointerleave');send('click');send('click');
    assert.equal(h.advances,1);
  }
});
test('intro rejects drag and return, cancellation, missing press, auxiliary and ineligible gestures',()=>{
  for(const invalidate of [
    h=>h.send('pointermove',{clientX:120}),h=>h.send('pointercancel'),
    h=>h.send('pointerleave'),h=>h.send('lostpointercapture'),
    h=>h.send('pointerdown',{isPrimary:false,pointerId:2}),h=>{h.eligible=false},
    h=>{h.button.disabled=true},
  ]){
    const h=setup();h.send('pointerdown');invalidate(h);h.send('pointerup');h.send('click');
    assert.equal(h.advances,0);
  }
  const h=setup();h.send('click');h.send('pointerdown',{button:2});h.send('pointerup',{button:2});h.send('click',{button:2});
  assert.equal(h.advances,0);
});
test('native keyboard and assistive Continue clicks retain the existing button action',()=>{
  const h=setup();h.send('click',{target:h.button,detail:0,pointerType:''});
  assert.equal(h.advances,1);
});
