import {buckSparring,laterSwordSkills} from './buck-sparring.js';
import {redesignedCottage,redesignedHome,redesignedVillage} from './willowbrook-remediation.js';
import {chapter1Monsters} from './chapter1-monsters.js';
import {maps} from './willowbrook.js';
import {redesignedCaveId} from './gaunt-cave.js';
import {redesignedCave} from './gaunt-cave-redesign.js';
import {beetleGuard,boarGuard,phaseOneMaps,rockyFoothillsId,woodlandEdition} from './woodland-phase1.js';

const redesignedMaps={
  home:redesignedHome(maps.home),
  elder:redesignedCottage(maps.elder),
  village:redesignedVillage(maps.village),
  ...phaseOneMaps,
  [redesignedCaveId]:redesignedCave,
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
  const names=Object.fromEntries(Object.entries(chapter1Monsters).map(([id,{name,description}])=>
    [id,{...data.enemies[id],name,description}]));
  const nest=phaseOneMaps[rockyFoothillsId].npcs.find(point=>point.id===beetleGuard);
  return {...data,encounters:{...data.encounters,
    [boarGuard]:{...data.encounters[boarGuard],allowFlee:true},
    [beetleGuard]:{enemies:nest.enemies,scripted:true,allowFlee:true}},
    skills:{...data.skills,...laterSwordSkills},
    enemies:{...data.enemies,...names,...Object.fromEntries(Object.values(buckSparring).map(tier=>[tier.enemy,tier.opponent]))}};
}
