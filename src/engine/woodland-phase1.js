import {caveFlags} from '../data/gaunt-cave-redesign.js';
import {applyUpgrade} from './calculations.js';
import {enhancementCue} from '../data/stat-enhancements.js';
import {narrate} from '../data/dialogue.js';
import {woodlandLines as lines} from '../data/woodland-phase1-dialogue.js';
import {startExplorationEvent} from './proximity-events.js';
import workshopLines from '../data/beaver-workshop-dialogue.js';
import hollowLines from '../data/hidden-hollow-dialogue.js';
import laterLines from '../data/woodland-phase3-dialogue.js';
import {canStep,step,walkable} from './exploration.js';
import {recordTravel} from './woodland.js';
import {sameElevation} from './elevation.js';
import gatheringLines from '../data/gathering-grounds-dialogue.js';
import {rangerLines} from '../data/ranger-encampment-dialogue.js';
import {beetleGuard,boarGuard,brooksideId,entranceId,fallenTree,fallenTreePushPlan,mightstone,onSteppingStone,phaseOneMapForState,phaseOneMaps,rockyFoothillsId,steppingStoneFlag} from '../data/woodland-phase1.js';

const say=(actor,text)=>[actor,text];
const hasFlag=(state,flag)=>state.woodland.flags.includes(flag);
const hasFollower=(state,id)=>state.followers.some(follower=>follower.id===id);
const show=(state,pages,{flags=[],scene, next=null, choice, dismissible=false}={})=>({
  ...state,dialogue:{lines:pages,page:0,next,woodlandFlags:flags,woodlandScene:scene,choice,dismissible},
});
const mark=(state,...flags)=>{
  const added=flags.filter(flag=>!hasFlag(state,flag));
  return added.length?{...state,woodland:{...state.woodland,flags:[...state.woodland.flags,...added]}}:state;
};

const inspectionKinds=new Set(['oak','rock','scene','tree','station','damaged-trees','overlook']);
const inspectionIds=Object.values(phaseOneMaps).flatMap(map=>
  [...map.npcs,...map.scenes,...map.inspections].filter(point=>inspectionKinds.has(point.kind)).map(point=>point.id));
const eventFlags=Object.values(phaseOneMaps).flatMap(map=>
  map.events.flatMap(event=>event.variants.flatMap(variant=>variant.completionFlag?[variant.completionFlag]:[])));
const knownFlags=new Set([
  'trail-first','trail-rangers','trail-purified','grayson-woodland','grayson-berries','grayson-village',
  'mary-first','mary-purified','mary-reward','mary-spiritstone',steppingStoneFlag,
  'rangers','displaced-gatherers','robert-purified','henry-first','henry-purified','henry-map-offer','henry-map-ready','beaver-a-met','beaver-b-met','beaver-workshop-reunion','scenic-overlook-after','billy-first','billy-after','billy-bridge','beetle-nest-seen',...inspectionIds,...eventFlags,...Object.values(caveFlags),
]);
const inspectionAliases=new Map([['oak','ancient-oak'],['rock','sun-rock']]);
const berryIds=new Set(Object.values(phaseOneMaps).flatMap(map=>
  map.npcs.filter(point=>point.kind==='berry').map(point=>point.id)));

export function readWoodlandProgress(progress) {
  const valid=(items,allowed)=>Array.isArray(items)&&new Set(items).size===items.length&&items.every(id=>allowed.has(id));
  const flags=Array.isArray(progress?.flags)?progress.flags.map(id=>inspectionAliases.get(id)??id):null;
  if(!valid(flags,knownFlags)||!valid(progress?.harvested,berryIds)){
    throw new Error('Invalid woodland progress.');
  }
  return {flags,harvested:progress.harvested};
}

export function awardEnhancement(state,id,data) {
  const item=enhancementCue('upgrade:'+id+':award');
  if(!item||state.treasures.includes(id)||!state.party.some(hero=>hero.id===item.recipient))return state;
  const {recipient,stat,tier}=item;
  return {...state,treasures:[...state.treasures,id],party:state.party.map(hero=>
    hero.id===recipient?applyUpgrade(hero,data.characters[recipient],stat,tier,data.balance,{anyStat:true}):hero)};
}

const berryRecovery=5;

