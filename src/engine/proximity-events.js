import {planScriptedMovement,scriptedStep} from './scripted-movement.js';

const contains=(tiles,state)=>tiles.some(([x,y])=>state.x===x&&state.y===y);
const locked=state=>state.scriptedEvent||state.dialogue||state.chapterTitle||state.startGaunt;

export function eligibleEventVariant(state,event) {
  return event?.variants.find(candidate=>
    (!candidate.completionFlag||!state.woodland?.flags.includes(candidate.completionFlag))&&candidate.eligible(state));
}

export function startExplorationEvent(state,map,event) {
  if(locked(state))return state;
  const variant=eligibleEventVariant(state,event);
  if(!variant)return state;
  const steps=planScriptedMovement(state,map,variant.staging??[]);
  if(!steps)return state;
  return {...state,scriptedEvent:{id:event.id,scene:variant.id,mapId:state.mapId,steps,index:0}};
}

export function enterProximityEvent(before,state,map) {
  if(locked(before)||locked(state)||before.mapId!==state.mapId||before.steps===state.steps)return state;
  for(const event of map.events??[]){
    if(event.activation!=='on-enter'||contains(event.tiles,before)||!contains(event.tiles,state))continue;
    const started=startExplorationEvent(state,map,event);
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
  const variant=event?.variants.find(variant=>variant.id===running.scene);
  if(!variant||state.mapId!==running.mapId||!variant.eligible(stable)||locked(stable))return stable;
  if(running.index===running.steps.length){
    return {...stable,dialogue:{
      lines:variant.lines,page:0,next:null,
      woodlandFlags:variant.completionFlag?[variant.completionFlag]:[],
    }};
  }
  const next=scriptedStep(stable,map,running.steps[running.index]);
  return next?{...next,scriptedEvent:{...running,index:running.index+1}}:stable;
}
