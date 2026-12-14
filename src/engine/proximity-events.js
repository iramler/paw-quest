import {planScriptedMovement,scriptedStep} from './scripted-movement.js';

import {elevationAt} from './elevation.js';

const contains=(tiles,state,map)=>tiles.some(([x,y,level])=>state.x===x&&state.y===y&&
  (level===undefined||level===elevationAt(map,x,y)));
const locked=state=>state.scriptedEvent||state.dialogue||state.chapterTitle||state.startGaunt;

export function eligibleEventVariant(state,event) {
  return event?.variants.find(candidate=>
    (!candidate.completionFlag||!state.woodland?.flags.includes(candidate.completionFlag))&&candidate.eligible(state));
}

export function startExplorationEvent(state,map,event,entry) {
  if(locked(state))return state;
  const variant=eligibleEventVariant(state,event);
  if(!variant)return state;
  const steps=planScriptedMovement(state,map,variant.plan?.(state,map,entry)??variant.staging??[]);
  if(!steps)return state;
  return {...state,scriptedEvent:{id:event.id,scene:variant.id,mapId:state.mapId,steps,index:0,stepMs:variant.stepMs}};
}

export function enterProximityEvent(before,state,map) {
  if(locked(before)||locked(state)||before.mapId!==state.mapId||before.steps===state.steps)return state;
  for(const event of map.events??[]){
    if(event.activation!=='on-enter'||contains(event.tiles,before,map)||!contains(event.tiles,state,map))continue;
    const started=startExplorationEvent(state,map,event,before);
    if(started!==state)return started;
  }
  return state;
}

// Advance at most one cardinal step. Finish on a separate tick so the
// renderer can show the last step before opening dialogue.
export function advanceExplorationEvent(state,map) {
  const {scriptedEvent:running,...stable}=state;
  if(!running)return state;
  const event=map.events?.find(event=>event.id===running.id);
  const variant=eligibleEventVariant(stable,event);
  if(variant?.id!==running.scene||state.mapId!==running.mapId||locked(stable))return stable;
  if(running.index===running.steps.length){
    return {...stable,dialogue:{
      lines:typeof variant.lines==='function'?variant.lines(stable):variant.lines,page:0,next:variant.next??null,
      woodlandFlags:variant.completionFlag?[variant.completionFlag]:[],
      ...(variant.stateOnComplete?{stateOnComplete:variant.stateOnComplete}:{}),
    }};
  }
  const next=scriptedStep(stable,map,running.steps[running.index]);
  return next?{...next,scriptedEvent:{...running,index:running.index+1}}:stable;
}