export function harvestBerry(state,id) {
  if(!berryIds.has(id)||state.woodland.harvested.includes(id))return state;
  return {
    ...state,woodland:{...state.woodland,harvested:[...state.woodland.harvested,id]},
    party:state.party.map(hero=>hero.hp>0&&hero.hp<hero.stats.hp?{...hero,hp:Math.min(hero.stats.hp,hero.hp+berryRecovery)}:hero),
  };
}

export function finishWoodlandDialogue(state,dialogue,data) {
  const next=mark(state,...(dialogue.woodlandFlags??[]));
  if(dialogue.woodlandScene?.id==='stepping-stones'){
    const {targetX}=dialogue.woodlandScene;
    const direction=targetX>state.x?'right':'left';
    const hops=Math.abs(targetX-state.x);
    const {stepStoneEntry,...bank}=next;
    let crossed=bank;
    for(let hop=0;hop<hops;hop++){
      crossed=recordTravel(crossed,step(crossed,direction,phaseOneMaps),data,{deferEncounter:true}).state;
    }
    return crossed;
  }
  if(dialogue.woodlandScene?.id!=='fallenTree')return next;
  const map=phaseOneMapForState(next,phaseOneMaps[brooksideId]);
  const {finish}=fallenTreePushPlan(dialogue.woodlandScene,state.y);
  if(!walkable(map,finish.x,finish.y))return next;
  const followers=next.followers.map(follower=>walkable(map,follower.x,follower.y)?follower:{...follower,...finish});
  return {...next,...finish,facing:'left',followers};
}

export function crossSteppingStones(before,next,map) {
  if(next.mapId!==brooksideId||next.steps===before.steps||next.dialogue||
      hasFlag(next,steppingStoneFlag)||!hasFollower(next,'halo'))return next;
  if(before.y!==next.y||onSteppingStone(map,before.x,before.y)||
      !onSteppingStone(map,next.x,next.y))return next;
  const dx=next.x-before.x;
  let x=next.x;
  while(onSteppingStone(map,x,next.y))x+=dx;
  if(!canStep(map,{x:x-dx,y:next.y},x,next.y))return next;
  const scene={id:'stepping-stones',targetX:x};
  return show({...before,facing:next.facing},[
    ['lyra',"You might have wings, Halo, but I’m pretty nimble myself. I am a cat, after all!"],
    ['halo','Wibble!'],
    [null,'','stone-hop'],
  ],{scene,flags:[steppingStoneFlag]});
}

export function canCollectSpiritstone(state) {
  return state.mapId===brooksideId&&state.scriptedDefeats.includes(boarGuard)&&
    !state.treasures.includes('spiritstone')&&state.party.some(hero=>hero.id==='halo');
}

export function woodlandTarget(state,map,x,y) {
  if(!sameElevation(map,state.x,state.y,x,y))return undefined;
  const boundary=map.boundaries.find(point=>point.x===x&&point.y===y);
  if(boundary)return {...boundary,kind:'boundary'};
  const sign=map.scenery.find(point=>point.kind==='sign'&&point.x===x&&point.y===y);
  if(sign)return sign;
  const herb=map.herbs.find(([hx,hy])=>hx===x&&hy===y);
  if(herb)return {id:'herbs',kind:'herbs',name:'Medicinal herbs'};
  const inspection=map.inspections.find(point=>
    point.kind==='clearing'?(state.x===point.x&&state.y===point.y||x===point.x&&y===point.y):
      (point.footprint??[[point.x,point.y]]).some(([tx,ty])=>tx===x&&ty===y));
  if(inspection)return inspection;
  return map.scenes.find(scene=>!hasFlag(state,scene.id)&&
    state.x===scene.x&&state.y===scene.y);
}

export const boundaryMessage=point=>point.name+' is beyond this phase’s playable area.';

export function stopAtWoodlandBoundary(state,point,facing) {
  return show({...state,facing},[narrate(boundaryMessage(point))],{dismissible:true});
}

