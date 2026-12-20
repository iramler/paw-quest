import {canStep,directions,walkable} from './exploration.js';

const key=(x,y)=>x+','+y;

// A* searches a snapshot of the active map. Goals can be an exact tile or
// several legal approach tiles for an object. The caller may rule out
// transitions or supply additional dynamic obstacles.
export function findRoute(map,start,destinations,options) {
  return routeSearch(map,start,destinations,options).next().value;
}

// The synchronous API never yields. Interactive callers may opt into
// resumable slices without changing costs, goals or tie breaking.
export function* routeSearch(map,start,destinations,{blocked=()=>false}={},sliceMs=Infinity) {
  let deadline=sliceMs===Infinity?Infinity:performance.now()+sliceMs;
  let expanded=0;
  const canEnter=(x,y)=>walkable(map,x,y)&&!blocked(x,y);
  const goals=destinations.filter(([x,y])=>canEnter(x,y));
  if(!walkable(map,start.x,start.y)||!goals.length)return null;
  const goalKeys=new Set(goals.map(([x,y])=>key(x,y)));
  const distance=(x,y)=>Math.min(...goals.map(([gx,gy])=>Math.abs(x-gx)+Math.abs(y-gy)));
  const first={x:start.x,y:start.y,cost:0,estimate:distance(start.x,start.y)};
  const open=[first], costs=new Map([[key(first.x,first.y),0]]);
  while(open.length){
    if(sliceMs!==Infinity&&++expanded%32===0&&performance.now()>=deadline){
      yield;
      deadline=performance.now()+sliceMs;
    }
    // Stable sorting and the fixed direction order break equal-cost ties.
    open.sort((a,b)=>a.cost+a.estimate-b.cost-b.estimate||a.estimate-b.estimate);
    const node=open.shift();
    const {x,y,cost}=node;
    if(cost!==costs.get(key(x,y)))continue;
    if(goalKeys.has(key(x,y))){
      const route=[];
      for(let point=node;point.parent;point=point.parent)route.push(point.direction);
      return route.reverse();
    }
    for(const [direction,[dx,dy]] of Object.entries(directions)){
      const nx=x+dx, ny=y+dy, next=key(nx,ny);
      if(!canStep(map,node,nx,ny)||blocked(nx,ny)||cost+1>=(costs.get(next)??Infinity))continue;
      costs.set(next,cost+1);
      open.push({x:nx,y:ny,cost:cost+1,estimate:distance(nx,ny),direction,parent:node});
    }
  }
  return null;
}
