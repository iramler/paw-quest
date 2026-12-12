import {validSavedElevation} from './elevation.js';
import {walkable} from './exploration.js';

const isResident=point=>!point.object&&!point.guard;

export function mapWithNpcPositions(state,map) {
  const positions=state.npcPositions?.[state.mapId];
  if(!positions)return map;
  return {...map,npcs:map.npcs.map(npc=>isResident(npc)&&Object.hasOwn(positions,npc.id)?
    {...npc,...positions[npc.id]}:npc)};
}

export function validateNpcPositions(state,maps) {
  if(state.npcPositions===undefined)return;
  const isRecord=value=>value&&typeof value==='object'&&!Array.isArray(value);
  if(!isRecord(state.npcPositions))throw new Error('Invalid NPC positions.');
  for(const [mapId,positions] of Object.entries(state.npcPositions)){
    const map=Object.hasOwn(maps,mapId)&&maps[mapId];
    if(!(map?.redesign||map?.scriptedResidents)||!isRecord(positions))throw new Error('Invalid NPC positions.');
    const active=mapWithNpcPositions({...state,mapId},map);
    for(const [id,position] of Object.entries(positions)){
      if(!isRecord(position)||Object.keys(position).some(key=>!['x','y','elevation'].includes(key))||
        !map.npcs.some(npc=>npc.id===id&&isResident(npc))||!validSavedElevation(map,position)||
        !walkable({...active,npcs:active.npcs.filter(npc=>npc.id!==id)},position.x,position.y)){
        throw new Error('Invalid NPC positions.');
      }
    }
  }
}
