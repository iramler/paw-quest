import {caveSpring,caveSpringCheckpoint,caveTreasure,caveZone,redesignedCaveId,redesignedCaveArrival} from '../data/gaunt-cave.js';
import {caveFlags} from '../data/gaunt-cave-redesign.js';
import {applyUpgrade} from '../engine/calculations.js';
import {mapsForEdition} from '../data/game-editions.js';
import {beetleGuard,boarGuard,brooksideId,deepWoodlandId,encampmentId,entranceId,gatheringId,hollowId,hollowSpring,rockyFoothillsId,woodlandEdition,workshopId} from '../data/woodland-phase1.js';
import {placeAt} from '../engine/elevation.js';
import {recruit} from '../engine/exploration.js';
import {recruitTemporary} from '../engine/temporary-party.js';
import {newGame,parseSave,serializeSave} from '../engine/willowbrook.js';
import {awardEnhancement} from '../engine/woodland-phase1.js';
import {levelPlaytestParty,playtestParty} from './playtest-tools.js';

export const woodlandDestinations={
  [deepWoodlandId]:[4,1,'down'], [rockyFoothillsId]:[1,19,'right'], [redesignedCaveId]:[...redesignedCaveArrival,'up'],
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
  ['deep-first','Deep Woodland first passage'],
  ['deep-return','Deep Woodland after purification'],
  ['deep-damaged','Deep Woodland damaged trees'],
  ['billy-first','Meet Billy in the lower foothills'],
  ['billy-bridge','Meet Billy after talking to the beavers'],
  ['billy-return','Meet Billy again after purification'],
  ['foothills-slope','Rocky Foothills northern slope'],
  ['foothills-southern','Rocky Foothills southern ascent'],
  ['foothills-upper','Rocky Foothills upper slope'],
  ['overlook-first','Scenic overlook first visit'],
  ['overlook-return','Scenic overlook return after purification'],
  ['overlook-new','Scenic overlook first visit after purification'],
  ['beetle-nest','Beetle Nest before battle'],
  ['nest-victory','Mightstone after defeating the Beetle Nest'],
  ['nest-repeat','Quartz ledge after collecting the Mightstone'],
  ['cave-locked','Cave gate before consulting Robert'],
  ['cave-return','Cave exit with Angel after purification'],
  ['cave-entrance','Cave entrance · before arrival scene'],
  ['cave-inner','Inner Cavern · belongings'],
  ['cave-shrine','Shrine Alcove · before purification'],
  ['cave-shrine-revisit','Shrine Alcove · revisiting after purification'],
  ['cave-shrine-first-after','Shrine Alcove · first discovery after purification'],
  ['cave-spring','Recovery Spring · before discovery'],
  ['cave-cry','Final Approach · before Angel’s cry'],
  ['cave-gaunt','Gaunt’s Chamber · automatic confrontation'],
  ['cave-cleansed','Gaunt’s Chamber · after purification'],
  ['cave-gaunt-shrine','Gaunt’s Chamber · shrine conversation unlocked'],
  ['cave-migrated-spring','Migrate old spring save with Strength Stone'],
  ['cave-migrated-gaunt','Migrate old Gaunt retry save with spring checkpoint'],
  ['cave-migrated-complete','Migrate old completed save with Angel'],
  ['purified','After Gaunt’s purification'],
  ['complete','After Chapter 1 completion'],
];