function trailKeeper(state) {
  const met=hasFlag(state,'trail-first')||hasFlag(state,'trail-rangers');
  if(state.radiantUnlocked){
    if(hasFlag(state,'trail-purified'))return show(state,lines.trailPurifiedRepeat,{dismissible:true});
    const full=met&&hasFollower(state,'angel')&&hasFollower(state,'halo');
    return show(state,full?lines.trailPurified:lines.trailPurified.slice(0,4),{flags:['trail-purified']});
  }
  if(hasFlag(state,'rangers'))return hasFlag(state,'trail-rangers')?
    show(state,lines.trailRangers.slice(-1),{dismissible:true}):
    show(state,lines.trailRangers,{flags:['trail-rangers']});
  return hasFlag(state,'trail-first')?show(state,lines.trailRepeat,{dismissible:true}):
    show(state,lines.trailFirst,{flags:['trail-first']});
}

function grayson(state) {
  if(state.radiantUnlocked){
    if(hasFlag(state,'grayson-village'))return show(state,lines.graysonVillageRepeat,{dismissible:true});
    const meeting=hasFlag(state,'grayson-woodland')?lines.graysonMet:lines.graysonNew;
    const pages=hasFollower(state,'halo')&&hasFollower(state,'angel')?meeting:
      [...lines.graysonVillageRepeat];
    return show(state,pages,{flags:['grayson-village']});
  }
  if(hasFlag(state,'grayson-berries'))return show(state,lines.graysonRepeat,{dismissible:true});
  if(hasFlag(state,'grayson-woodland'))return show(state,[...lines.graysonBerries,...lines.graysonRepeat],{flags:['grayson-berries']});
  return show(state,[...lines.graysonFirst.slice(0,8),...lines.graysonBerries,
    say('lyra',"Thanks! We'll keep an eye out for them."),
    ...lines.graysonFirst.slice(8,10),lines.graysonFirst[hasFlag(state,'rangers')?11:10],
    lines.graysonFirst[12]],{flags:['grayson-woodland','grayson-berries']});
}

function hazel(state) {
  if(state.radiantUnlocked){
    const hasBoth=hasFollower(state,'halo')&&hasFollower(state,'angel');
    return show(state,hasBoth?lines.hazelPurified:lines.hazelPurified.slice(6),{dismissible:true});
  }
  if(state.quest==='opening')return show(state,lines.hazelBefore,{dismissible:true});
  if(hasFollower(state,'halo'))return show(state,lines.hazelHalo,{dismissible:true});
  // Keep the existing hint and bush activation in the village quest.
  return null;
}

const introduction=[
  say('mary','I found a Spiritstone in a clearing nearby.'),
  say('mary', "It's a rare magical stone that strengthens one's magical reserves."),
];
const strongerMonster=say('mary','A particularly strong monster is still near the stone. Be careful if you go that way.');
const safeToCollect=lines.maryPurifiedRepeat[2];

function mary(state) {
  const first=!hasFlag(state,'mary-first');
  const purified=!!state.radiantUnlocked;
  const defeated=state.scriptedDefeats.includes(boarGuard);
  const collected=state.treasures.includes('spiritstone');
  const known=hasFlag(state,'mary-spiritstone');
  const flags=first?['mary-first']:[];
  let pages;
  const introduce=()=>{
    flags.push('mary-spiritstone');
    return introduction;
  };
  if(purified){
    const both=hasFollower(state,'angel')&&hasFollower(state,'halo');
    if(first){
      pages=both?lines.maryNewPurified:lines.maryNewPurified.slice(4);
      flags.push('mary-purified');
    } else if(!hasFlag(state,'mary-purified')){
      pages=both?lines.maryPurified.slice(0,9):lines.maryPurified.filter((_,index)=>[0,1,7,8].includes(index));
      flags.push('mary-purified');
    } else {
      pages=lines.maryPurifiedRepeat.slice(0,1);
    }
    if(collected)return show(state,pages,{flags,dismissible:!flags.length});
    if(!known)return show(state,[...pages,...introduce(), defeated?safeToCollect:strongerMonster],{flags});
    const prompt=defeated?[safeToCollect]:flags.includes('mary-purified')?lines.maryPurified.slice(9):[lines.maryPurifiedRepeat[1]];
    return show(state,[...pages,...prompt],{flags,dismissible:!flags.length});
  }
  if(first){
    const warned=['trail-first','grayson-woodland','rangers'].some(flag=>hasFlag(state,flag));
    pages=[...lines.maryFirst.slice(0,6),...lines.maryFirst.slice(warned?6:8,warned?8:10)];
    if(collected){
      flags.push('mary-reward');
      return show(state,[...pages,...lines.maryNewReward],{flags});
    }
    if(defeated)return show(state,[...pages,...introduce(),...lines.maryGuardCleared],{flags});
    flags.push('mary-spiritstone');
    return show(state,[...pages,...lines.maryFirst.slice(10)],{flags});
  }
  if(collected){
    if(hasFlag(state,'mary-reward'))return show(state,lines.maryReward.slice(-1),{dismissible:true});
    return show(state,lines.maryReward,{flags:['mary-reward']});
  }
  if(defeated)return show(state,lines.maryGuardCleared,{dismissible:true});
  return show(state,lines.maryRepeat,{dismissible:true});
}

