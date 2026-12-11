import {mapsForEdition} from '../data/game-editions.js';
import {boarGuard,brooksideId,encampmentId,entranceId,gatheringId,hollowId,hollowSpring,woodlandEdition,workshopId} from '../data/woodland-phase1.js';
import {recruit} from '../engine/exploration.js';
import {recruitTemporary} from '../engine/temporary-party.js';
import {newGame} from '../engine/willowbrook.js';
import {awardEnhancement} from '../engine/woodland-phase1.js';
import {levelPlaytestParty,playtestParty} from './playtest-tools.js';

export const woodlandDestinations={
  home:[3,3,'down'], village:[25,22,'left'], elder:[6,3,'up'],
  [entranceId]:[1,17,'right'], [brooksideId]:[25,1,'down'], [encampmentId]:[1,12,'right'], [gatheringId]:[13,1,'down'], [hollowId]:[11,1,'down'], [workshopId]:[1,13,'right'],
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
  ['gathering-unknown','Gathering station before learning about the gatherers'],
  ['gathering-known','Gathering station after learning about the gatherers'],
  ['gathering-purified','Gathering station after purification'],
  ['hollow-first','Hidden Hollow before the friendship scene'],
  ['hollow-seen','Hidden Hollow after the friendship scene'],
  ['hollow-known','Hidden Hollow reunion after a prior visit'],
  ['hollow-new','Hidden Hollow first visit after purification'],
  ['hollow-returned','Hidden Hollow after the reunion'],
  ['hollow-spring-normal','Hidden Hollow spring · Normal available'],
  ['hollow-spring-depleted','Hidden Hollow spring · Normal depleted'],
  ['hollow-spring-easy','Hidden Hollow spring · Easy'],
  ['hollow-spring-hard','Hidden Hollow spring · Hard'],
  ['workshop-first','Beaver Workshop before meeting the builders'],
  ['workshop-one','Beaver Workshop after meeting Beaver'],
  ['workshop-both','Beaver Workshop after meeting both builders'],
  ['workshop-purified-known','Beaver Workshop after purification with prior acquaintance'],
  ['workshop-purified-new','Beaver Workshop after purification without prior acquaintance'],
  ['workshop-complete','Beaver Workshop after Chapter 1 completion'],
  ['guard','Before fighting the optional miniboss'],
  ['guard-cleared','After defeating the optional miniboss'],
  ['stone-collected','After collecting the Spiritstone'],
  ['purified','After Gaunt’s purification'],
  ['complete','After Chapter 1 completion'],
];

const hollowApproach=[12,7,'down'], springApproach=[10,12,'down'];
const workshopApproach=[11,12,'up'];
const fixtures={
  'workshop-first':{mapId:workshopId,position:workshopApproach},
  'workshop-one':{mapId:workshopId,position:[13,12,'up'],history:['beaver-a-met']},
  'workshop-both':{mapId:workshopId,position:workshopApproach,history:['beaver-a-met','beaver-b-met']},
  'workshop-purified-known':{mapId:workshopId,position:workshopApproach,purified:true,history:['beaver-b-met']},
  'workshop-purified-new':{mapId:workshopId,position:workshopApproach,purified:true},
  'workshop-complete':{mapId:workshopId,position:workshopApproach,purified:true,complete:true,history:['beaver-workshop-reunion']},
  'hollow-first':{mapId:hollowId,position:hollowApproach},
  'hollow-seen':{mapId:hollowId,position:hollowApproach,history:['hollow-friendship']},
  'hollow-known':{mapId:hollowId,position:hollowApproach,purified:true,history:['hollow-friendship']},
  'hollow-new':{mapId:hollowId,position:hollowApproach,purified:true},
  'hollow-returned':{mapId:hollowId,position:hollowApproach,purified:true,history:['hollow-reunion']},
  'hollow-spring-normal':{mapId:hollowId,position:springApproach,spring:'normal'},
  'hollow-spring-depleted':{mapId:hollowId,position:springApproach,spring:'normal',depleted:true},
  'hollow-spring-easy':{mapId:hollowId,position:springApproach,spring:'easy'},
  'hollow-spring-hard':{mapId:hollowId,position:springApproach,spring:'hard'},
  'gathering-unknown':{mapId:gatheringId,position:[34,13,'up'],consulted:false},
  'gathering-known':{mapId:gatheringId,position:[34,13,'up'],consulted:false,history:['displaced-gatherers']},
  'gathering-purified':{mapId:gatheringId,position:[34,13,'up'],purified:true},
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
  const fixture=fixtures[key];
  const complete=key==='complete'||fixture?.complete;
  let state=levelPlaytestParty(playtestParty(data,woodlandEdition),level,data);
  const consulted=key!=='entrance'&&fixture?.consulted!==false;
  const flags=[...(consulted?['rangers']:[]),...(fixture?.history??[])];
  state={...state,woodland:{...state.woodland,flags}};
  if(key==='guard-cleared'||key==='stone-collected')state={...state,scriptedDefeats:[boarGuard]};
  if(key==='stone-collected')state=awardEnhancement(state,'spiritstone',data);
  if(key==='purified'||complete||fixture?.purified){
    state=recruitTemporary({...state,radiantUnlocked:true,finale:complete?'complete':'escort'},'angel',data);
  }
  if(complete)state={...state,playtime:{totalMs:0,completedChapters:{1:0}}};
  if(fixture){
    const placed=placeWoodlandPlaytest(state,fixture.mapId??encampmentId,fixture.position);
    if(!fixture.spring)return placed;
    return {...placed,difficulty:fixture.spring,springs:fixture.depleted?{[hollowSpring]:true}:{},
      party:placed.party.map(actor=>({...actor,hp:Math.ceil(actor.stats.hp*.25),mp:0}))};
  }
  if(complete)return placeWoodlandPlaytest(state,'village');
  if(key==='guard')return placeWoodlandPlaytest(state,brooksideId,[13,29,'down']);
  if(key==='guard-cleared'||key==='stone-collected')return placeWoodlandPlaytest(state,brooksideId,[12,33,'left']);
  return placeWoodlandPlaytest(state,entranceId);
}