const hollowApproach=[12,7,'down'], springApproach=[10,12,'down'];
const workshopApproach=[11,12,'up'];
const caveFixture=(position,extras={})=>({
  mapId:redesignedCaveId,position,history:[caveFlags.arrival],...extras,
});
const shrineApproach=[23,20,'right'];
const chamberApproach=[18,11,'up'];
const afterCry=[caveFlags.arrival,caveFlags.cry];
const fixtures={
  'deep-first':{mapId:deepWoodlandId,position:[11,9,'down']},
  'deep-return':{mapId:deepWoodlandId,position:[11,11,'up'],purified:true,history:['deep-woodland-first']},
  'deep-damaged':{mapId:deepWoodlandId,position:[24,6,'up']},
  'billy-first':{mapId:rockyFoothillsId,position:[11,19,'up']},
  'billy-bridge':{mapId:rockyFoothillsId,position:[11,19,'up'],history:['beaver-a-met']},
  'billy-return':{mapId:rockyFoothillsId,position:[11,19,'up'],purified:true,history:['billy-first']},
  'foothills-slope':{mapId:rockyFoothillsId,position:[14,10,'right']},
  'foothills-southern':{mapId:rockyFoothillsId,position:[14,34,'right']},
  'foothills-upper':{mapId:rockyFoothillsId,position:[28,25,'right']},
  'overlook-first':{mapId:rockyFoothillsId,position:[34,29,'down']},
  'overlook-return':{mapId:rockyFoothillsId,position:[34,29,'down'],purified:true,history:['scenic-overlook']},
  'overlook-new':{mapId:rockyFoothillsId,position:[34,29,'down'],purified:true},
  'beetle-nest':{mapId:rockyFoothillsId,position:[18,35,'down']},
  'nest-victory':{mapId:rockyFoothillsId,position:[18,38,'down'],nestDefeated:true},
  'nest-repeat':{mapId:rockyFoothillsId,position:[18,38,'down'],nestDefeated:true,mightstone:true},
  'cave-locked':{mapId:rockyFoothillsId,position:[36,28,'right'],consulted:false},
  'cave-return':caveFixture([...redesignedCaveArrival,'down'],{purified:true,history:['deep-woodland-first']}),
  'cave-entrance':caveFixture(woodlandDestinations[redesignedCaveId],{history:[]}),
  'cave-inner':caveFixture([13,18,'left']),
  'cave-shrine':caveFixture(shrineApproach),
  'cave-shrine-revisit':caveFixture(shrineApproach,{purified:true,history:[caveFlags.shrineBefore]}),
  'cave-shrine-first-after':caveFixture(shrineApproach,{purified:true,history:[]}),
  'cave-spring':caveFixture([10,19,'left']),
  'cave-cry':caveFixture([18,14,'up']),
  'cave-gaunt':caveFixture(chamberApproach,{history:afterCry}),
  'cave-cleansed':caveFixture([17,5,'up'],{purified:true}),
  'cave-gaunt-shrine':caveFixture([17,5,'up'],{purified:true,history:[caveFlags.shrineBefore,caveFlags.shrineAfter]}),
  'cave-migrated-spring':{legacy:['cave_recovery',7,8],oldTreasure:true},
  'cave-migrated-gaunt':{legacy:['gaunt_room',10,8],attempted:true},
  'cave-migrated-complete':{legacy:['gaunt_room',10,8],attempted:true,purified:true,complete:true},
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
  const map=mapsForEdition(woodlandEdition)[mapId],zone=map.zone??null;
  return placeAt(map,{...state,mapId,facing,dialogue:null,chapterTitle:false,
    followers:state.followers.map(follower=>placeAt(map,follower,x,y)),
    encounter:{zone,seed:state.encounter.seed,steps:0,threshold:null},
    springs:zone===state.encounter.zone?state.springs:{},
  },x,y);
}

export function woodlandPlaytestFixture(data,key,level=5,{difficulty,resources='full'}={}) {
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
  if(fixture?.nestDefeated)state={...state,scriptedDefeats:[beetleGuard]};
  if(fixture?.mightstone)state=awardEnhancement(state,'mightstone',data);
  if(key==='stone-collected')state=awardEnhancement(state,'spiritstone',data);
  if(key==='purified'||complete||fixture?.purified){
    state=recruitTemporary({...state,radiantUnlocked:true,finale:complete?'complete':'escort'},'angel',data);
  }
  if(complete)state={...state,playtime:{totalMs:0,completedChapters:{1:0}}};
  if(fixture?.mapId===redesignedCaveId||fixture?.legacy){
    const fraction=resources==='low'?.25:resources==='empty'?0:1;
    state={...state,difficulty:difficulty??state.difficulty,party:state.party.map(hero=>({
      ...hero,hp:Math.max(1,Math.ceil(hero.hp*fraction)),mp:Math.ceil(hero.mp*fraction),
    }))};
  }
  if(fixture?.legacy){
    const [mapId,x,y]=fixture.legacy;
    state={...state,mapId,x,y,checkpoint:caveSpringCheckpoint,gauntAttempted:!!fixture.attempted,
      encounter:{...state.encounter,zone:caveZone,steps:2,threshold:7},springs:{[caveSpring]:true}};
    if(fixture.oldTreasure)state={...state,treasures:[...state.treasures,caveTreasure],party:state.party.map(hero=>
      hero.id==='lyra'?applyUpgrade(hero,data.characters.lyra,'atk','minor',data.balance):hero)};
    return parseSave(serializeSave(state),data,{edition:woodlandEdition});
  }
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
