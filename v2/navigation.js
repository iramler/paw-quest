import {tileAt} from './viewport.js';
import {interactiveTargetAt,planRoute} from './route.js';
import {directions,canStep} from '../src/engine/exploration.js';
import {mapForState,findTarget} from '../src/engine/willowbrook.js';
import {elevationLift} from '../src/ui/elevation-art.js';

const HOLD_MS=230, DOUBLE_MS=320, DRAG_PX=10, DOUBLE_PX=28;
const sameTile=(a,b)=>a&&b&&a.x===b.x&&a.y===b.y;

export function bindNavigation(canvas,maps,read,interact,inform){
  let pointer,last,request,search,plan,index=0;
  let hover,hoverTile,hoverState,hoverChecked=0;
  const active=new Set();
  function resetGesture(){pointer=last=null;}
  function stopRoute(){
    request=search=plan=null;
    delete canvas.dataset.navigation;
  }
  function cancel(keepTap=false){
    if(!keepTap){resetGesture();clearHover();}
    stopRoute();
  }
  function interruptPointer(){
    clearHover();
    if(pointer?.continuous)cancel();
    else resetGesture();
  }
  function start(state,tile,run,retry=false,groundOnly=false){
    request={tile,run,retry,groundOnly,mapId:state.mapId};
    search=planRoute(state,maps,tile,2,{groundOnly});
    plan=null;
    index=0;
    canvas.dataset.navigation=run?'run':'walk';
  }
  function targetAt(state,x,y,groundOnly=false){
    const rect=canvas.getBoundingClientRect(),view=canvas.fieldView;
    const tile=tileAt(rect,view,x,y);
    if(!tile)return;
    const map=mapForState(state,maps);
    const v=view.y+(y-rect.top)*view.height/rect.height,below=tile.y+1;
    if(v+elevationLift(map,tile.x,below)>=below||
      (!groundOnly&&v>=below-.55&&map.npcs.some(n=>!n.object&&n.x===tile.x&&n.y===below)))tile.y=below;
    return tile;
  }
  function clearHover(){
    hover=hoverTile=hoverState=null;
    delete canvas.dataset.interactiveHover;
  }
  function refreshHover(now=performance.now(),immediate=false){
    if(!hover)return;
    const state=read();
    if(!state||state.mapId!==hover.mapId){clearHover();return;}
    // Recheck a stationary pointer when the camera or resident positions
    // change. No frame-by-frame path search, and no work without a mouse.
    if(!immediate&&now-hoverChecked<100)return;
    hoverChecked=now;
    if(document.elementFromPoint(hover.x,hover.y)!==canvas){clearHover();return;}
    const tile=targetAt(state,hover.x,hover.y);
    if(!tile){clearHover();return;}
    if(state===hoverState&&sameTile(tile,hoverTile))return;
    hoverState=state;hoverTile=tile;
    if(interactiveTargetAt(state,maps,tile))canvas.dataset.interactiveHover='';
    else delete canvas.dataset.interactiveHover;
  }
  function trackHover(e){
    // A mouse has only one hover pointer. Primary is a gesture gate, not
    // a requirement for mouse hover (which can precede the first press).
    if(e.pointerType!=='mouse'||e.buttons!==0||e.target!==canvas){clearHover();return;}
    const state=read();
    if(!state){clearHover();return;}
    hover={x:e.clientX,y:e.clientY,mapId:state.mapId};
    refreshHover(performance.now(),true);
  }
  function beginHold(now){
    if(!pointer||pointer.continuous||now-pointer.time<HOLD_MS)return;
    pointer.continuous=true;
    last=null;
    stopRoute();
  }
  function steer(state,now){
    if(!pointer||!pointer.continuous)return;
    if(!state||state.mapId!==pointer.mapId||!read()||
      document.elementFromPoint(pointer.x,pointer.y)!==canvas){cancel();return;}
    const tile=targetAt(state,pointer.x,pointer.y,true);
    // A stationary screen pointer is converted again after every legal
    // step, so a moving camera continuously shifts its world destination.
    // Route searches are started only at movement opportunities and when
    // the target tile changes (never on each pointermove or render).
    if(!tile||sameTile(tile,state)){
      stopRoute();pointer.aim=null;return;
    }
    if(sameTile(pointer.aim,tile))return;
    pointer.aim=tile;
    start(state,tile,pointer.run,false,true);
  }
  function advance(state,now=performance.now()){
    beginHold(now);
    if(pointer?.continuous)steer(state,now);
    if(!request)return;
    if(!state||state.mapId!==request.mapId){cancel();return;}
    if(search){
      const part=search.next();
      if(!part.done)return;
      search=null;
      plan=part.value;
      if(!plan){
        if(pointer?.continuous)stopRoute();
        else {cancel();inform('No path there.');}
        return;
      }
    }
    const direction=plan.steps[index];
    if(!direction){
      const goal=plan.interaction;
      const arrived=state.x===plan.x&&state.y===plan.y;
      if(pointer?.continuous)stopRoute();
      else cancel(arrived&&!goal);
      if(arrived&&goal&&findTarget({...state,facing:goal.facing},maps)?.id===goal.id)
        interact(goal.facing);
      return;
    }
    const [dx,dy]=directions[direction];
    if(!canStep(mapForState(state,maps),state,state.x+dx,state.y+dy)){
      if(request.retry){if(pointer?.continuous)stopRoute();else cancel();}
      else start(state,request.tile,request.run,true,request.groundOnly);
      return;
    }
    index++;
    return {direction,run:request.run};
  }
  const far=e=>Math.hypot(e.clientX-pointer.originX,e.clientY-pointer.originY)>DRAG_PX;
  const second=(e,now)=>last&&last.type===e.pointerType&&now-last.time<=DOUBLE_MS&&
    Math.hypot(e.clientX-last.x,e.clientY-last.y)<=DOUBLE_PX;
  let lastTouchAt=-Infinity;
  addEventListener('pointerdown',e=>{
    if(e.pointerType==='touch')lastTouchAt=performance.now();
    clearHover();
    if(e.target===canvas&&e.pointerType==='mouse'&&e.button!==0)e.preventDefault();
    active.add(e.pointerId);
    const state=read();
    if(active.size>1||e.target!==canvas||!e.isPrimary||e.button!==0||(e.pointerType==='mouse'&&e.buttons!==1)||!state){
      interruptPointer();return;
    }
    pointer={id:e.pointerId,x:e.clientX,y:e.clientY,originX:e.clientX,originY:e.clientY,
      time:e.timeStamp,mapId:state.mapId,run:!!second(e,e.timeStamp),continuous:false};
    try {canvas.setPointerCapture(e.pointerId);} catch {interruptPointer();}
  },true);
  addEventListener('pointermove',e=>{
    if(pointer?.id!==e.pointerId){trackHover(e);return;}
    if(e.pointerType==='mouse'&&e.buttons!==1){interruptPointer();return;}
    beginHold(e.timeStamp);
    if(!pointer.continuous&&far(e)){interruptPointer();return;}
    pointer.x=e.clientX;pointer.y=e.clientY;
    if(pointer.continuous&&document.elementFromPoint(pointer.x,pointer.y)!==canvas)cancel();
  },true);
  // Some browser/automation mouse entry events arrive as pointerover or
  // mousemove before pointermove. Both remain passive and use the same
  // hit-test. Ignore compatibility mouse events following touch.
  addEventListener('pointerover',e=>{if(!pointer)trackHover(e);},true);
  addEventListener('mousemove',e=>{
    if(!pointer&&performance.now()-lastTouchAt>700&&!e.sourceCapabilities?.firesTouchEvents)
      trackHover({pointerType:'mouse',buttons:e.buttons,target:e.target,clientX:e.clientX,clientY:e.clientY});
  },true);
  addEventListener('pointerout',e=>{if(e.target===canvas)clearHover();},true);
  addEventListener('pointercancel',e=>{active.delete(e.pointerId);interruptPointer();},true);
  addEventListener('lostpointercapture',e=>{
    if(pointer?.id===e.pointerId){active.delete(e.pointerId);interruptPointer();}
  },true);
  addEventListener('pointerup',e=>{
    active.delete(e.pointerId);
    if(pointer?.id!==e.pointerId)return;
    // A hold can be released between authoritative movement opportunities.
    // It still stops rather than being reinterpreted as a destination tap.
    if(pointer.continuous||e.timeStamp-pointer.time>=HOLD_MS){cancel();return;}
    const state=read();
    if(!state||state.mapId!==pointer.mapId||far(e)||!e.isPrimary||e.button!==0||e.target!==canvas||
      document.elementFromPoint(e.clientX,e.clientY)!==canvas){resetGesture();return;}
    pointer=null;
    const run=second(e,e.timeStamp);
    const tile=run?last.tile:targetAt(state,e.clientX,e.clientY);
    if(!tile)return;
    last=run?null:{tile,x:e.clientX,y:e.clientY,time:e.timeStamp,type:e.pointerType};
    start(state,tile,!!run);
    trackHover(e);
  },true);
  // A resize invalidates a hold/pending press, but an already committed
  // ordinary route remains valid because its destination is in world space.
  addEventListener('resize',interruptPointer);
  new ResizeObserver(interruptPointer).observe(canvas);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){active.clear();cancel();}
  });
  addEventListener('blur',()=>{active.clear();cancel();});
  addEventListener('pagehide',()=>{active.clear();cancel();});
  function paint(map){
    refreshHover();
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
    ctx.strokeStyle=plan.nearby?'#eda677':plan.interaction?'#a5e7dc':plan.entrance?'#b6d9ff':'#ffe69f';ctx.stroke();
    ctx.restore();
  }
  return {advance,cancel,paint,get active(){return !!request||!!pointer?.continuous;}};
}
