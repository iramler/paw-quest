import {elevationEdge} from '../engine/elevation.js';

const isTrail=tile=>'p=s'.includes(tile??'#');
export function boundaryTrailSegments(map) {
  const width=map.terrain[0].length, height=map.terrain.length;
  return map.doors.flatMap(({x,y,lane})=>{
    if(lane)return [];
    if(!isTrail(map.terrain[y]?.[x]))return [];
    const dx=x===0?-1:x===width-1?1:0;
    const dy=y===0?-1:y===height-1?1:0;
    if(!dx&&!dy)return [];
    // Track only continuous inboard dirt lanes. A side trail that turns
    // into the approach contributes no additional exit tile.
    const lanes=[0];
    for(const side of [-1,1]){
      for(let offset=side;Math.abs(offset)<=2;offset+=side){
        const lx=x-dy*offset,ly=y+dx*offset;
        const near={x:lx-dx,y:ly-dy}, far={x:lx-2*dx,y:ly-2*dy};
        if(map.terrain[near.y]?.[near.x]!=='p'||map.terrain[far.y]?.[far.x]!=='p'||
          !['.','g'].includes(map.tiles[near.y]?.[near.x])||!['.','g'].includes(map.tiles[far.y]?.[far.x])||
          map.npcs.some(point=>point.x===near.x&&point.y===near.y)||!elevationEdge(map,far,near))break;
        lanes.push(offset);
      }
    }
    return [{x,y,dx,dy,lanes}];
  });
}

// The authored Willowbrook road has two traversable rows at its Buck gate.
// Represent its existing off-edge connection alongside the woodland lanes.
export const villageTrailGate={x:46,y:14,dx:1,dy:0,lanes:[0,1]};

const offset=({x,y,dx,dy},lane)=>[x-dy*lane,y+dx*lane];
const inward=({dx,dy})=>dx===1?'left':dx===-1?'right':dy===1?'up':'down';
const nearestLane=(lanes,wanted)=>lanes.reduce((best,lane)=>
  Math.abs(lane-wanted)<Math.abs(best-wanted)?lane:best);

export function connectWoodlandTrailWidths(maps,entranceId) {
  const openings=Object.fromEntries(Object.entries(maps).map(([id,map])=>[id,
    new Map(boundaryTrailSegments(map).map(segment=>[map.doors.find(door=>
      door.x===segment.x&&door.y===segment.y).id,segment]))]));
  const result={};
  for(const [id,map] of Object.entries(maps)){
    const tiles=[...map.tiles], safeEdges=new Set();
    const doors=map.doors.flatMap(door=>{
      const opening=openings[id].get(door.id);
      const receiver=openings[door.map]?.get(door.id)??(door.map==='village'?villageTrailGate:null);
      if(!opening||!receiver||opening.lanes.length===1&&receiver.lanes.length===1)return [door];
      return opening.lanes.map(lane=>{
        const [x,y]=offset(opening,lane);
        const landing=nearestLane(receiver.lanes,-lane);
        const [toX,toY]=offset({...receiver,x:door.toX,y:door.toY},landing);
        if(lane!==0){
          const row=tiles[y];
          tiles[y]=row.slice(0,x)+'d'+row.slice(x+1);
          if(map.safe(x-opening.dx,y-opening.dy))safeEdges.add(x+','+y);
        }
        return {...door,x,y,toX,toY,facing:inward(receiver),...(lane?{lane}:{})};
      });
    });
    result[id]={...map,tiles,doors,safe:(x,y)=>map.safe(x,y)||safeEdges.has(x+','+y)};
  }
  const entry=openings[entranceId].get('T1');
  const villageDepartures=villageTrailGate.lanes.map(lane=>{
    const [x,y]=offset(villageTrailGate,lane);
    const [toX,toY]=offset({...entry,x:entry.x-entry.dx,y:entry.y-entry.dy},
      nearestLane(entry.lanes,-lane));
    return {id:'T1',x,y,map:entranceId,toX,toY,facing:inward(entry),...(lane?{lane}:{})};
  });
  return {maps:result,villageDepartures};
}
