import {elevationEdge,placeAt,sameElevation} from './elevation.js';

export const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
// Cardinal directions remain the only legal facing and interaction values.
export const travelDirections={...directions,upLeft:[-1,-1],upRight:[1,-1],downLeft:[-1,1],downRight:[1,1]};
export const travelDistance=dir=>directions[dir]?1:Math.SQRT2;
export function combineDirections(a,b){
  const [x,y]=directions[a]??[], [u,v]=directions[b]??[];
  if(!(x+u)||!(y+v))return b;
  return (y+v<0?'up':'down')+(x+u<0?'Left':'Right');
}

export function walkable(map,x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&y<map.tiles.length&&x<map.tiles[y].length&&'.gd'.includes(map.tiles[y][x])&&!map.npcs.some(n=>n.x===x&&n.y===y);}

export function canStep(map,from,x,y) {
  return Math.abs(from.x-x)+Math.abs(from.y-y)===1&&walkable(map,x,y)&&elevationEdge(map,from,{x,y});
}

// Both possible routes around a corner must be legal, including slope edges.
// Approach doors along a cardinal lane so no exit or locked gate is skipped.
export function canTravel(map,from,x,y,blocked){
  if(Math.abs(x-from.x)!==1||Math.abs(y-from.y)!==1)return canStep(map,from,x,y);
  const a={x,y:from.y}, b={x:from.x,y};
  // The brook route includes a horizontal-only scripted crossing.
  // Likewise, never bypass an on-enter tile by clipping its corner.
  const corner=(u,v)=>(u===a.x&&v===a.y)||(u===b.x&&v===b.y);
  if(map.terrain&&!map.secondaryTrails&&[from,a,b,{x,y}].some(p=>map.terrain[p.y]?.[p.x]==='s'))return false;
  if(map.boundaries?.some(p=>corner(p.x,p.y)||(p.x===x&&p.y===y))||
     map.events?.some(e=>e.activation==='on-enter'&&e.tiles.some(([u,v])=>corner(u,v))))return false;
  if(blocked?.(a.x,a.y)||blocked?.(b.x,b.y)||
      map.doors?.some(d=>(d.x===x&&d.y===y)||(d.x===a.x&&d.y===a.y)||(d.x===b.x&&d.y===b.y)))return false;
  return canStep(map,from,a.x,a.y)&&canStep(map,from,b.x,b.y)&&
    canStep(map,a,x,y)&&canStep(map,b,x,y);
}

export function startExploration(maps,mapId,x,y) {
  const map=maps[mapId];
  if(!walkable(map,x,y))throw Error('Invalid spawn');
  return placeAt(map,{mapId,facing:'down',followers:[],steps:0,dialogue:null},x,y);
}

export function step(state,dir,maps) {
  if(state.dialogue||!travelDirections[dir])return state;
  const [dx,dy]=travelDirections[dir], x=state.x+dx, y=state.y+dy, map=maps[state.mapId];
  const facing=directions[dir]?dir:dx<0?'left':'right';
  if(!canTravel(map,state,x,y))return {...state,facing};
  const next={...state,facing,steps:state.steps+1};
  const door=map.doors.find(d=>d.x===x&&d.y===y);
  if(door){
    const destination=maps[door.map];
    if(!walkable(destination,door.toX,door.toY))throw Error('Invalid door destination');
    return placeAt(destination,{...next,facing:door.facing??facing,mapId:door.map,
      followers:state.followers.map(f=>placeAt(destination,f,door.toX,door.toY))},door.toX,door.toY);
  }
  const followers=state.followers.map((f,i)=>{
    const leader=i?state.followers[i-1]:state;
    if(map.elevations&&!canTravel(map,f,leader.x,leader.y))return f;
    return placeAt(map,f,leader.x,leader.y);
  });
  return placeAt(map,{...next,followers},x,y);
}

export function interact(state,maps){
  if(state.dialogue)return {...state,dialogue:null};
  const [dx,dy]=directions[state.facing],map=maps[state.mapId], x=state.x+dx,y=state.y+dy;
  const npc=sameElevation(map,state.x,state.y,x,y)&&map.npcs.find(n=>n.x===x&&n.y===y);
  return npc?{...state,dialogue:{name:npc.name,text:npc.text}}:state;
}
export function recruit(state,id){return state.followers.some(f=>f.id===id)?state:{...state,followers:[...state.followers,{id,x:state.x,y:state.y,...(state.elevation===undefined?{}:{elevation:state.elevation})}]};}
export function camera(map,x,y,w,h){const mw=map.tiles[0].length,mh=map.tiles.length;return {x:mw<=w?(mw-w)/2:Math.max(0,Math.min(mw-w,x-w/2+.5)),y:mh<=h?(mh-h)/2:Math.max(0,Math.min(mh-h,y-h/2+.5))};}
