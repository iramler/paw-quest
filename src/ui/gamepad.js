// W3C standard mapping. Prefer the D-pad and ignore small stick drift.
import {combineDirections} from '../engine/exploration.js';
export function readGamepad(pads,diagonal=false) {
  const pad = Array.from(pads ?? []).find(device => device?.connected && device.mapping === 'standard');
  if (!pad) return null;
  const pressed = index => pad.buttons[index]?.pressed ?? false;
  const [x = 0, y = 0] = pad.axes;
  const dx = Number(pressed(15)) - Number(pressed(14));
  const dy = Number(pressed(13)) - Number(pressed(12));
  let direction = null;
  if (dx || dy) direction = dy ? (dy < 0 ? 'up' : 'down') : (dx < 0 ? 'left' : 'right');
  else if (Math.max(Math.abs(x), Math.abs(y)) >= .45) {
    direction = Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down');
  }
  if(diagonal){
    const horizontal=dx||dy?dx:Math.abs(x)>=.45?x:0;
    const vertical=dx||dy?dy:Math.abs(y)>=.45?y:0;
    if(horizontal&&vertical)direction=combineDirections(horizontal<0?'left':'right',vertical<0?'up':'down');
  }
  return {index:pad.index,direction,confirm:pressed(0),cancel:pressed(1),menu:pressed(9)};
}

// A synthetic click does not open native select pickers or change a slider.
export function adjustPadControl(control,action) {
  if (!control || !['confirm','left','right'].includes(action)) return false;
  const step=action==='left'?-1:1;
  if(control.tagName==='SELECT'){
    const options=Array.from(control.options);
    for(let offset=1;offset<=options.length;offset++){
      const index=(control.selectedIndex+offset*step+options.length)%options.length;
      if(options[index].disabled||options[index].closest('optgroup')?.disabled)continue;
      if(index!==control.selectedIndex){
        control.selectedIndex=index;
        control.dispatchEvent(new Event('change',{bubbles:true}));
      }
      break;
    }
    return true;
  }
  if(control.type==='range'){
    if(action==='confirm'&&control.valueAsNumber===Number(control.max))control.value=control.min;
    else if(step<0)control.stepDown();
    else control.stepUp();
    control.dispatchEvent(new Event('input',{bubbles:true}));
    return true;
  }
  return false;
}
