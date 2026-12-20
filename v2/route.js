import {directions,walkable} from '../src/engine/exploration.js';
import {routeSearch} from '../src/engine/pathfinding.js';
import {findTarget,mapForState} from '../src/engine/willowbrook.js';
import {entranceTarget,exitsFor} from './targets.js';
import {eligibleEventVariant} from '../src/engine/proximity-events.js';
import {canCollectSpiritstone,openRockyCave} from '../src/engine/woodland-phase1.js';

const neighbors=Object.entries(directions);
const at=(point,x,y)=>point.x===x&&point.y===y;
const key=(x,y)=>x+','+y;

function adjacent(state,maps,map,tile){
  const choices=[];
  for(const [facing,[dx,dy]] of neighbors){
    const x=tile.x-dx,y=tile.y-dy;
    if(!walkable(map,x,y))continue;
    const target=findTarget({...state,x,y,facing},maps);
    if(!target?.id||map.scenes?.includes(target))continue;
    if(target.kind==='clearing'&&!at(target,tile.x,tile.y))continue;
    choices.push({x,y,facing,id:target.id});
  }
  return choices;
}

function approaches(state,maps,map,tile){
  // A tap inside a multi-tile object may have no walkable neighbor.
  // Ask the engine about all exposed edges of that same object.
  const object=map.npcs.find(n=>n.footprint?.some(([x,y])=>at(tile,x,y)))
    ??map.inspections?.find(n=>n.footprint?.some(([x,y])=>at(tile,x,y)));
  if(!object)return adjacent(state,maps,map,tile);
  return object.footprint.flatMap(([x,y])=>adjacent(state,maps,map,{x,y}))
    .filter(choice=>choice.id===object.id);
}

// The click planner and hover classifier share exactly the same target
// geometry (including multi-cell objects and authored entrance apertures).
function resolvePointerTarget(state,maps,tile,{groundOnly=false}={}){
  const map=mapForState(state,maps);
  const exits=exitsFor(state,map);
  const doors=entranceTarget(state,map,tile,exits);
  const choices=doors.length||groundOnly||!map.tiles[tile.y]?.[tile.x]?[]:approaches(state,maps,map,tile);
  return {map,exits,doors,choices};
}

// No route searches and no interaction dispatch on hover. A legal local
// approach is sufficient; barriers elsewhere on the map can still block it.
// Clicks can retain the engine's existing locked-target feedback.
export function interactiveTargetAt(state,maps,tile){
  const {map,doors,choices}=resolvePointerTarget(state,maps,tile);
  if(doors.length)return doors.some(d=>d.id!=='T11'||openRockyCave(state));
  return choices.some(({id})=>{
    if(id==='bush')return state.quest==='tipped';
    if(id==='spiritstone')return canCollectSpiritstone(state);
    if(id==='cave_entrance')return openRockyCave(state);
    if(state.woodland?.harvested?.includes(id))return false;
    if(map.boundaries?.some(b=>b.id===id))return false;
    return true;
  });
}

// A route is only a sequence of requests. Never assign a position or
// dispatch an event here. walkVillage remains responsible for each step.
export function* planRoute(state,maps,tile,sliceMs=2,{groundOnly=false}={}){
  const {map,exits,doors,choices}=resolvePointerTarget(state,maps,tile,{groundOnly});
  const door=doors.length>0;
  if(!door&&!map.tiles[tile.y]?.[tile.x])return null;
  const avoid=new Set(exits.map(d=>key(d.x,d.y)));
  for(const event of map.events??[]){
    if(event.activation!=='on-enter'||!eligibleEventVariant(state,event))continue;
    if(event.tiles.some(([x,y])=>at(tile,x,y)||at(state,x,y)||choices.some(p=>at(p,x,y))))continue;
    for(const [x,y] of event.tiles)avoid.add(key(x,y));
  }
  const blocked=(x,y)=>avoid.has(key(x,y))&&!doors.some(d=>at(d,x,y));
  const goals=door?doors.map(d=>[d.x,d.y]):choices.length?choices.map(p=>[p.x,p.y]):[[tile.x,tile.y]];
  let steps=yield* routeSearch(map,state,goals,{blocked},sliceMs);
  let nearby=false;
  if(!steps&&!door&&!choices.length){
    // Restrict fallback to local ground, never a different interaction or exit.
    for(let radius=1;radius<=2&&!steps;radius++){
      const alternatives=[];
      for(let dx=-radius;dx<=radius;dx++)for(let dy=-radius;dy<=radius;dy++){
        if(Math.abs(dx)+Math.abs(dy)===radius)alternatives.push([tile.x+dx,tile.y+dy]);
      }
      steps=yield* routeSearch(map,state,alternatives,{blocked},sliceMs);
    }
    nearby=true;
  }
  if(!steps)return null;
  let {x,y}=state;
  for(const dir of steps){x+=directions[dir][0];y+=directions[dir][1];}
  return {steps,x,y,nearby,entrance:door,interaction:choices.find(p=>at(p,x,y))};
}
