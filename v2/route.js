import {directions,walkable} from '../src/engine/exploration.js';
import {routeSearch} from '../src/engine/pathfinding.js';
import {findTarget,mapForState} from '../src/engine/willowbrook.js';
import {woodlandVillageDepartures} from '../src/data/woodland-phase1.js';
import {woodlandOpen} from '../src/data/willowbrook.js';
import {eligibleEventVariant} from '../src/engine/proximity-events.js';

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

// A route is only a sequence of requests. Never assign a position or
// dispatch an event here. walkVillage remains responsible for each step.
export function* planRoute(state,maps,tile,sliceMs=2){
  const map=mapForState(state,maps);
  if(!map.tiles[tile.y]?.[tile.x])return null;
  const exits=state.mapId==='village'&&woodlandOpen(state)?
    map.doors.concat(woodlandVillageDepartures):map.doors;
  const door=exits.some(d=>at(d,tile.x,tile.y));
  const choices=door?[]:approaches(state,maps,map,tile);
  const avoid=new Set(exits.map(d=>key(d.x,d.y)));
  for(const event of map.events??[]){
    if(event.activation!=='on-enter'||!eligibleEventVariant(state,event))continue;
    if(event.tiles.some(([x,y])=>at(tile,x,y)||at(state,x,y)||choices.some(p=>at(p,x,y))))continue;
    for(const [x,y] of event.tiles)avoid.add(key(x,y));
  }
  const blocked=(x,y)=>avoid.has(key(x,y))&&!(door&&at(tile,x,y));
  const goals=choices.length?choices.map(p=>[p.x,p.y]):[[tile.x,tile.y]];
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
  return {steps,x,y,nearby,interaction:choices.find(p=>at(p,x,y))};
}
