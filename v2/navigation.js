import {tileAt} from './viewport.js';
import {planRoute} from './route.js';
import {directions,canStep} from '../src/engine/exploration.js';
import {mapForState,findTarget} from '../src/engine/willowbrook.js';
import {elevationLift} from '../src/ui/elevation-art.js';

export function bindNavigation(canvas,maps,read,interact,inform){
  let pointer,last,request,search,plan,index=0;
  const active=new Set();
  function resetGesture(){pointer=last=null;}
  function cancel(keepTap=false){
    if(!keepTap)resetGesture();
    request=search=plan=null;
    delete canvas.dataset.navigation;
  }
  function start(state,tile,run,retry=false){
    request={tile,run,retry,mapId:state.mapId};
    search=planRoute(state,maps,tile);
    plan=null;
    index=0;
    canvas.dataset.navigation=run?'run':'walk';
  }
  function advance(state){
    if(!request)return;
    if(!state||state.mapId!==request.mapId){cancel();return;}
    if(search){
      const part=search.next();
      if(!part.done)return;
      search=null;
      plan=part.value;
      if(!plan){cancel();inform('No path there.');return;}
    }
    const direction=plan.steps[index];
    if(!direction){
      const goal=plan.interaction;
      const arrived=state.x===plan.x&&state.y===plan.y;
      // Keep the first click available briefly after a short ground walk.
      // Scene and interaction boundaries still clear all gesture state.
      cancel(arrived&&!goal);
      if(arrived&&goal&&findTarget({...state,facing:goal.facing},maps)?.id===goal.id)
        interact(goal.facing);
      return;
    }
    const [dx,dy]=directions[direction];
    if(!canStep(mapForState(state,maps),state,state.x+dx,state.y+dy)){
      if(request.retry)cancel();
      else start(state,request.tile,request.run,true);
      return;
    }
    index++;
    return {direction,run:request.run};
  }
  const far=e=>Math.hypot(e.clientX-pointer.x,e.clientY-pointer.y)>10;
  addEventListener('pointerdown',e=>{
    if(e.target===canvas&&e.pointerType==='mouse'&&e.button!==0)e.preventDefault();
    active.add(e.pointerId);
    if(active.size>1||e.target!==canvas||!e.isPrimary||e.button!==0||(e.pointerType==='mouse'&&e.buttons!==1)||!read()){
      resetGesture();return;
    }
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY};
    try {canvas.setPointerCapture(e.pointerId);} catch {resetGesture();}
  },true);
  addEventListener('pointermove',e=>{
    if(pointer?.id===e.pointerId&&(far(e)||(e.pointerType==='mouse'&&e.buttons!==1)))resetGesture();
  },true);
  addEventListener('pointercancel',e=>{active.delete(e.pointerId);resetGesture();},true);
  // Capture may be revoked before release (e.g. browser/system gesture).
  // Normal implicit capture loss after a successful release must not erase
  // the first tap of a double-click.
  addEventListener('lostpointercapture',e=>{
    if(pointer?.id===e.pointerId){active.delete(e.pointerId);resetGesture();}
  },true);
  addEventListener('pointerup',e=>{
    active.delete(e.pointerId);
    if(pointer?.id!==e.pointerId)return;
    const state=read();
    // Captured pointerup is retargeted to the canvas even when the actual
    // release is over an overlay. Check both the initiating and final button
    // and the live hit surface, in CSS pixels.
    if(!state||far(e)||!e.isPrimary||e.button!==0||e.target!==canvas||
      document.elementFromPoint(e.clientX,e.clientY)!==canvas){resetGesture();return;}
    pointer=null;
    const run=last&&last.type===e.pointerType&&e.timeStamp-last.time<=320&&
      Math.hypot(e.clientX-last.x,e.clientY-last.y)<=28;
    const rect=canvas.getBoundingClientRect(),view=canvas.fieldView;
    const tile=run?last.tile:tileAt(rect,view,e.clientX,e.clientY);
    if(!tile)return;
    if(!run){
      const map=mapForState(state,maps);
      // Recover the base tile of a lifted surface or the upper half of a resident.
      const v=view.y+(e.clientY-rect.top)*view.height/rect.height;
      const below=tile.y+1;
      if(v+elevationLift(map,tile.x,below)>=below||
        (v>=below-.55&&map.npcs.some(n=>!n.object&&n.x===tile.x&&n.y===below)))tile.y=below;
    }
    last=run?null:{tile,x:e.clientX,y:e.clientY,time:e.timeStamp,type:e.pointerType};
    start(state,tile,!!run);
  },true);
  addEventListener('resize',resetGesture);
  new ResizeObserver(resetGesture).observe(canvas);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){active.clear();cancel();}
  });
  addEventListener('blur',()=>{active.clear();cancel();});
  addEventListener('pagehide',()=>{active.clear();cancel();});
  function paint(map){
    if(!plan)return;
    const c=canvas.fieldView,ctx=canvas.getContext('2d'),scale=canvas.width/c.width;
    ctx.save();
    ctx.resetTransform();
    ctx.beginPath();
    ctx.ellipse((plan.x+.5-c.x)*scale,(plan.y+.55-c.y-elevationLift(map,plan.x,plan.y))*scale,
      scale*.32,scale*.18,0,0,Math.PI*2);
    ctx.lineWidth=scale*.085;
    ctx.strokeStyle='#36241899';ctx.stroke();
    ctx.lineWidth=scale*.045;
    ctx.strokeStyle=plan.nearby?'#eda677':'#ffe69f';ctx.stroke();
    ctx.restore();
  }
  return {advance,cancel,paint,get active(){return !!request;}};
}