function robert(state) {
  if(state.radiantUnlocked){
    return hasFlag(state,'robert-purified')?
      show(state,rangerLines.robertPurifiedRepeat,{dismissible:true}):
      show(state,rangerLines.robertPurified,{flags:['robert-purified']});
  }
  return hasFlag(state,'rangers')?
    show(state,rangerLines.robertRepeat,{dismissible:true}):
    show(state,rangerLines.robertFirst,{flags:['rangers','displaced-gatherers']});
}

function henry(state) {
  const met=hasFlag(state,'henry-first'), purified=state.radiantUnlocked;
  const greeted=purified?hasFlag(state,'henry-purified'):met;
  const consulted=hasFlag(state,'rangers');
  const pages=purified
    ? greeted?rangerLines.henryPurifiedRepeat:met?rangerLines.henryPurifiedKnown:rangerLines.henryPurifiedNew
    : greeted?consulted?rangerLines.henryRepeatAfter:rangerLines.henryRepeatBefore
      : consulted?rangerLines.henryFirstAfter:rangerLines.henryFirstBefore;
  const flags=greeted?[]:[purified?'henry-purified':'henry-first'];
  const mapFlag=state.regionalMapAcquired?'henry-map-ready':'henry-map-offer';
  if(hasFlag(state,mapFlag))return show(state,pages,{flags,dismissible:greeted});
  return show(state,[...pages,...rangerLines[state.regionalMapAcquired?'henryMapReady':'henryMapOffer']],
    {flags:[...flags,mapFlag]});
}

// Phase 1 saves already heard the displacement explanation if they consulted Robert.
const knowsDisplacement=state=>hasFlag(state,'displaced-gatherers')||hasFlag(state,'rangers');
function gatheringStation(state,target) {
  if(hasFlag(state,target.id))return show(state,state.radiantUnlocked?
    gatheringLines.stationPurifiedRepeat:gatheringLines.stationRepeat,{dismissible:true});
  const script=state.radiantUnlocked?gatheringLines.stationPurified:
    knowsDisplacement(state)?gatheringLines.stationKnown:gatheringLines.stationUnknown;
  return show(state,script,{flags:[target.id]});
}

function beaverDialogue(state,target) {
  const firstBeaver=target.id==='beaver-a';
  const meeting=target.id+'-met';
  if(state.radiantUnlocked){
    if(hasFlag(state,'beaver-workshop-reunion')||!hasFollower(state,'halo')||!hasFollower(state,'angel')){
      return show(state,firstBeaver?workshopLines.beaverAfter:workshopLines.otherBeaverAfter,{dismissible:true});
    }
    const known=hasFlag(state,'beaver-a-met')||hasFlag(state,'beaver-b-met');
    return show(state,known?workshopLines.beaverSharedKnown:workshopLines.beaverSharedNew,
      {flags:['beaver-workshop-reunion']});
  }
  return hasFlag(state,meeting)?
    show(state,firstBeaver?workshopLines.beaverRepeat:workshopLines.otherBeaverRepeat,{dismissible:true}):
    show(state,firstBeaver?workshopLines.beaverFirst:workshopLines.otherBeaverFirst,{flags:[meeting]});
}


export function canCollectMightstone(state) {
  return state.mapId===rockyFoothillsId&&state.scriptedDefeats.includes(beetleGuard)&&
    !state.treasures.includes(mightstone)&&state.party.some(hero=>hero.id==='lyra');
}

