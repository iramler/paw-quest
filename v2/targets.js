// Pointer-only entrance resolution. Never change the engine's door tiles.
import {woodlandVillageDepartures} from '../src/data/woodland-phase1.js';
import {woodlandOpen} from '../src/data/willowbrook.js';
import {openRockyCave} from '../src/engine/woodland-phase1.js';

const at=(p,x,y)=>p.x===x&&p.y===y;
const within=(p,x0,y0,x1,y1)=>p.x>=x0&&p.x<=x1&&p.y>=y0&&p.y<=y1;
const group=d=>d.id??d.map;
export function exitsFor(state,map) {
  return state.mapId==='village'&&woodlandOpen(state)
    ?map.doors.concat(woodlandVillageDepartures):map.doors;
}

// Interior spaces in Gaunt's cave form a single continuous map. Only its
// actual exterior exit is a door; area changes and scripted events stay
// completely under walkVillage's control.
export function entranceTarget(state,map,tile,exits=exitsFor(state,map)){
  const exact=exits.find(d=>at(d,tile.x,tile.y));
  if(exact)return [exact];
  if(map.npcs.some(n=>at(n,tile.x,tile.y)||n.footprint?.some(([x,y])=>at(tile,x,y)))||
    map.inspections?.some(n=>at(n,tile.x,tile.y)||n.footprint?.some(([x,y])=>at(tile,x,y))))return [];
  // The rendered village facades extend upward from the one-cell door.
  // Do not capture the walkable path in front of either house.
  if(state.mapId==='village'){
    if(within(tile,19,5,21,7))return exits.filter(d=>d.map==='home');
    if(within(tile,36,5,38,7))return exits.filter(d=>d.map==='elder');
    if(within(tile,46,13,47,16)&&!'.gd'.includes(map.tiles[tile.y]?.[tile.x]??'#'))
      return exits.filter(d=>d.id==='T1');
    return [];
  }
  if(state.mapId==='rocky_foothills'&&within(tile,35,25,38,28)&&
      !'.gd'.includes(map.tiles[tile.y]?.[tile.x]??'#'))
    return exits.filter(d=>d.id==='T11');
  // Actual edge apertures: only blocked boundary flanks (or one cell
  // beyond the edge), never the ordinary walkable approach to the trail.
  // Multiple lanes of the same aperture share the legal goals.
  const w=map.tiles[0].length,h=map.tiles.length;
  if('.gd'.includes(map.tiles[tile.y]?.[tile.x]??'#'))return [];
  const candidates=exits.filter(d=>
    (d.x===0&&tile.x>=-1&&tile.x<=0&&Math.abs(tile.y-d.y)<=1)||
    (d.x===w-1&&tile.x>=w-1&&tile.x<=w&&Math.abs(tile.y-d.y)<=1)||
    (d.y===0&&tile.y>=-1&&tile.y<=0&&Math.abs(tile.x-d.x)<=1)||
    (d.y===h-1&&tile.y>=h-1&&tile.y<=h&&Math.abs(tile.x-d.x)<=1));
  const groups=new Set(candidates.map(group));
  return groups.size===1?exits.filter(d=>group(d)===group(candidates[0])):[];
}

export function isOpenEntrance(state,doors){
  return doors.length>0&&!(state.mapId==='rocky_foothills'&&doors.some(d=>d.id==='T11')&&!openRockyCave(state));
}
