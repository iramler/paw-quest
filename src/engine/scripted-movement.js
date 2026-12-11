import {canStep,directions,step} from './exploration.js';
import {placeAt} from './elevation.js';
import {findRoute} from './pathfinding.js';

const position=(state,actor)=>actor==='lyra'?state:state.followers.find(follower=>follower.id===actor);
const isExit=(map,x,y)=>[...map.doors,...(map.boundaries??[])].some(exit=>exit.x===x&&exit.y===y);

// Scripted routes are confined to one map and do not use player travel
// hooks. Player-directed routes can feed the same A* directions into normal
// exploration instead, retaining transition, encounter and event handling.
export function scriptedStep(state,map,{actor,direction,follow}) {
  const current=position(state,actor);
  const delta=directions[direction];
  if(!current||!delta||state.dialogue||state.chapterTitle)return null;
  const x=current.x+delta[0],y=current.y+delta[1];
  if(!canStep(map,current,x,y)||isExit(map,x,y))return null;
  if(actor==='lyra'){
    const moved=step(state,direction,{[state.mapId]:map});
    return follow?moved:{...moved,followers:state.followers};
  }
  return {...state,followers:state.followers.map(follower=>
    follower.id===actor?placeAt(map,follower,x,y):follower)};
}

export function planScriptedMovement(state,map,staging) {
  let current=state;
  const steps=[];
  for(const {actor,to,follow=false} of staging){
    const start=position(current,actor);
    if(!start)return null;
    const route=findRoute(map,start,[to],{blocked:(x,y)=>isExit(map,x,y)});
    if(!route)return null;
    for(const direction of route){
      const instruction={actor,direction,follow};
      current=scriptedStep(current,map,instruction);
      if(!current)return null;
      steps.push(instruction);
    }
  }
  return steps;
}
