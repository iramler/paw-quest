import {canStep,directions,step} from './exploration.js';
import {placeAt} from './elevation.js';
import {mapWithNpcPositions} from './npc-positions.js';
import {findRoute} from './pathfinding.js';

const followerFor=(state,id)=>state.followers.find(follower=>follower.id===id);
const residentFor=(map,id)=>map.npcs.find(npc=>npc.id===id&&!npc.object&&!npc.guard);
const position=(state,map,actor)=>actor==='lyra'?state:followerFor(state,actor)??residentFor(map,actor);
const residentsRoute=(state,x,y)=>[state,...state.followers].some(actor=>actor.x===x&&actor.y===y);
const isExit=(map,x,y)=>[...map.doors,...(map.boundaries??[])].some(exit=>exit.x===x&&exit.y===y);

// Scripted routes are confined to one map and do not use player travel
// hooks. Player-directed routes can feed the same A* directions into normal
// exploration instead, retaining transition, encounter and event handling.
export function scriptedStep(state,map,{actor,direction,follow}) {
  map=mapWithNpcPositions(state,map);
  const current=position(state,map,actor);
  const delta=directions[direction];
  if(!current||!delta||state.dialogue||state.chapterTitle)return null;
  const x=current.x+delta[0],y=current.y+delta[1];
  if(!canStep(map,current,x,y)||isExit(map,x,y))return null;
  if(actor==='lyra'){
    const moved=step(state,direction,{[state.mapId]:map});
    return follow?moved:{...moved,followers:state.followers};
  }
  if(followerFor(state,actor)){
    return {...state,followers:state.followers.map(follower=>
      follower.id===actor?placeAt(map,follower,x,y):follower)};
  }
  if(residentsRoute(state,x,y))return null;
  return {...state,npcPositions:{...state.npcPositions,[state.mapId]:{
    ...state.npcPositions?.[state.mapId],[actor]:placeAt(map,{},x,y),
  }}};

}

export function planScriptedMovement(state,map,staging) {
  let current=state;
  const steps=[];
  for(const {actor,to,follow=false} of staging){
    const active=mapWithNpcPositions(current,map);
    const start=position(current,active,actor);
    if(!start)return null;
    const resident=!!residentFor(active,actor);
    const routing=resident?{...active,npcs:active.npcs.filter(npc=>npc.id!==actor)}:active;
    const route=findRoute(routing,start,[to],{blocked:(x,y)=>isExit(active,x,y)||resident&&residentsRoute(current,x,y)});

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
