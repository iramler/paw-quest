import {elevationEdge,placeAt,sameElevation} from './elevation.js';

export const directions={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]};
export function walkable(map,x,y){return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&y<map.tiles.length&&x<map.tiles[y].length&&'.gd'.includes(map.tiles[y][x])&&!map.npcs.some(n=>n.x===x&&n.y===y);}

export function canStep(map,from,x,y) {
  return Math.abs(from.x-x)+Math.abs(from.y-y)===1&&walkable(map,x,y)&&elevationEdge(map,from,{x,y});
}

export function startExploration(maps,mapId,x,y) {
  const map=maps[mapId];
  if(!walkable(map,x,y))throw Error('Invalid spawn');
  return placeAt(map,{mapId,facing:'down',followers:[],steps:0,dialogue:null},x,y);
}

export function step(state,dir,maps) {
  if(state.dialogue||!directions[dir])return state;
  const [dx,dy]=directions[dir], x=state.x+dx, y=state.y+dy, map=maps[state.mapId];
  if(!canStep(map,state,x,y))return {...state,facing:dir};
  const next={...state,facing:dir,steps:state.steps+1};
  const door=map.doors.find(d=>d.x===x&&d.y===y);
  if(door){
    const destination=maps[door.map];
    if(!walkable(destination,door.toX,door.toY))throw Error('Invalid door destination');
    return placeAt(destination,{...next,facing:door.facing??dir,mapId:door.map,
      followers:state.followers.map(f=>placeAt(destination,f,door.toX,door.toY))},door.toX,door.toY);
  }
  const followers=state.followers.map((f,i)=>{
    const leader=i?state.followers[i-1]:state;
    if(map.elevations&&!canStep(map,f,leader.x,leader.y))return f;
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
