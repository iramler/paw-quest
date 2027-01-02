import {buckSparring,laterSwordSkills} from './buck-sparring.js';
import {redesignedCottage,redesignedHome,redesignedVillage} from './willowbrook-remediation.js';
import {chapter1Monsters} from './chapter1-monsters.js';
import {maps} from './willowbrook.js';
import {redesignedCaveId} from './gaunt-cave.js';
import {redesignedCave} from './gaunt-cave-redesign.js';
import {beetleGuard,boarGuard,phaseOneMaps,woodlandEncounters,rockyFoothillsId,woodlandEdition} from './woodland-phase1.js';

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

const chapter1EnemyAttack={amber_slime:27,autumn_bramble:25,cave_beetle:25,iron_beetle:28};

// Private V2 only. Random formations and named guards may share a monster
// definition, so only the two authored encounters get the exploration bonus.
export function withPlaytestProgression(data) {
  const regular=new Set(Object.values(data.encounters).flatMap(table=>
    table.groups?.flatMap(group=>group.enemies)??[]));
  const enemies={...data.enemies};
  for(const id of regular){
    const enemy=enemies[id];
    enemies[id]={...enemy,regularXp:enemy.xp};
  }
  const encounters={...data.encounters};
  for(const id of [boarGuard,beetleGuard]){
    if(encounters[id])encounters[id]={...encounters[id],xpPercent:200};
  }
  return {...data,encounters,balance:{...data.balance,individualXp:true,xmas05:true,encounterInterval:4/3},enemies};
}

export function dataForEdition(data,edition) {
  if(edition!==woodlandEdition)return data;
  const monsters=Object.fromEntries(Object.entries(chapter1Monsters).map(([id,{name,description}])=>{
    const enemy=data.enemies[id];
    return [id,{...enemy,name,description,stats:{...enemy.stats,atk:chapter1EnemyAttack[id]??enemy.stats.atk}}];
  }));
  const nest=phaseOneMaps[rockyFoothillsId].npcs.find(point=>point.id===beetleGuard);
  return {...data,encounters:{...data.encounters,...woodlandEncounters(data.encounters),
    [boarGuard]:{...data.encounters[boarGuard],allowFlee:true},
    [beetleGuard]:{enemies:nest.enemies,scripted:true,allowFlee:true,kind:'miniboss'}},
    skills:{...data.skills,...laterSwordSkills},
    enemies:{...data.enemies,...monsters,...Object.fromEntries(Object.values(buckSparring).map(tier=>[tier.enemy,tier.opponent]))}};
}
