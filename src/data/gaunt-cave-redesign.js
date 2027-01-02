import {blocks,grid,markers,musicAfter,musicBefore} from './gaunt-cave-layout.js';
import {caveLines} from './gaunt-cave-dialogue.js';
import {caveSpring,caveZone,redesignedCaveId} from './gaunt-cave.js';
import {rockyFoothillsId} from './woodland-phase1.js';
import {narrate} from './dialogue.js';
import {chamberConfrontation,chamberRetry} from './chapter-finale.js';

export const caveAreaNames={
  E:'Entrance Cavern',I:'Inner Cavern',R:'Recovery Spring',S:'Shrine Alcove',
  F:'Final Approach',B:'Gaunt’s Chamber',
};
export const caveAreaAt=(x,y)=>grid[y]?.[x];
export const caveMusicAt=(x,y,purified)=>(purified?musicAfter:musicBefore)[caveAreaAt(x,y)];
export const redesignedSpringCheckpoint={mapId:redesignedCaveId,x:markers.spring_interact[0],y:markers.spring_interact[1]};
export const caveFlags={
  arrival:'cave-arrival',cry:'cave-cry',spring:'cave-spring-discovered',
  shrineBefore:'cave-shrine-before',shrineAfter:'cave-shrine-after',
  gauntReflection:'cave-gaunt-reflection',
  inspectionBefore:'cave-shrine-inspection-before',inspectionAfter:'cave-shrine-inspection-after',
};
export const sawCave=(state,flag)=>state.woodland?.flags.includes(flag)===true;
const has=(state,id)=>state.followers.some(actor=>actor.id===id);
const ready=state=>state.quest==='ready'&&has(state,'halo');
const before=state=>ready(state)&&!state.radiantUnlocked;
const after=state=>ready(state)&&state.radiantUnlocked;

const solid=new Set(Object.values(blocks).flat().map(point=>point.join(',')));
const doors=[12,11,13].map(x=>({x,y:31,map:rockyFoothillsId,toX:36,toY:28}));
const tiles=grid.map((row,y)=>Array.from(row,(area,x)=>{
  if(area==='#'||solid.has(x+','+y))return '#';
  return doors.some(door=>door.x===x&&door.y===y)?'d':'.';
}).join(''));
const at=(id,name,[x,y],footprint)=>({id,name,x,y,object:true,footprint});
const gaunt=at('gaunt_confrontation','Gaunt',markers.gaunt);
const angel=at('captive_angel','Captive Flying Wibble',markers.angel);
const serviceObjects=[
  at('cave_belongings','Scattered belongings',blocks.belongings[0],blocks.belongings),
  at(caveSpring,'Recovery spring',[5,16],blocks.water),
  at('cave_shrine','Ancient shrine',[29,17],blocks.shrine),
];
const art=(art,x,y,w,h,depth=y+h,ground=false)=>({art,x,y,w,h,depth,ground});
const decor=[
  art('crates',8.78,26.38,1.25,1.66),art('scree',15.92,26,1.13,.93),
  art('cave-boulder',11.55,15.74,2.6,2.25),
  art('crates',12.82,16.47,1.1,1.5),art('cave-supplies',11.6,17.33,1.83,1.65),
  art('gaunt-ledge',13.54,.49,7.78,2.66,3.02),
  art('cave-pool',2.88,13.8,2.73,4.4,14,true),
  art('cave-shrine',28.72,15.06,2.55,3.1),
  ...blocks.rock_formations.map(([x,y])=>({
    ...art('cave-stone-shelf',x-.49,y-.44,2.08,1.4),
    corruptionTint:y<9||x>=29,
  })),
  art('fern',1.55,15.44,.8,.59),art('fern',6.21,17.82,.81,.65),
  art('scree',10.11,23.7,.83,.54),art('scree',22.4,6.26,.8,.56),
];

const cut=y=>Array.from(grid[y],(_,x)=>[x,y]).filter(([x])=>tiles[y][x]==='.');
const areaTiles=area=>grid.flatMap((row,y)=>Array.from(row,(zone,x)=>[x,y])
  .filter(([x])=>row[x]===area&&tiles[y][x]==='.'));
