import {caveMaps,gauntRoomMap,redesignedCaveArrival,redesignedCaveId} from '../data/gaunt-cave.js';
import {caveAreaAt,redesignedSpringCheckpoint} from '../data/gaunt-cave-redesign.js';
import {walkable} from './exploration.js';

const legacyAnchors={
  cave_outer:redesignedCaveArrival,
  cave_central:[15,22],
  cave_treasure_room:[15,22],
  cave_deep:[18,16],
  cave_recovery:[6,16],
  gaunt_room:[18,14],
};

function legacyCavePosition(state,strict=false) {
  const {mapId,x,y}=state;
  const map=mapId==='gaunt_room'?gauntRoomMap(state):caveMaps[mapId];
  const tile=map.tiles[y]?.[x];
  if(!Number.isInteger(x)||!Number.isInteger(y)||!tile)return false;
  return !strict||tile!=='d'&&walkable(map,x,y);
}

// Phase 3 used six separate maps. The old cave's encounter progress is local
// to those maps, so it is discarded while the random stream itself is kept.
export function migrateCaveSave(state,{battleContinuation=false}={}) {
  let next=state;
  if(Object.hasOwn(legacyAnchors,state.mapId)){
    if(!legacyCavePosition(state,battleContinuation))throw new Error('Invalid legacy cave position.');
    if(!state.encounter||state.encounter.zone!==caveMaps[state.mapId].zone){
      throw new Error('Invalid legacy cave encounter progress.');
    }
    let landing=legacyAnchors[state.mapId];
    if(state.mapId==='gaunt_room'){
      if(state.radiantUnlocked||battleContinuation)landing=[18,6];
      else if(state.gauntAttempted)landing=[18,11];
    }
    const [x,y]=landing;
    next=relocate({...state,encounter:{...state.encounter,steps:0,threshold:null}},x,y);
    delete next.encounter.deferred;
    delete next.encounter.trailQuarter;
  }
  if(Object.hasOwn(legacyAnchors,next.checkpoint?.mapId)){
    const {mapId}=next.checkpoint;
    if(mapId!=='cave_recovery'||!legacyCavePosition(next.checkpoint,true)){
      throw new Error('Invalid legacy cave checkpoint.');
    }
    next={...next,checkpoint:{...redesignedSpringCheckpoint}};
  }
  if(next.mapId===redesignedCaveId&&!next.radiantUnlocked&&!battleContinuation&&caveAreaAt(next.x,next.y)==='B'){
    // Autosave at battle start remains a retry point outside the trigger.
    next=relocate(next,18,11);
  }
  if(next.shrineSceneThisVisit!==undefined&&
    (next.shrineSceneThisVisit!==true||next.mapId!==redesignedCaveId||caveAreaAt(next.x,next.y)!=='S')){
    throw new Error('Invalid shrine visit state.');
  }
  return next;
}

function relocate(state,x,y) {
  const {elevation,...levelGround}=state;
  return {...levelGround,mapId:redesignedCaveId,x,y,facing:'up',
    followers:Array.isArray(state.followers)?state.followers.map(({id})=>({id,x,y})):state.followers};
}