const withRescuedParty=state=>hasFollower(state,'halo')&&hasFollower(state,'angel');
const beaversKnown=state=>['beaver-a-met','beaver-b-met','beaver-workshop-reunion'].some(flag=>hasFlag(state,flag));
function withBridgeExchange(pages,index,known) {
  return known?pages:[...pages.slice(0,index),...pages.slice(index+2)];
}

function billyDialogue(state) {
  const met=hasFlag(state,'billy-first');
  if(!state.radiantUnlocked){
    if(met||!hasFollower(state,'halo'))return show(state,laterLines.billyRepeat,{dismissible:true});
    const knows=beaversKnown(state);
    return show(state,withBridgeExchange(laterLines.billyFirst,8,knows),
      {flags:['billy-first',...(knows?['billy-bridge']:[])]});
  }
  if(hasFlag(state,'billy-after')||!withRescuedParty(state)){
    return show(state,[laterLines.billyAfter[0],laterLines.billyAfter[hasFlag(state,'billy-bridge')?1:2]],{dismissible:true});
  }
  const knows=!met&&beaversKnown(state);
  return show(state,met?laterLines.billyKnown:withBridgeExchange(laterLines.billyNew,9,knows),
    {flags:['billy-after',...(knows?['billy-bridge']:[])]});
}

function damagedTrees(state,target) {
  const repeat=state.radiantUnlocked?laterLines.damagedAfterRepeat:laterLines.damagedRepeat;
  if(hasFlag(state,target.id)||!hasFollower(state,'halo')||state.radiantUnlocked&&!withRescuedParty(state)){
    return show(state,repeat,{dismissible:true});
  }
  const first=hasFlag(state,'rangers')?laterLines.damagedFirst:laterLines.damagedFirst.filter((_,index)=>index!==4);
  return show(state,state.radiantUnlocked?laterLines.damagedAfter:first,{flags:[target.id]});
}

function scenicOverlook(state,target) {
  const purified=!!state.radiantUnlocked, flag=purified?'scenic-overlook-after':target.id;
  if(hasFlag(state,flag)||!hasFollower(state,'halo')||purified&&!withRescuedParty(state)){
    return show(state,purified?laterLines.overlookAfterRepeat:laterLines.overlookRepeat,{dismissible:true});
  }
  const script=purified?(hasFlag(state,target.id)?laterLines.overlookKnown:laterLines.overlookNew):laterLines.overlookFirst;
  return show(state,script,{flags:[flag]});
}

function beetleNest(state) {
  const known=hasFlag(state,'beetle-nest-seen');
  const lines=laterLines.nestFirst;
  const pages=known?lines.slice(-1):hasFollower(state,'halo')?lines:[...lines.slice(0,2),...lines.slice(4)];
  return show(state,pages,{choice:'beetle-nest',flags:known?[]:['beetle-nest-seen'],dismissible:true});
}

export function openRockyCave(state) {
  return hasFlag(state,'rangers')||state.radiantUnlocked;
}

export function lockedRockyCave(state) {
  return show(state,[narrate(woodlandObjective(state))],{dismissible:true});
}

