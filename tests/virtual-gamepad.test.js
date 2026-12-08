import test from 'node:test';
import assert from 'node:assert/strict';
import {bindVirtualGamepad} from '../src/ui/virtual-gamepad.js';

function fixture() {
  const panel=new EventTarget(), captures=new Set(), inputs=[];
  let scope='exploration';
  const button=dataset=>({dataset,
    setPointerCapture:id=>captures.add(id),
    hasPointerCapture:id=>captures.has(id),
    releasePointerCapture:id=>captures.delete(id),
    getBoundingClientRect:()=>({left:0,right:44,top:0,bottom:44}),
  });
  const direction=button({dir:'left'}), confirm=button({action:'confirm'});
  const pad=bindVirtualGamepad([panel],{
    context:()=>scope,press:(id,dir)=>inputs.push(['press',id,dir]),
    release:(id,canceled)=>inputs.push(['release',id,canceled]),
    perform:action=>inputs.push(['perform',action]),
  });
  function fire(type,button,pointerId,props={}){
    const event=new Event(type,{cancelable:true});
    Object.assign(event,{button:0,pointerId,clientX:20,clientY:20,detail:1,...props});
    Object.defineProperty(event,'target',{value:{closest:()=>button}});
    return panel.dispatchEvent(event);
  }
  return {pad,inputs,direction,confirm,fire,transition:()=>{scope='combat';}};
}

test('virtual controls track independent pointers and ignore a duplicate compatibility click',()=>{
  const {inputs,direction,confirm,fire}=fixture();
  assert.equal(fire('pointerdown',direction,1),false);
  fire('pointerdown',confirm,2);
  fire('pointerdown',confirm,3);
  fire('pointerup',confirm,3);
  assert.deepEqual(inputs,[['press',1,'left']]);
  fire('pointerup',confirm,2);
  fire('click',confirm,2,{pointerType:'touch'});
  fire('pointerup',direction,1);
  assert.deepEqual(inputs,[['press',1,'left'],['perform','confirm'],['release',1,false]]);
  fire('click',confirm,0,{detail:0});
  assert.deepEqual(inputs.at(-1),['perform','confirm']);
});

test('cancel, capture loss and reset clear held direction and discard pending actions',()=>{
  const {pad,inputs,direction,confirm,fire,transition}=fixture();
  for(const [id,stop] of [[1,'pointercancel'],[2,'lostpointercapture'],[3,'reset']]){
    fire('pointerdown',direction,id);
    fire('pointerdown',confirm,8);
    if(stop==='reset')pad.reset();
    else {
      fire(stop,direction,id);
      fire(stop,confirm,8);
    }
    fire('pointerup',direction,id);
    fire('pointerup',confirm,8);
    assert.deepEqual(inputs.slice(-2),[['press',id,'left'],['release',id,true]]);
    assert.ok(!Object.hasOwn(direction.dataset,'held'));
    assert.ok(!Object.hasOwn(confirm.dataset,'held'));
  }
  fire('pointerdown',confirm,6);
  fire('pointerup',confirm,6,{clientX:75});
  fire('pointerdown',confirm,7);
  transition();
  fire('pointerup',confirm,7);
  assert.equal(inputs.length,6);
  for(const type of ['contextmenu','selectstart','dragstart'])assert.equal(fire(type,confirm,0),false);
});
