import {maps} from './willowbrook.js';
import {caveMaps} from './gaunt-cave.js';
import {beetleGuard,phaseOneMaps,rockyFoothillsId,woodlandEdition} from './woodland-phase1.js';

const redesignedMaps={
  home:maps.home,
  elder:maps.elder,
  village:{...maps.village,name:'Willowbrook Village',redesignVillage:true},
  ...phaseOneMaps,
  ...caveMaps,
  cave_outer:{...caveMaps.cave_outer,doors:caveMaps.cave_outer.doors.map(door=>
    door.map==='foothills'?{...door,map:rockyFoothillsId,toX:36,toY:28}:door)},

};

export function mapsForEdition(edition) {
  return edition===woodlandEdition?redesignedMaps:maps;
}

export function progressionKey(slot,{edition,development=false,visual=false,visit=false}={}) {
  const namespace=edition===woodlandEdition?'paw-quest.chapter1.':
    visual?'paw-quest.visual.'+(visit?'visit.':''):'paw-quest.';
  return namespace+(!visual&&development?'dev.':'')+'save.'+slot;
}

export function saveEditionMatches(actual,expected) {
  return actual===expected&&(actual===undefined||actual===woodlandEdition);
}

export function dataForEdition(data,edition) {
  if(edition!==woodlandEdition)return data;
  const {green_slime,amber_slime}=data.enemies;
  const green={...green_slime,name:'Green Wibble'};
  const amber={...amber_slime,name:'Amber Wibble',description:amber_slime.description.replace('slimes','Wibbles')};
  const nest=phaseOneMaps[rockyFoothillsId].npcs.find(point=>point.id===beetleGuard);
  return {...data,encounters:{...data.encounters,[beetleGuard]:{enemies:nest.enemies,scripted:true}},
    enemies:{...data.enemies,green_slime:green,amber_slime:amber}};
}