const event=(id,tiles,variants)=>({id,tiles,activation:'on-enter',variants});
const variant=(id,completionFlag,eligible,lines,staging=[],details={})=>({
  id,completionFlag,eligible,lines,staging,...details,
});
const stage=(actor,x,y)=>({actor,to:[x,y]});
const shrineStaging=[stage('lyra',28,17),stage('halo',27,18)];
const afterShrineStaging=state=>has(state,'angel')?[...shrineStaging,stage('angel',26,19)]:shrineStaging;
const angelReaction=caveLines.shrineInspectAfter.slice(3);
const onShrineVisit={shrineSceneThisVisit:true};
const includeAngel=(lines,state)=>has(state,'angel')?lines:lines.filter(([who,text])=>
  who!=='angel'&&text!=='Angel stays close to Lyra.'&&text!=="You don't like it either, huh?");
const revisitGaunt=state=>sawCave(state,caveFlags.gauntReflection)?[]:caveLines.revisitGaunt;
const cryCues={0:'cave-cry-listen',2:'cave-cry-check',4:'captive-wibble',7:'cave-cry-forward'};
const cry=caveLines.cry.map((line,index)=>cryCues[index]?narrate(line[1],cryCues[index]):line);
const chamberStaging=[stage('lyra',18,6),stage('halo',17,6)];

const events=[
  event('cave-arrival',cut(28),[variant('arrival',caveFlags.arrival,before,caveLines.arrival)]),
  event('cave-spring',areaTiles('R'),[
    variant('spring',caveFlags.spring,ready,caveLines.spring,[
      stage('halo',6,15),stage('lyra',...markers.spring_interact),
    ]),
  ]),
  event('cave-shrine',areaTiles('S'),[
    variant('entry',caveFlags.shrineBefore,before,caveLines.shrineEntry,
      [shrineStaging[0],stage('halo',28,18)],{stateOnComplete:onShrineVisit,stepMs:475}),
    variant('return',caveFlags.shrineAfter,state=>after(state)&&sawCave(state,caveFlags.shrineBefore),state=>[
      ...caveLines.shrineReturn.slice(0,-1),
      ...(has(state,'angel')?angelReaction:[]),
      caveLines.shrineReturn.at(-1),
      ...revisitGaunt(state),
    ],[],{plan:afterShrineStaging,stateOnComplete:onShrineVisit}),
    variant('first-after',caveFlags.shrineAfter,after,state=>[
      ...includeAngel(caveLines.shrineDiscoverAfter,state),...revisitGaunt(state),
    ],
      [],{plan:afterShrineStaging,stateOnComplete:onShrineVisit}),
  ]),
  event('cave-cry',cut(13).filter(([x])=>x>=17&&x<=19),[
    variant('cry',caveFlags.cry,before,cry,[stage('lyra',18,13),stage('halo',18,12)]),
  ]),
  event('cave-confrontation',cut(10),[
    variant('confrontation',null,before,state=>state.gauntAttempted?chamberRetry:chamberConfrontation,
      chamberStaging,{next:'gaunt-intro',stepMs:430}),
  ]),
];

export const redesignedCave={
  name:'Gaunt’s Cave',tiles,doors,art:decor,npcs:[...serviceObjects,gaunt,angel],
  zone:caveZone,caveLayout:grid,events,
  staging:{gaunt:markers.gaunt,angel:markers.angel,lyra:[18,6],halo:[17,6],cleansedGaunt:markers.gaunt},
};
const purifiedCave={...redesignedCave,npcs:[...serviceObjects,gaunt]};
export const redesignedCaveForState=state=>state.radiantUnlocked?purifiedCave:redesignedCave;

export function shrineInspect(state) {
  const purified=state.radiantUnlocked===true;
  const hadEarlierObservation=sawCave(state,caveFlags.shrineBefore);
  const flag=purified?caveFlags.inspectionAfter:caveFlags.inspectionBefore;
  if(state.shrineSceneThisVisit||sawCave(state,flag)||(purified&&!hadEarlierObservation)){
    return {lines:caveLines.shrineRepeat};
  }
  return {
    lines:purified?includeAngel(caveLines.shrineInspectAfter,state):caveLines.shrineInspectBefore,
    flag,
  };
}
