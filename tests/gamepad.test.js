import test from 'node:test';
import assert from 'node:assert/strict';
import {readGamepad} from '../src/ui/gamepad.js';

function standardPad(axes, pressed = []) {
  return {connected:true,mapping:'standard',index:1,axes,
    buttons:Array.from({length:17},(_,i)=>({pressed:pressed.includes(i)}))};
}

test('gamepad ignores stick drift and controllers without browser standard mapping',()=>{
  const pad=standardPad([.2,-.34]);
  assert.equal(readGamepad([null,{...pad,mapping:''}]),null);
  assert.equal(readGamepad([null,pad]).direction,null);
  assert.equal(readGamepad([standardPad([-.9,.6])]).direction,'left');
  assert.equal(readGamepad([standardPad([.5,-.86])]).direction,'up');
});

test('gamepad prioritizes the D-pad and maps confirm, cancel and menu buttons',()=>{
  assert.deepEqual(readGamepad([standardPad([.9,-.6],[13,0,1,9])]),{
    index:1,direction:'down',confirm:true,cancel:true,menu:true,
  });
});