export function interactWoodland(state,target,map) {
  if(target.id==='billy')return billyDialogue(state);
  if(target.id===beetleGuard)return beetleNest(state);
  if(target.id==='hazel')return hazel(state);
  if(target.id==='grayson')return grayson(state);
  if(target.id==='trail-keeper')return trailKeeper(state);
  if(target.id==='beaver-a'||target.id==='beaver-b')return beaverDialogue(state,target);
  if(target.id==='mary')return mary(state);
  if(target.id==='robert')return robert(state);
  if(target.id==='henry')return henry(state);
  if(target.id==='george'){
    if(state.radiantUnlocked)return show(state,rangerLines.georgePurified,{dismissible:true});
    return knowsDisplacement(state)?show(state,rangerLines.georgeFirst,{dismissible:true}):
      show(state,rangerLines.georgeFirst,{flags:['displaced-gatherers']});
  }
  if(target.id==='martha')return show(state,state.radiantUnlocked?rangerLines.marthaPurified:rangerLines.marthaFirst,{dismissible:true});
  if(target.id==='campfire')return show(state,rangerLines.campfire,{dismissible:true});
  if(target.id==='camp-map-table'){
    if(!state.regionalMapAcquired&&hasFlag(state,'henry-map-offer')){
      return show(state,lines.regionalMapAcquisition,{next:'regional-map'});
    }
    return show(state,rangerLines.mapTable,{dismissible:true});
  }
  if(target.id==='camp-sign')return show(state,rangerLines.campSign,{dismissible:true});
  switch(target.kind){
    case 'damaged-trees': return damagedTrees(state,target);
    case 'overlook': return scenicOverlook(state,target);
    case 'mightstone': {
      if(!canCollectMightstone(state))return show(state,laterLines.quartz,{dismissible:true});
      const pages=hasFollower(state,'halo')?laterLines.mightstone:laterLines.mightstone.filter(([speaker])=>speaker!=='halo');
      return show(state,pages,{next:'woodland-mightstone',scene:{id:mightstone,x:target.x,y:target.y}});
    }
    case 'inspection': return show(state,[narrate(target.narration)],{dismissible:true});
    case 'clearing': {
      const staged=startExplorationEvent(state,map,map.events[0]);
      return staged!==state?staged:show(state,state.radiantUnlocked?
        hollowLines.hollowRepeatPurified:hollowLines.hollowRepeat,{dismissible:true});
    }
    case 'station': return gatheringStation(state,target);
    case 'boundary': return stopAtWoodlandBoundary(state,target,state.facing);
    case 'herbs': return show(state,[narrate('Medicinal herbs grow near the brook.')],{dismissible:true});
    case 'berry': {
      const updated=harvestBerry(state,target.id);
      if(updated===state)return show(state,[narrate('The berries have already been picked.')],{dismissible:true});
      const gains=updated.party.map((hero,i)=>({name:hero.name,hp:hero.hp-state.party[i].hp}));
      const healed=gains.filter(hero=>hero.hp>0);
      const sameAmount=healed.every(hero=>hero.hp===healed[0].hp);
      const names=new Intl.ListFormat('en',{style:'long',type:'conjunction'});
      let recovery='No HP is recovered.';
      if(healed.length===1)recovery=healed[0].name+' recovers '+healed[0].hp+' HP.';
      else if(healed.length&&sameAmount){
        const who=healed.length===updated.party.length?'Each party member recovers':
          names.format(healed.map(hero=>hero.name))+' each recover';
        recovery=who+' '+healed[0].hp+' HP.';
      }
      else if(healed.length)recovery=names.format(healed.map(hero=>hero.name+' recovers '+hero.hp+' HP'))+'.';
      return show(updated,[narrate('The party shares the berries. '+recovery)],{next:'woodland-berry'});
    }
    case 'sign': return show(state,[say('',target.narration??target.directions.join('\n'))],{dismissible:true});
    case 'oak':
    case 'rock':
    case 'scene': {
      const scene=target.kind==='scene'?'reflection':target.kind;
      if(!hasFollower(state,'halo')||state.radiantUnlocked||hasFlag(state,target.id)){
        const repeat=lines[scene+'Repeat']??[narrate('The brook flows quietly past the bank.')];
        return show(state,repeat,{dismissible:true});
      }
      return show(state,lines[scene],{flags:[target.id],
        scene:{id:scene,x:target.x,y:target.y}});
    }
    case 'tree': {
      const pages=hasFollower(state,'halo')?lines.fallenTree:lines.fallenTree.slice(-1);
      return show(state,pages,{flags:[fallenTree],scene:{id:'fallenTree',x:target.x,y:target.y}});
    }
    case 'stone':
      if(!canCollectSpiritstone(state))return state;
      return show(state,[lines.spiritstone[0],lines.spiritstone[hasFlag(state,'mary-spiritstone')?1:2],
        ...lines.spiritstone.slice(3)],{next:'woodland-spiritstone',
        scene:{id:'spiritstone',x:target.x,y:target.y}});
    default: return null;
  }
}

export function woodlandObjective(state) {
  if(state.quest==='looking')return 'Find someone in Willowbrook Village who needs help.';
  if(state.quest==='tipped')return 'Investigate the rustling bush by Hazel’s house in southwest Willowbrook Village.';
  if(state.quest!=='ready')return null;
  return hasFlag(state,'rangers')?'Find Gaunt’s cave and ask him about the missing Flying Wibble.':
    'Ask the rangers at their encampment for help finding the missing Flying Wibble.';
}
