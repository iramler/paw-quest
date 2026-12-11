import {mapsForEdition} from '../data/game-editions.js';
import {boarGuard,brooksideId,encampmentId,entranceId,woodlandEdition} from '../data/woodland-phase1.js';
import {recruit} from '../engine/exploration.js';
import {recruitTemporary} from '../engine/temporary-party.js';
import {newGame} from '../engine/willowbrook.js';
import {awardEnhancement} from '../engine/woodland-phase1.js';
import {levelPlaytestParty,playtestParty} from './playtest-tools.js';

export const woodlandDestinations={
  home:[3,3,'down'], village:[25,22,'left'], elder:[6,3,'up'],
  [entranceId]:[1,17,'right'], [brooksideId]:[25,1,'down'], [encampmentId]:[1,12,'right'],
};
export const woodlandPlaytestStates=[
  ['opening','Before meeting Whiskerpaw'],
  ['escort','After discovering Halo'],
  ['entrance','Before consulting the rangers'],
  ['camp-before','Camp before consulting Robert'],
  ['rangers','Camp after consulting Robert'],
  ['henry-before','Meet Henry before consulting Robert'],
  ['henry-after','Meet Henry after consulting Robert'],
  ['camp-purified','Camp after purification'],
  ['camp-purified-met','Camp after purification with Henry previously met'],
  ['camp-complete','Camp after Chapter 1 completion'],
  ['guard','Before fighting the optional miniboss'],
  ['guard-cleared','After defeating the optional miniboss'],
  ['stone-collected','After collecting the Spiritstone'],
  ['purified','After Gaunt’s purification'],
  ['complete','After Chapter 1 completion'],
];

const campFixtures={
  'camp-before':{position:[7,12,'up'],consulted:false},
  rangers:{position:[7,12,'up']},
  'henry-before':{position:[20,12,'up'],consulted:false},
  'henry-after':{position:[20,12,'up']},
  'camp-purified':{position:[7,12,'up'],purified:true},
  'camp-purified-met':{position:[20,12,'up'],purified:true,history:['henry-first']},
  'camp-complete':{position:[7,12,'up'],purified:true,complete:true,history:[
    'henry-first','henry-purified','robert-purified',
  ]},
};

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
  const camp=campFixtures[key];
  const complete=key==='complete'||camp?.complete;
  let state=levelPlaytestParty(playtestParty(data,woodlandEdition),level,data);
  if(key!=='entrance'&&camp?.consulted!==false){
    state={...state,woodland:{...state.woodland,flags:['rangers',...(camp?.history??[])]}};
  }
  if(key==='guard-cleared'||key==='stone-collected')state={...state,scriptedDefeats:[boarGuard]};
  if(key==='stone-collected')state=awardEnhancement(state,'spiritstone',data);
  if(key==='purified'||complete||camp?.purified){
    state=recruitTemporary({...state,radiantUnlocked:true,finale:complete?'complete':'escort'},'angel',data);
  }
  if(complete)state={...state,playtime:{totalMs:0,completedChapters:{1:0}}};
  if(camp)return placeWoodlandPlaytest(state,encampmentId,camp.position);
  if(complete)return placeWoodlandPlaytest(state,'village');
  if(key==='guard')return placeWoodlandPlaytest(state,brooksideId,[13,29,'down']);
  if(key==='guard-cleared'||key==='stone-collected')return placeWoodlandPlaytest(state,brooksideId,[12,33,'left']);
  return placeWoodlandPlaytest(state,entranceId);
}
