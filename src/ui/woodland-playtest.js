import {mapsForEdition} from '../data/game-editions.js';
import {boarGuard,brooksideId,entranceId,woodlandEdition} from '../data/woodland-phase1.js';
import {recruit} from '../engine/exploration.js';
import {recruitTemporary} from '../engine/temporary-party.js';
import {newGame} from '../engine/willowbrook.js';
import {awardEnhancement} from '../engine/woodland-phase1.js';
import {levelPlaytestParty,playtestParty} from './playtest-tools.js';

export const woodlandDestinations={
  home:[3,3,'down'], village:[25,22,'left'], elder:[6,3,'up'],
  [entranceId]:[1,17,'right'], [brooksideId]:[25,1,'down'],
};
export const woodlandPlaytestStates=[
  ['opening','Before meeting Whiskerpaw'],
  ['escort','After discovering Halo'],
  ['entrance','Before consulting the rangers'],
  ['rangers','After consulting the rangers'],
  ['guard','Before fighting the optional miniboss'],
  ['guard-cleared','After defeating the optional miniboss'],
  ['stone-collected','After collecting the Spiritstone'],
  ['purified','After Gaunt’s purification'],
  ['complete','After Chapter 1 completion'],
];

export function placeWoodlandPlaytest(state,mapId,position=woodlandDestinations[mapId]) {
  const [x,y,facing]=position;
  const zone=mapsForEdition(woodlandEdition)[mapId].zone??null;
  return {...state,mapId,x,y,facing,dialogue:null,chapterTitle:false,
    followers:state.followers.map(follower=>({...follower,x,y})),
    encounter:{zone,seed:state.encounter.seed,steps:0,threshold:null},
    springs:zone===state.encounter.zone?state.springs:{},
  };
}

export function woodlandPlaytestFixture(data,key,level=5) {
  if(key==='opening'||key==='escort'){
    const original=newGame(data,'normal',woodlandEdition);
    const state={...original,dialogue:null,opening:{...original.opening,wakeSeen:true,titleSeen:true}};
    return key==='opening'?placeWoodlandPlaytest(state,'village'):
      placeWoodlandPlaytest(recruit({...state,quest:'escort'},'halo'),'elder');
  }
  let state=levelPlaytestParty(playtestParty(data,woodlandEdition),level,data);
  if(key!=='entrance')state={...state,woodland:{...state.woodland,flags:['rangers']}};
  if(key==='guard-cleared'||key==='stone-collected')state={...state,scriptedDefeats:[boarGuard]};
  if(key==='stone-collected')state=awardEnhancement(state,'spiritstone',data);
  if(key==='purified'||key==='complete'){
    state=recruitTemporary({...state,radiantUnlocked:true,finale:key==='complete'?'complete':'escort'},'angel',data);
  }
  if(key==='complete'){
    state={...state,playtime:{totalMs:0,completedChapters:{1:0}}};
    return placeWoodlandPlaytest(state,'village');
  }
  if(key==='guard')return placeWoodlandPlaytest(state,brooksideId,[13,29,'down']);
  if(key==='guard-cleared'||key==='stone-collected')return placeWoodlandPlaytest(state,brooksideId,[12,33,'left']);
  if(key==='rangers')return placeWoodlandPlaytest(state,entranceId,[46,12,'left']);
  return placeWoodlandPlaytest(state,entranceId);
}
