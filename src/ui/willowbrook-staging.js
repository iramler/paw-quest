import {currentDialoguePage} from '../data/dialogue.js';
import {enhancementCue} from '../data/stat-enhancements.js';
import {haloBush} from '../data/willowbrook.js';
import {directions} from '../engine/exploration.js';

// Short strolls within each resident's reserved tile. The interaction and
// collision anchors stay fixed, including when the player saves or loads.
const strolls = {
  thimble: ['right', 6500, 250],
  pebble: ['left', 8400, 2500],
  hazel: ['right', 7500, 4200],
  finn: ['up', 6200, 850],
  poppy: ['right', 7100, 3600],
  moss: ['left', 8300, 5500],
  eugene: ['down', 7800, 1100],
  mother: ['right', 7700, 3100],
  father: ['down', 7300, 700],
  elder: ['right', 8200, 4600],
};
const workRoutines={
  'beaver-a':['up',11800,400,2200],
  'beaver-b':['right',13900,4400,2400],
  robert:['right',13800,-350,2200],
  henry:['up',15200,-1050,2900],
  george:['down',16600,-1700,3200],
  martha:['up',18200,-2350,2200],
};
const stride = 500;
const pause = 1450;
const opposite = {left:'right',right:'left',up:'down',down:'up'};
const lerp = (a,b,t)=>a+(b-a)*t;

export function advanceAmbient(elapsed, delta, scene, state) {
  if (scene!=='play' || !state || state.dialogue || state.chapterTitle || state.scriptedEvent) return elapsed;
  return elapsed + Math.min(delta,50);
}

export function residentPose(npc, elapsed, active, reduced=false) {
  const routine=npc.kind==='npc'&&workRoutines[npc.id];
  if(routine&&reduced)return npc;
  const stroll=routine||strolls[npc.id];
  if (!stroll) return npc;
  const [direction,period,offset,rest=pause]=stroll;
  const phase=(elapsed+offset+period)%period;
  const [dx,dy]=directions[direction];
  const returnAt=stride+rest;
  const distance=(routine ? .42 : .34)*Math.max(0,Math.min(phase/stride,1,(returnAt+stride-phase)/stride));
  const outbound=phase<stride, inbound=phase>=returnAt&&phase<returnAt+stride;
  const facing=outbound ? direction : inbound ? opposite[direction] : routine&&phase<returnAt ? direction : npc.facing;
  return {...npc,x:npc.x+dx*distance,y:npc.y+dy*distance,
    facing,moving:active&&(outbound||inbound),walkElapsed:inbound?phase-returnAt:phase};
}

const compassScenes=new Set(['purification','recovery-checkpoint','recovery-finished','chapter-finish','wake']);
const compassEffects=new Set(['ending-fade','cave-cry-check','cave-cry-forward','captive-wibble','angel-joins']);

export function explorationCompassVisible(enabled,scene,state,cutaway=false) {
  if(!enabled||scene!=='play'||!state||state.chapterTitle||state.scriptedEvent||cutaway)return false;
  const effect=currentDialoguePage(state.dialogue)?.[2];
  return !compassScenes.has(state.dialogue?.next)&&!compassEffects.has(effect)&&!enhancementCue(effect);
}

const west = {x:haloBush.x-1.37,y:haloBush.y+.28};
export function discoveryPose(player, effect, approaching, beat) {
  if (!approaching) {
    const emerging=effect==='emerge';
    return {...west,
      x:emerging?lerp(haloBush.x-1.16,west.x,beat):west.x,
      y:west.y-(effect==='flutter'?Math.sin(beat*Math.PI)*.35:0),
      facing:emerging&&beat<1?'left':'down'};
  }
  const beside=player.x===haloBush.x-1 || player.y===haloBush.y+1 ? {x:player.x-.48,y:player.y}
    : {x:player.x,y:player.y+.55};
  const route=[west];
  // If Lyra approached from the east, circle the bush along the path.
  if (player.y===haloBush.y+1 || player.x>haloBush.x) route.push({x:west.x,y:haloBush.y+1});
  if (player.x>haloBush.x && player.y!==haloBush.y+1) route.push({x:player.x,y:haloBush.y+1});
  route.push(beside);
  const progress=effect==='approach'?beat:1;
  const index=Math.min(Math.floor(progress*(route.length-1)),route.length-2);
  const [from,to]=route.slice(index,index+2);
  const t=progress*(route.length-1)-index;
  const dx=to.x-from.x,dy=to.y-from.y;
  return {x:lerp(from.x,to.x,t),y:lerp(from.y,to.y,t),
    facing:Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up'};
}
