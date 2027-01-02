import {gauntReflection} from '../data/chapter-finale.js';
import {buckSparring,buckSparringHelp} from '../data/buck-sparring.js';
import {mapsForEdition,saveEditionMatches} from '../data/game-editions.js';
import {beetleGuard,brooksideId,deepWoodlandId,entranceId,gatheringId,hollowSpring,isPhase4RelocationTile,mightstone,onSteppingStone,rockyFoothillsId,steppingStoneFlag,phaseOneMapForState,villageGrayson,woodlandEdition,woodlandVillageDepartures} from '../data/woodland-phase1.js';
import {removedGatheringBridgeTiles} from '../data/woodland-phase2-layouts.js';
import {woodlandLines} from '../data/woodland-phase1-dialogue.js';
import {
  awardEnhancement,canCollectMightstone,canCollectSpiritstone,crossSteppingStones,finishWoodlandDialogue,interactWoodland,
  lockedRockyCave,openRockyCave,
  readWoodlandProgress,stopAtWoodlandBoundary,woodlandTarget,
} from './woodland-phase1.js';
import {chairApproaches,changedWillowbrookTiles,elderChairEvent,unseatedFarewell} from '../data/willowbrook-remediation.js';
import {enterProximityEvent,startExplorationEvent} from './proximity-events.js';
import {readPlaytime} from './playtime.js';
import {temporaryActor} from './temporary-party.js';
import {beginGauntConfrontation,commitPurification,finaleDialogue,markRecoverySeen,reportedToElder,showRecoveryCheckpoint,welcomeAngel} from './chapter-finale.js';
import {directions, travelDirections, canTravel, recruit, startExploration, step, walkable} from './exploration.js';
import {mapWithNpcPositions,validateNpcPositions} from './npc-positions.js';
import {placeAt,sameElevation,validSavedElevation} from './elevation.js';
import {applyUpgrade, deriveStats, cumulativeXp} from './calculations.js';
import {canoeTiles,maps,mirrorPosition,villageMap,woodlandOpen} from '../data/willowbrook.js';
import {caveSpring,caveTreasure,caveZone,gauntRoomMap,redesignedCaveId} from '../data/gaunt-cave.js';
import {caveAreaAt,caveFlags,redesignedCaveForState,sawCave,shrineInspect} from '../data/gaunt-cave-redesign.js';
import {caveLines} from '../data/gaunt-cave-dialogue.js';
import {finaleScenes} from '../data/chapter-finale.js';
import {migrateCaveSave} from './gaunt-cave-save.js';
import {collectGuardedTreasure,recoverAtSpring,springAppearance,springCheckpoints} from './woodland.js';

import {inspections} from '../data/environment-inspection.js';
import {narrate} from '../data/dialogue.js';
import {enhancementCue} from '../data/stat-enhancements.js';
import {scripts,dinners} from '../data/willowbrook-dialogue.js';

export const difficulties = {
  easy: 'Springs fully restore HP and MP and can be reused. Fleeing always succeeds.',
  normal: 'Springs restore half of max HP and MP once per zone visit. Fleeing gets easier with each attempt.',
  hard: 'Chapter 1 springs are dry. Fleeing succeeds 75% of the time. Level-ups restore only stat growth.',
};

export const objectives = {
  opening:'Visit Elder Whiskerpaw in his cottage northeast of the square.',
  looking:'Find someone in Willowbrook who needs help.',
  tipped:'Investigate the rustling bush by Hazel’s house in southwest Willowbrook.',
  escort:'Bring the Flying Wibble back to Elder Whiskerpaw.',
  ready:'Find Gaunt in his cave beyond the woodland trail.',
};
export const people = Object.fromEntries([
  ['lyra','Lyra'],['halo','Halo'],['gaunt','Gaunt'],['angel','Angel'],['unknown','???'],['notification',''],['grayson','Grayson'],['mary','Mary'],['trail-keeper','Trail Keeper'],
  ['robert','Robert'],['henry','Henry'],['george','George'],['martha','Martha'],['billy','Billy'],
  ...['home','elder','village'].flatMap(id=>maps[id].npcs.filter(npc=>!npc.object).map(npc=>[npc.id,npc.name])),
]);
function hero(id, data, xp = 0, level = 1) {
  const character = data.characters[id];
  const stats = deriveStats(character, level, data.balance,{},data.characters);
  return {id,definition:id,name:character.name,level,xp,bonuses:{},stats,hp:stats.hp,mp:stats.mp};
}
const home = {mapId:'home',x:3,y:3};
export function newGame(data, difficulty = 'normal', edition) {
  if (!Object.hasOwn(difficulties, difficulty)) throw new Error('Invalid difficulty');
  return {
    ...startExploration(maps,home.mapId,home.x,home.y),
    ...(edition===woodlandEdition?{edition,woodland:{flags:[],harvested:[]},regionalMapAcquired:false}:{}),
    checkpoint:{...home},difficulty,quest:'opening',party:[hero('lyra',data)],
    treasures:[],scriptedDefeats:[],bestiary:[],springs:{},
    encounter:{zone:null,steps:0,threshold:null},chapter:1,playtime:readPlaytime(),
    opening:{wakeSeen:false,titleSeen:false,dinner:0,tutorial:null,buckCleared:false},
    dialogue:{lines:scripts.wake,page:0,next:'wake'},
  };
}
export function changeDifficulty(state, difficulty) {
  if (state.mapId !== 'home' || !Object.hasOwn(difficulties,difficulty)) return state;
  return {...state,difficulty,checkpoint:{...home}};
}
export function mapForState(state, activeMaps=mapsForEdition(state.edition)) {
  if(state.mapId==='village'){
    const village=villageMap(state,activeMaps.village);
    return village.redesignVillage&&state.radiantUnlocked?
      {...village,npcs:[...village.npcs,villageGrayson]}:village;
  }
  if(state.mapId===redesignedCaveId)return redesignedCaveForState(state);
  if(state.mapId==='gaunt_room')return gauntRoomMap(state);
  const map=activeMaps[state.mapId];
  if(map?.scriptedResidents)return mapWithNpcPositions(state,map);
  return map?.redesign?mapWithNpcPositions(state,phaseOneMapForState(state,map)):map;
}
export function findTarget(state, activeMaps = mapsForEdition(state.edition)) {
  const [dx,dy] = directions[state.facing];
  const map=mapForState(state,activeMaps);
  // Furniture can span several collision tiles around a single anchor.
  const furniture = state.mapId === 'home' && state.y + dy <= 2 && state.x + dx <= 2 &&
    state.x + dx >= 1 && state.y + dy >= 1;
  const x=state.x+dx,y=state.y+dy;
  if(!sameElevation(map,state.x,state.y,x,y))return undefined;
  const target=map.npcs.find(n => (n.x===x&&n.y===y)||n.footprint?.some(([tx,ty])=>tx===x&&ty===y))
    ?? (furniture ? map.npcs.find(n => n.id==='bed') : undefined)
    ?? (['foothills',rockyFoothillsId].includes(state.mapId) && map.doors.find(d=>['cave_outer',redesignedCaveId].includes(d.map)&&d.x===x&&d.y===y)
      ? {id:'cave_entrance',name:'Gaunt’s Cave'} : undefined)
    ?? (state.mapId==='village' && woodlandOpen(state) && x===46 && y===14
      ? {id:'exit',name:state.edition===woodlandEdition?'Woodland Entrance':'Woodland trail'} : undefined);
  if(target||map.doors.some(door=>door.x===x&&door.y===y))return target;
  if(map.redesign)return woodlandTarget(state,map,x,y);
  return (inspections[state.mapId]??[]).find(item=>
    item.tiles?item.tiles.some(([tx,ty])=>tx===x&&ty===y):
      x>=item.x&&x<item.x+item.area[0]&&y>=item.y&&y<item.y+item.area[1]);
}

const cue = (state, lines, next = null, choice = null) => ({...state,dialogue:{lines,page:0,next,choice}});
const say = (state, id, text, next = null, choice = null) => cue(state,[[id,text]],next,choice);
const play = (state, script, next, choice) => cue(state,scripts[script],next,choice);
const yesNo = ['Yes','No'];
const buckPracticeChoices=[buckSparring.standard.label,buckSparring.advanced.label];
const options = {
  hat:yesNo, dragons:yesNo, wibbles:yesNo, rest:yesNo, bedtimeConfirm:yesNo,
  bedtime:['Rest and recover','Go to sleep — End Chapter 1','Cancel'],
  'buck-practice-intro':[...buckPracticeChoices,'Continue to the woodland'],
  'buck-practice':[...buckPracticeChoices,'Maybe later'],
  'buck-master-practice':[...buckPracticeChoices,buckSparring.master.label,'Maybe later'],
  tutorial:["Yes, please!","I think I'm ready!"],
  mentor:['Remind me about adventuring.','Just saying hello!'],
  tutorialReminder:yesNo,
  mirror:['Easy','Normal','Hard'],
  gaunt:['Step forward','Not yet'],
  'beetle-nest':['Approach the nest','Step back'],
};
const flavor = {
  portrait:'A younger Whiskerpaw stands with a group of travelers. One has enormous antlers.',
  sign:'East: Woodland Trail. West: Willowbrook Square.',
  desk:'A map shows the brook, the trail, and a rocky rise well beyond the village.',
};
export function dialogueChoices(dialogue) {
  return dialogue && dialogue.page===dialogue.lines.length-1 ? options[dialogue.choice] : undefined;
}
const restAtHome=state=>({...state,checkpoint:{...home},
  party:state.party.map(member=>({...member,hp:member.stats.hp,mp:member.stats.mp}))});

function choose(state, index) {
  const choice = dialogueChoices(state.dialogue);
  if (!choice || !Number.isInteger(index) || !choice[index]) return state;
  const closed={...state,dialogue:null};
  switch (state.dialogue.choice) {
    case 'hat': return cue(closed,[...scripts[index===0?'thimbleYes':'thimbleNo'],...scripts.thimbleThanks]);
    case 'dragons': {
      if (index===0) return play(closed,'foxYes');
      const repeated=state.dialogue.lines.at(-1)[0]==='poppy';
      const persuasion=state.edition===woodlandEdition?scripts.foxNo:[scripts.foxNo[0],['poppy','Are you sure?']];
      return cue(closed,repeated?[...scripts.foxStraighten,...persuasion]:persuasion,null,'dragons');
    }
    case 'wibbles': return index===0 ? finaleDialogue(closed,'wibblesYes') : finaleDialogue(closed,'wibblesNo',null,'wibbles');
    case 'rest': return index===0 ? restAtHome(closed) : closed;
    case 'bedtime': {
      if(index===0)return restAtHome(closed);
      if(index===2)return closed;
      return say(closed,'','Are you ready to end Chapter 1? You can continue exploring after completing the chapter.',null,'bedtimeConfirm');
    }
    case 'bedtimeConfirm': return index===0 ? finaleDialogue(closed,'bedtime','chapter-finish') : closed;
    case 'buck-practice-intro':
    case 'buck-practice':
    case 'buck-master-practice': {
      const intro=state.dialogue.choice==='buck-practice-intro';
      const tiers=state.dialogue.choice==='buck-master-practice'?['standard','advanced','master']:['standard','advanced'];
      const tier=tiers[index];
      if(!tier)return intro?buckFarewell(closed):rememberConversation(closed,state.dialogue);
      const pages=intro?buckSparringHelp.lesson:[buckSparringHelp.ready];
      const next=cue(closed,pages,'buck-practice-start');
      return {...next,dialogue:{...next.dialogue,sparringTier:tier}};
    }
    case 'tutorial': {
      const opening={...state.opening,tutorial:index===0?'completed':'declined'};
      const lesson=index===0 ? [...scripts.tutorialYes,...scripts.tutorial] : scripts.tutorialNo;
      const ready={...closed,opening};
      if(state.edition!==woodlandEdition)return cue(ready,[...lesson,...scripts.farewell],'ready');
      if(index===0){
        const map=mapForState(ready);
        for(const to of chairApproaches){
          const event={...elderChairEvent,variants:elderChairEvent.variants.map(variant=>(
            {...variant,staging:[{actor:'elder',to}]}
          ))};
          const staged=startExplorationEvent(ready,map,event);
          if(staged!==ready)return staged;
        }
      }
      const pages=index===0?lesson.slice(1):lesson;
      return cue(ready,[...pages,...unseatedFarewell],'ready');
    }
    case 'mentor': return index===0?say(closed,'elder','Are you sure you’d like to hear the adventuring lesson again?',null,'tutorialReminder'):play(closed,'mentorHello');
    case 'tutorialReminder': {
      if(index!==0)return closed;
      const reminder=play(closed,'tutorial');
      return {...reminder,dialogue:{...reminder.dialogue,dismissible:true}};
    }
    case 'beetle-nest': {
      const examined=finishWoodlandDialogue(closed,state.dialogue);
      return index===0?{...examined,startGuard:beetleGuard}:examined;
    }
    case 'gaunt': return index===0?{...closed,gauntAttempted:true,startGaunt:true}:closed;
    case 'mirror': return changeDifficulty(closed,Object.keys(difficulties)[index]);
  }
}
const ordinaryConversations=new Set([
  'mother','father','thimble','foxes','pebble','moss','dock','eugene',
  'trail-keeper','lookout','chipmunk','beaver-a','beaver-b','goat','hazel','buck','elder',
]);

function rememberConversation(state,dialogue) {
  const key=dialogue.memory;
  if(!key||state.conversations?.includes(key))return state;
  return {...state,conversations:[...(state.conversations??[]),key]};
}

export function canCancelDialogue(state) {
  const dialogue=state?.dialogue;
  return !!dialogue&&(['bedtime','bedtimeConfirm'].includes(dialogue.choice)||dialogue.dismissible||!!dialogue.memory&&state.conversations?.includes(dialogue.memory)===true)&&!dialogue.next;
}

export function cancelVillageDialogue(state) {
  return canCancelDialogue(state)?{...state,dialogue:null}:state;
}

function ordinaryDialogue(before,after,target) {
  const dialogue=after.dialogue;
  if(!dialogue||dialogue.next||['tutorial','buck-practice','buck-practice-intro','mentor','gaunt','rest','bedtime','bedtimeConfirm','mirror'].includes(dialogue.choice))return after;
  const actor=['finn','poppy'].includes(target?.id)?'foxes':target?.id;
  if(!ordinaryConversations.has(actor))return {...after,dialogue:{...dialogue,dismissible:true}};
  let context=['foxes','moss'].includes(actor)&&before.quest==='opening'?'opening':
    ['hazel','buck','elder','thimble'].includes(actor)?before.quest:actor==='chipmunk'?before.difficulty:'ordinary';
  if(before.radiantUnlocked&&['foxes','moss','hazel','thimble','pebble','eugene','buck'].includes(actor))
    context=actor==='buck'&&reportedToElder(before)?'reported':'purified';
  if(['mother','father'].includes(actor)) {
    if(reportedToElder(before))context='reported';
    else if(before.radiantUnlocked)context='awaiting-report';
    else if(before.followers.some(follower=>follower.id==='halo'))context='with-halo';
  }
  if(actor==='elder'&&reportedToElder(before))context='reported';
  if(actor==='trail-keeper'&&before.radiantUnlocked)context=reportedToElder(before)?'reported':'rescued';
  if(actor==='lookout'&&before.scriptedDefeats?.includes('guard_boar'))context='guard-cleared';
  return {...after,dialogue:{...dialogue,memory:actor+':'+context}};
}

export function interactVillage(state, data, activeMaps = mapsForEdition(state.edition), selection) {
  if(state.scriptedEvent)return state;
  if (state.chapterTitle) return {...state,chapterTitle:false,opening:{...state.opening,titleSeen:true}};
  if (state.dialogue) {
    const {lines,page,next} = state.dialogue;
    if (page + 1 < lines.length) {
      let advanced={...state,dialogue:{...state.dialogue,page:page+1}};
      const effect=lines[page+1][2];
      const reward=enhancementCue(effect);
      if(effect==='regional-map-award'&&next==='regional-map')advanced={...advanced,regionalMapAcquired:true};
      if (reward?.id==='heartstone' && reward.phase==='award' && state.quest==='escort' && !state.opening.heartstone) {
        if(state.edition===woodlandEdition)advanced=awardEnhancement(advanced,'heartstone',data);
        const lyra=state.edition===woodlandEdition?advanced.party[0]:
          applyUpgrade(state.party[0],data.characters[reward.recipient],reward.stat,reward.tier,data.balance);
        advanced={...advanced,party:[lyra,data.balance.individualXp?hero('halo',data):hero('halo',data,lyra.xp,lyra.level)],opening:{...state.opening,heartstone:true}};
      }
      if (reward?.id==='spiritstone' && reward.phase==='award' &&
          next==='woodland-spiritstone' && canCollectSpiritstone(state)) {
        advanced=awardEnhancement(advanced,'spiritstone',data);
      }
      if(reward?.id===mightstone&&reward.phase==='award'&&next==='woodland-mightstone'&&canCollectMightstone(state)){
        advanced=awardEnhancement(advanced,mightstone,data);
      }
      if (reward?.id===caveTreasure && reward.phase==='award' && next===caveTreasure && !state.treasures.includes(caveTreasure)) {
        const {recipient,stat,tier}=reward;
        advanced={...advanced,treasures:[...state.treasures,caveTreasure],
          party:state.party.map(member=>member.id===recipient
            ? applyUpgrade(member,data.characters[recipient],stat,tier,data.balance) : member)};
      }
      return advanced;
    }
    if (dialogueChoices(state.dialogue)) {
      const selected=choose(state,selection);
      if(selected===state||!selected.dialogue||!state.dialogue.memory)return selected;
      let memory=state.dialogue.memory;
      if(state.dialogue.choice==='dragons'&&selection===0)memory='foxes:helped';
      if(state.dialogue.choice==='hat'&&state.edition===woodlandEdition)memory='thimble:hat-answered';
      return {...selected,dialogue:{...selected.dialogue,memory}};
    }
    const closed = rememberConversation({...state,dialogue:null},state.dialogue);
    if(next==='buck-practice-start')return {...closed,startBuckPractice:state.dialogue.sparringTier};
    if (next === 'gaunt-intro') return {...closed,gauntAttempted:true,startGaunt:true};
    if(state.dialogue.woodlandFlags){
      const remembered=finishWoodlandDialogue(closed,state.dialogue,data);
      return state.dialogue.stateOnComplete?{...remembered,...state.dialogue.stateOnComplete}:remembered;
    }
    if (next === 'purification') return commitPurification(closed,data,state.dialogue.captiveResources);
    if (next === 'elder-reported') return {...closed,finale:'homecoming'};
    if (next === 'parents-greeted') return {...closed,finale:'bedtime'};
    if (next === 'chapter-finish') return {...closed,finale:'complete'};
    if(next==='regional-map')return closed;
    if (next === 'recovery-checkpoint') return showRecoveryCheckpoint(state.dialogue);
    if (next === 'recovery-finished') return markRecoverySeen(closed,state.dialogue.recovery);
    if (next === 'wake') return {...closed,opening:{...state.opening,wakeSeen:true}};
    if (next === 'escort') return {...recruit(closed,'halo'),quest:next};
    if (next === 'ready') return {...closed,quest:next};
    if (next === 'buck-cleared') return {...closed,opening:{...state.opening,buckCleared:true}};
    if (Object.hasOwn(springCheckpoints,next)) {
      const restored=recoverAtSpring(closed,next);
      if(restored===closed)return closed;
      if(next===hollowSpring)return cue(restored,[['notification','Recovery checkpoint updated.']],'spring-report');
      return cue(restored,restored.party.map((hero,i)=>['',hero.name+' restored '+(hero.hp-closed.party[i].hp)+' HP and '+(hero.mp-closed.party[i].mp)+' MP.']),
        'spring-report');
    }
    if(next==='spring-report')return closed;
    if(next==='woodland-mightstone')return closed;
    if (next === caveTreasure) return closed;
    if (next === 'treasure') return collectGuardedTreasure(closed,data);
    return next ? {...closed,quest:next} : closed;
  }
  const target = findTarget(state,activeMaps);
  if(state.mapId===redesignedCaveId&&target){
    const cave=interactRedesignedCave(state,target.id);
    if(cave)return cave;
  }
  if(state.edition===woodlandEdition&&target){
    const woodland=interactWoodland(state,target,mapForState(state,activeMaps));
    if(woodland)return woodland;
  }
  return ordinaryDialogue(state, beginInteraction(state,data,activeMaps,target),target);
}
function interactRedesignedCave(state,id) {
  if(id==='cave_belongings')return cue(state,caveLines[state.radiantUnlocked?'livingAfter':'livingBefore']);
  if(id==='cave_shrine'){
    const {lines,flag}=shrineInspect(state);
    return {...state,dialogue:{lines,page:0,next:null,woodlandFlags:flag?[flag]:[]}};
  }
  if(id==='gaunt_confrontation'&&state.radiantUnlocked){
    const shrine=sawCave(state,caveFlags.shrineBefore)&&sawCave(state,caveFlags.shrineAfter)?caveLines.gauntShrine:[];
    if(state.followers.some(actor=>actor.id==='angel')&&!sawCave(state,caveFlags.gauntReflection)){
      return {...state,dialogue:{lines:gauntReflection(shrine),page:0,next:null,woodlandFlags:[caveFlags.gauntReflection]}};
    }
    return shrine.length?cue(state,[...shrine,...finaleScenes.cleansed]):finaleDialogue(state,'cleansed');
  }
  // The unpurified chamber is entered through its proximity event.
  if(id==='gaunt_confrontation'||id==='captive_angel')return state;
}

function buckFarewell(state,feedback) {
  return cue(state,[...(feedback?[feedback]:[]),...scripts.buckReady.slice(-2,-1),
    ...woodlandLines.buckFarewell,scripts.buckReady.at(-1)],'buck-cleared');
}

export function finishBuckPractice(state,outcome,tier='standard') {
  const feedback=buckSparring[tier][outcome]??buckSparringHelp.stopped;
  if(!woodlandOpen(state))return buckFarewell(state,feedback);
  const next=tier==='master'&&outcome==='victory'&&state.radiantUnlocked&&!state.buckMastered?{...state,buckMastered:true}:state;
  return cue(next,[feedback]);
}

function inviteBuckSparring(state) {
  if(!woodlandOpen(state)){
    return cue(state,[...scripts.buckReady.slice(0,-2),buckSparringHelp.intro],null,'buck-practice-intro');
  }
  if(!state.radiantUnlocked)return cue(state,[buckSparringHelp.repeat],null,'buck-practice');
  const reported=reportedToElder(state);
  const context=reported?'buck:reported':'buck:purified';
  const greeting=state.conversations?.includes(context)?[]:
    finaleDialogue(state,reported?'buckAfter':'buckBefore').dialogue.lines;
  const invitation=state.buckMastered?buckSparringHelp.mastered:buckSparringHelp.master;
  return cue(state,[...greeting,invitation],null,'buck-master-practice');
}

function beginInteraction(state,data,activeMaps,target) {
  const id=target?.id;
  if (!id) return state;
  if(id==='desk'&&state.edition===woodlandEdition){
    if(state.quest==='ready'&&!state.regionalMapAcquired)return cue(state,woodlandLines.regionalMapAcquisition,'regional-map');
    return say(state,target.name,flavor.desk,'regional-map');
  }
  if (id === 'elder') {
    if (state.radiantUnlocked&&!reportedToElder(state)) return finaleDialogue(state,'elder','elder-reported');
    if (reportedToElder(state)) return finaleDialogue(state,'elderAfter');
    if (state.quest==='opening') return play(state,'assignment','looking');
    if (state.quest==='escort') {
      const redesigned=state.edition===woodlandEdition;
      const rescue=redesigned?[
        ...scripts.rescue.slice(0,26),
        ['elder','The rangers know these woods well. Ask them at their encampment if they can help you find Halo’s friend.'],
        ...scripts.rescue.slice(37),
        ...woodlandLines.regionalMapOffer,
      ]:scripts.rescue;
      return cue(state,[...rescue,...(redesigned?woodlandLines.heartstone:scripts.heartstone),...scripts.tutorialPrompt],null,'tutorial');
    }
    if (state.quest==='ready') return say(state,'elder','Would you like an adventuring reminder?',null,'mentor');
    return cue(state,scripts.assignment.filter(([speaker])=>speaker==='elder').slice(-1));
  }
  if(id==='buck'&&state.edition===woodlandEdition&&state.quest==='ready')return inviteBuckSparring(state);
  if (state.radiantUnlocked) {
    if(id==='buck')return finaleDialogue(state,reportedToElder(state)?'buckAfter':'buckBefore');
    if(id==='finn'||id==='poppy')return finaleDialogue(state,'wibbles',null,'wibbles');
    if(id==='pebble')return finaleDialogue(state,'velma');
    if(['hazel','thimble','moss','eugene'].includes(id))return finaleDialogue(state,id);
  }
  if (id==='mother'||id==='father') {
    if(state.finale==='homecoming')return finaleDialogue(state,'homecoming','parents-greeted');
    if(reportedToElder(state))return finaleDialogue(state,id==='mother'?'momAfter':'dadAfter');
    if(state.radiantUnlocked)return finaleDialogue(state,'parentsBeforeReport');
    if(state.followers.some(follower=>follower.id==='halo'))return play(state,'parentsWithHalo');
  }
  if (id==='hazel') {
    if (state.quest==='opening') return play(state,'hazelBefore');
    if (state.quest==='looking') return play(state,'hazel','tipped');
    if (state.quest==='tipped') return play(state,'hazelRepeat');
    return play(state,'hazelWithHalo');
  }
  if (id==='bush') return state.quest === 'tipped' ? play(state,'discovery','escort') : state;
  if (id==='buck') {
    if (state.quest==='ready') {
      if(woodlandOpen(state))return cue(state,scripts.buckReady.slice(0,-1));
      return play(state,'buckReady','buck-cleared');
    }
    const script={opening:'buckBefore',looking:'buckLooking',tipped:'buckLooking',escort:'buckEscort'};
    return play(state,script[state.quest]);
  }
  if (id==='sign'&&state.edition===woodlandEdition)
    return say(state,'','East — Woodland Entrance\nWest — Willowbrook Village square');
  if (id==='exit'||id==='cave_entrance') return walkVillage(state,state.facing,activeMaps);
  if (id==='thimble') {
    if(state.quest==='opening')return play(state,'thimbleBefore');
    if(state.edition===woodlandEdition&&state.conversations?.some(key=>
      ['thimble:hat-answered','thimble:looking','thimble:tipped','thimble:escort','thimble:ready'].includes(key))){
      const repeat=cue(state,[
        narrate('Thimble straightens her hat.','hat'),
        ['thimble',"I've been keeping my chin up. It helps me see out from under the brim!"],
      ]);
      return {...repeat,dialogue:{...repeat.dialogue,dismissible:true}};
    }
    return play(state,'thimble',null,'hat');
  }
  if (id==='finn'||id==='poppy') {
    if(state.quest==='opening')return cue(state,[narrate('The siblings race past the well, roaring like dragons.')]);
    if(state.conversations?.includes('foxes:helped'))return say(state,id,'Thanks for playing with us, Lyra! Still practicing our roars.');
    return play(state,'foxes',null,'dragons');
  }
  if (id==='mother') return play(state,'mom');
  if (id==='father') {
    const dinner=state.opening.dinner;
    const lines=scripts.dad.map(line=>line[0]==='father'
      ? [line[0],line[1].replace('[FOOD]',dinners[dinner]),...line.slice(2)] : line);
    return cue({...state,opening:{...state.opening,dinner:(dinner+1)%dinners.length}},lines);
  }
  if (id==='mirror') return say(state,'lyra','What kind of adventure am I ready for?',null,'mirror');
  if (target.inspection) return cue(state,[narrate(target.text)]);
  if (id==='bed'&&state.finale==='bedtime')return say(state,'','What would you like to do?',null,'bedtime');
  if (id==='bed') return state.quest==='ready'
    ? say(state,'','Rest here?',null,'rest') : say(state,'lyra','I just woke up!');
  if(id==='moss'&&state.quest==='opening')return cue(state,[narrate('Moss is tending a small flower bed with exactly four flowers and waves to Lyra.')]);
  if(id==='moss'&&state.edition===woodlandEdition&&state.conversations?.includes('moss:ordinary'))
    return say(state,'moss',"Still four flowers. I checked this morning!");
  if(id==='eugene'&&state.conversations?.includes('eugene:ordinary'))return cue(state,[narrate('Eugene continues to watch the siblings play, quietly muttering something about webs.')]);
  if(id==='pebble'&&state.conversations?.includes('pebble:ordinary'))return cue(state,[
    ['pebble','Where did I leave my glasses this time? Oh! They’re on my head. Thanks again, Lyra!'],
    narrate('Velma touches the frames perched on her head.','glasses-on'),
  ]);
  if(['pebble','moss','dock','eugene'].includes(id))return play(state,id);
  if(id==='trail-keeper'&&reportedToElder(state))return finaleDialogue(state,'trailKeeperAfter');
  if(id==='trail-keeper'&&state.radiantUnlocked)return cue(state,[
    [target.name,'Back already? How was your adventure?'],
    ['lyra',"Something strange is happening to the animals. We met a bat named Gaunt who wasn't acting like himself."],
    ['lyra',"Halo and I managed to help him, but I don't think he's the only one."],
    [target.name,"Troubling news indeed. You should tell Elder Whiskerpaw what you've discovered."],
  ]);
  if(['beaver-a','beaver-b'].includes(id)&&state.temporaryCompanions?.includes('angel'))return cue(state,[
    ['Beaver',"Didn't you have just one of those little flying creatures earlier?"],
    ['Other Beaver',"Perhaps they're multiplying."],
    ['Beaver',"Don't be ridiculous. There are only two."],
    ['Other Beaver',"That's multiplying by two."],
    narrate('The beavers stare at each other.'),
    ['Beaver','Get back to work.'],
  ]);
  if(id==='goat'&&state.temporaryCompanions?.includes('angel'))return cue(state,[
    [target.name,"Well, would you look at that! I suppose that worried little wibble isn't so worried anymore."],
    narrate('The goat smiles at Angel.'),
    [target.name,"I'm glad you found your friend."],
  ]);
  if (id === 'trail-keeper') return say(state,target.name,'Slimes and squirrels live around this trail. Some have been acting strangely, so watch your step. If you run low on healing power, head home and rest.');
  if (id === 'lookout'&&state.scriptedDefeats?.includes('guard_boar'))return finaleDialogue(state,'lookoutAfter');
  if (id === 'lookout') return say(state,target.name,'There’s a boar guarding a chest north of the next trail. I wouldn’t try taking on that boar until both of you can heal each other. Once you challenge it, there’s no fleeing!');
  if(id==='chipmunk'){
    const treatment={
      easy:['Its waters can fully restore your health and magical strength.',
        "It'll also become your new resting place. Come back and use it whenever you need it!"],
      normal:['Its waters can restore some of your health and magical strength.',
        "It'll also become your new resting place. But its magic only works once each time you visit the woods, so don't waste it when you're already feeling your best!"],
      hard:['Its waters once restored health and magical strength, but the spring has dried up.',
        "You'll need to find somewhere else to rest."],
    }[state.difficulty];
    return cue(state,[[target.name,"There's a lovely spring farther up the trail. "+treatment[0]],[target.name,treatment[1]]]);
  }
  if (id === 'beaver-a') return say(state,target.name,'Whiskerpaw sent us to clear the fallen trees. My partner insists on measuring every branch twice. We’ll have the north spur open eventually.');
  if (id==='beaver-b')return cue(state,[
    [target.name,'I measured it twice because somebody ate the first measuring stick.'],
    ['Beaver','That was a snack. The measuring stick had lines on it.'],
    [target.name,'So did the snack. I put them there.'],
  ]);
  if (id === 'blocked_path') return say(state,'','Fallen trees block this spur while the beavers work. The path to the foothills continues east.');
  if (id === 'goat') return say(state,target.name,'There’s a ruckus in that cave. I heard wings flapping, and something that sounded like a very worried wibble.');
  if (id==='gaunt_confrontation'||id==='captive_angel') return beginGauntConfrontation(state);
  if (Object.hasOwn(springCheckpoints,id)) {
    const appearance=springAppearance(state,id);
    if(id===hollowSpring){
      if(appearance==='spring-dry')return cue(state,[narrate('The spring has dried up. Only a few damp stones remain.')]);
      if(appearance==='spring-used')return cue(state,[narrate("The spring's restorative properties have been temporarily depleted.")]);
      const text=state.difficulty==='easy'?"The spring's refreshing waters fully restore the party's HP and MP.":
        "The spring's refreshing waters restore some of the party's HP and MP.";
      return cue(state,[narrate(text)],id);
    }
    if (appearance==='spring-dry') return say(state,'','The spring has dried up.');
    if (appearance==='spring-used') return say(state,'',id===caveSpring?'The spring will recover when you leave the cave and return.':'The spring will recover when you leave the woods and return.');
    return say(state,'','Cool water slips between the stones. As you rest beside it, your strength returns. This is your new resting place.',id);
  }
  if (id === caveTreasure) {
    if (state.treasures.includes(id)) return say(state,'','The chest is empty.');
    return cue(state,[
      ['', 'Lyra finds a Strength Stone.', 'upgrade:cave_treasure:receive'],
      [null, 'The stone dissolves into sparks of warm light.', 'upgrade:cave_treasure:dissolve'],
      [null, '', 'upgrade:cave_treasure:celebrate'],
      ['notification', 'Strength Stone received! Lyra’s attack increased permanently by 2.', 'upgrade:cave_treasure:award'],
    ],caveTreasure);
  }
  if (id === 'boar_treasure') {
    if (state.treasures.includes(id)) return say(state,'','The chest is empty.');
    if (!state.scriptedDefeats.includes('guard_boar')) return say(state,'','The shadow-touched boar is guarding this chest.');
    return cue(state,[
      narrate('Lyra lifts the lid. A small stone glows in the bottom of the chest.','upgrade:boar_treasure:receive'),
      narrate('The stone floats toward Halo and dissolves into tiny points of light.','upgrade:boar_treasure:dissolve'),
      ['notification','Halo’s maximum MP increased permanently by 2.','upgrade:boar_treasure:award'],
    ],'treasure');
  }
  return flavor[id] ? say(state,people[id] ? id : target.name,flavor[id]) : state;
}
export function walkVillage(state, direction, activeMaps = mapsForEdition(state.edition)) {
  const [dx,dy]=travelDirections[direction]??[0,0];
  if (state.dialogue||state.chapterTitle||state.scriptedEvent||state.startGaunt) return state;
  const current=mapForState(state,activeMaps);
  if(dx&&dy){
    const facing=dx<0?'left':'right';
    const exit=state.mapId==='village'&&woodlandOpen(state)&&woodlandVillageDepartures.some(d=>
      (d.x===state.x+dx&&d.y===state.y+dy)||(d.x===state.x+dx&&d.y===state.y)||(d.x===state.x&&d.y===state.y+dy));
    if(exit||!canTravel(current,state,state.x+dx,state.y+dy))return {...state,facing};
  }
  if(state.mapId==='village'&&woodlandOpen(state)){
    if(state.edition===woodlandEdition){
      const departure=woodlandVillageDepartures.find(door=>door.x===state.x+dx&&door.y===state.y+dy);
      if(departure)return step(state,direction,{...activeMaps,village:{...current,doors:[...current.doors,departure]}});
    }else if(state.x+dx===46&&state.y+dy===14){
      return {...state,mapId:'lower',x:1,y:13,facing:direction,steps:state.steps+1,
        followers:state.followers.map(follower=>({...follower,x:1,y:13}))};
    }
  }
  if(state.mapId===rockyFoothillsId&&!openRockyCave(state)&&current.doors.some(door=>
    door.id==='T11'&&door.x===state.x+dx&&door.y===state.y+dy))return lockedRockyCave({...state,facing:direction});
  const boundary=current.boundaries?.find(point=>point.x===state.x+dx&&point.y===state.y+dy);
  if(boundary)return stopAtWoodlandBoundary(state,boundary,direction);
  const currentMaps=current===activeMaps[state.mapId]?activeMaps:{...activeMaps,[state.mapId]:current};
  let moved=welcomeAngel(state,step(state,direction,currentMaps));
  if(state.shrineSceneThisVisit&&(moved.mapId!==redesignedCaveId||caveAreaAt(moved.x,moved.y)!=='S')){
    const {shrineSceneThisVisit,...outside}=moved;
    moved=outside;
  }
  if(state.mapId==='home'&&moved.mapId==='village'&&!state.opening.titleSeen)return {...moved,chapterTitle:true};
  const map=activeMaps[state.mapId], gate=map.guardApproach;
  if(gate&&!woodlandOpen(state)&&moved.steps!==state.steps&&moved.mapId===state.mapId){
    const near=(x,y)=>x>=gate.x&&y>=gate.rows[0]&&y<=gate.rows[1];
    if(near(moved.x,moved.y)&&!near(state.x,state.y)){
      const buck=map.npcs.find(npc=>npc.id==='buck');
      return ordinaryDialogue(moved,beginInteraction(moved,null,activeMaps,buck),buck);
    }
  }
  const next=enterProximityEvent(state,boundaryFeedback(state,moved,map,state.x+dx,state.y+dy),current);
  return state.edition===woodlandEdition&&state.mapId===brooksideId?crossSteppingStones(state,next,current):next;
}

function boundaryFeedback(before,moved,map,x,y) {
  if(!map.boundaryThought||moved.mapId!==before.mapId||moved.steps!==before.steps)return moved;
  const boundary=x<=0||x>=map.tiles[0].length-1||y<=0||y>=map.tiles.length-1;
  if(boundary)return {...moved,dialogue:{lines:[narrate(map.boundaryThought)],page:0,next:null,dismissible:true}};
  return moved;
}

export function serializeSave(state) {
  if (state.dialogue||state.chapterTitle||state.startGaunt||state.startGuard||state.startBuckPractice||state.scriptedEvent) throw new Error('Finish the scene before saving.');
  const {dialogue,...game} = state;
  return JSON.stringify({format:'paw-quest',version:1,...(state.edition?{edition:state.edition}:{}),game});
}
function validPosition(map, x, y, defeats) {
  return walkable({...map,npcs:map.npcs.filter(n=>!n.roam&&(!n.guard||!defeats?.includes?.(n.id)))},x,y);
}
export function parseSave(text, data, {battleContinuation=false,edition}={}) {
  const save = JSON.parse(text);
  if (save?.format !== 'paw-quest' || save.version !== 1) throw new Error('Unsupported Paw Quest save version.');
  if(!saveEditionMatches(save.edition,edition)||!saveEditionMatches(save.game?.edition,edition)){
    throw new Error('This save belongs to a different Paw Quest version.');
  }
  const maps=mapsForEdition(edition);
  const redesigned=edition===woodlandEdition;
  let s = save.game;
  if(redesigned){
    if(!s?.opening||Object.hasOwn(s,'scriptedEvent'))throw new Error('Save is missing progress data.');
    s={...s,woodland:readWoodlandProgress(s.woodland)};
    s=migrateCaveSave(s,{battleContinuation});
    validateNpcPositions(s,maps);
  }
  if (s && !s.opening) {
    const ready=s.quest==='ready';
    s={...s,opening:{wakeSeen:true,titleSeen:true,dinner:0,tutorial:ready?'legacy':null,...(ready?{heartstone:true}:{})}};
    // New props and residents can occupy a tile that was legal in the preview.
    const map=s.mapId==='village'?villageMap(s):maps[s.mapId];
    if (map&&['home','village'].includes(s.mapId)&&!validPosition(map,s.x,s.y,s.scriptedDefeats)) {
      const nearby=Object.values(directions).map(([dx,dy])=>[s.x+dx,s.y+dy]);
      const free=nearby.find(([x,y])=>validPosition(map,x,y,s.scriptedDefeats));
      if (free&&Number.isInteger(s.x)&&Number.isInteger(s.y)&&s.x>0&&s.y>0&&s.x<map.tiles[0].length-1&&s.y<map.tiles.length-1 &&
          (map.npcs.some(n=>n.x===s.x&&n.y===s.y)||s.mapId==='home'&&s.x===4&&s.y===1)) {
        s={...s,x:free[0],y:free[1]};
      }
    }
  }
  if (s?.opening && !Object.hasOwn(s.opening,'buckCleared')) {
    const enteredWoodland=!!maps[s.mapId]?.zone || !!s.bestiary?.length || !!s.treasures?.length;
    const buckCleared=s.quest==='ready' && enteredWoodland;
    s={...s,opening:{...s.opening,buckCleared}};
    if (!buckCleared && s.mapId==='village' && s.x===46 && s.y===14) s={...s,x:45};
  }
  // Before the mirror moved beside the bed, this tile was walkable.
  if (s?.mapId==='home' && s.x===mirrorPosition.x && s.y===mirrorPosition.y) {
    s={...s,y:s.y+1};
  }
  // The original kitchen counter let players save on its front row.
  if (s?.mapId === 'home' && s.y === 2 && [8,9,10,11].includes(s.x)) {
    s = {...s,x:s.x===10 ? 11 : s.x,y:3};
  }
  const relocatedVillageTiles=[[22,9],[24,22],[24,24],[34,21],...canoeTiles];
  if(s?.mapId==='village'&&relocatedVillageTiles.some(([x,y])=>s.x===x&&s.y===y)){
    const map=villageMap(s);
    const available=Object.values(directions).map(([dx,dy])=>[s.x+dx,s.y+dy])
      .find(([x,y])=>walkable(map,x,y));
    if(available)s={...s,x:available[0],y:available[1]};
  }
  const changedTile=redesigned&&s&&changedWillowbrookTiles[s.mapId];
  if(changedTile&&s.x===changedTile.x&&s.y===changedTile.y){
    const map=mapForState(s);
    const available=Object.values(directions).map(([dx,dy])=>[s.x+dx,s.y+dy])
      .find(([x,y])=>walkable(map,x,y)&&!map.doors.some(door=>door.x===x&&door.y===y));
    if(available)s={...s,x:available[0],y:available[1]};
  }
  if(redesigned&&s?.mapId===gatheringId&&removedGatheringBridgeTiles.some(([x,y])=>s.x===x&&s.y===y)){
    const [x,y]=[[5,21],[12,15]].sort(([ax,ay],[bx,by])=>
      Math.abs(s.x-ax)+Math.abs(s.y-ay)-Math.abs(s.x-bx)-Math.abs(s.y-by))[0];
    s={...s,x,y};
  }
  // These props occupy tiles that were walkable in earlier versions.
  if(redesigned&&s&&maps[s.mapId]?.redesign){
    const map=mapForState(s);
    const occupiedByUpdatedProp=map.scenery.some(point=>point.kind==='sign'&&point.x===s.x&&point.y===s.y)||
      map.npcs.some(point=>point.id==='robert'&&point.x===s.x&&point.y===s.y)||
      isPhase4RelocationTile(s.mapId,s.x,s.y);
    if(occupiedByUpdatedProp&&!validPosition(map,s.x,s.y,s.scriptedDefeats)){
      const neighbor=Object.values(directions).map(([dx,dy])=>({x:s.x+dx,y:s.y+dy}))
        .find(({x,y})=>sameElevation(map,s.x,s.y,x,y)&&validPosition(map,x,y,s.scriptedDefeats)&&
          !map.doors.some(door=>door.x===x&&door.y===y));
      if(neighbor)s={...s,...neighbor};
    }
  }
  // The old west-bank bypass and the bank at the other end of the trunk
  // used to allow standing on either side of the blocked trail.
  if(redesigned&&s?.mapId===brooksideId&&s.y===22&&[11,12,13,14,20,21].includes(s.x)){
    const map=mapForState(s);
    const free=[23,21].find(y=>walkable(map,s.x,y));
    if(free!==undefined)s={...s,y:free};
  }
  if(redesigned&&s?.mapId===brooksideId){
    const map=mapForState(s);
    if(map.settledTreeTiles?.some(([x,y])=>x===s.x&&y===s.y)&&walkable(map,s.x,s.y+1)){
      s={...s,y:s.y+1};
    }
  }
  if(s&&(maps[s.mapId]?.zone===caveZone||s.mapId==='foothills')){
    const map=mapForState(s);
    if(Number.isInteger(s.x)&&Number.isInteger(s.y)&&s.x>=0&&s.y>=0&&s.x<map.tiles[0].length&&s.y<map.tiles.length&&
        (map.tiles[s.y][s.x]==='d'||!validPosition(map,s.x,s.y,s.scriptedDefeats))){
      const candidates=map.tiles.flatMap((row,y)=>Array.from(row,(_,x)=>({x,y})))
        .filter(({x,y})=>map.tiles[y][x]!== 'd'&&validPosition(map,x,y,s.scriptedDefeats));
      candidates.sort((a,b)=>Math.abs(a.x-s.x)+Math.abs(a.y-s.y)-Math.abs(b.x-s.x)-Math.abs(b.y-s.y));
      s={...s,...candidates[0]};
    }
  }
  if (!s || !Object.hasOwn(maps,s.mapId) || !validPosition(mapForState(s),s.x,s.y,s.scriptedDefeats) ||
      !validSavedElevation(maps[s.mapId],s) ||
      !Object.hasOwn(directions,s.facing) || !Object.hasOwn(difficulties,s.difficulty) ||
      !Object.hasOwn(objectives,s.quest) || (maps[s.mapId].zone&&!woodlandOpen(s)) || s.chapter !== 1 || !Number.isSafeInteger(s.steps) || s.steps < 0) {
    throw new Error('Invalid Willowbrook save.');
  }
  // The cave preview already reserved the unlock flag. A legacy purified
  // development save has earned the reward and can resume at the escort.
  if (s.finale===undefined&&s.radiantUnlocked===true&&woodlandOpen(s)) s={...s,finale:'escort'};
  if(s.finale==='resident')s={...s,finale:'report'};
  const finaleStages=['escort','report','homecoming','bedtime','complete'];
  const travelingWithAngel=finaleStages.includes(s.finale);
  // Older completion saves had already made Angel a resident. Restore the
  // playable member at current shared progress and keep completion intact.
  if(travelingWithAngel&&Array.isArray(s.party)&&s.party.length===2&&
      (s.temporaryCompanions===undefined||Array.isArray(s.temporaryCompanions)&&s.temporaryCompanions.length===0)){
    s={...s,temporaryCompanions:['angel'],party:[...s.party,temporaryActor('angel',s.party[0],data)]};
  }
  const temporary=s.temporaryCompanions??[];
  if(!Array.isArray(temporary)||new Set(temporary).size!==temporary.length||temporary.length>3||
    temporary.some(id=>!data.characters[id]?.temporary)||temporary.includes('angel')!==travelingWithAngel||
    (temporary.length&&s.quest!=='ready'))throw new Error('Invalid temporary companions.');
  if ((s.finale!==undefined&&(!finaleStages.includes(s.finale)||s.radiantUnlocked!==true||!woodlandOpen(s)))||
      (s.gauntAttempted!==undefined&&typeof s.gauntAttempted!=='boolean')||s.startGaunt||s.startGuard||s.startBuckPractice) {
    throw new Error('Invalid Chapter 1 finale progress.');
  }
  if(s.buckMastered!==undefined&&(!redesigned||s.buckMastered!==true||!s.radiantUnlocked||!woodlandOpen(s))){
    throw new Error('Invalid Buck sparring progress.');
  }
  if(s.recoverySeen!==undefined&&(!Array.isArray(s.recoverySeen)||
      new Set(s.recoverySeen).size!==s.recoverySeen.length||
      s.recoverySeen.some(id=>!Object.hasOwn(data.characters,id))))throw new Error('Invalid recovery presentation history.');
  const {opening}=s;
  if (!opening || opening.wakeSeen!==true || typeof opening.titleSeen!=='boolean' ||
      (!opening.titleSeen && s.mapId!=='home') || s.chapterTitle ||
      typeof opening.buckCleared!=='boolean' || (opening.buckCleared&&s.quest!=='ready') ||
      !Number.isInteger(opening.dinner) || opening.dinner<0 || opening.dinner>=dinners.length ||
      (s.quest==='ready' ? opening.heartstone!==true||!['completed','declined','legacy'].includes(opening.tutorial)
        : !!opening.heartstone||opening.tutorial!==null)) throw new Error('Save is missing progress data.');
  const expected = s.quest === 'ready' ? ['lyra','halo',...temporary] : ['lyra'];
  if (!Array.isArray(s.party) || s.party.length !== expected.length ||
      !s.checkpoint || !Object.hasOwn(maps,s.checkpoint.mapId) ||
      !walkable(maps[s.checkpoint.mapId],s.checkpoint.x,s.checkpoint.y) ||
      !['treasures','scriptedDefeats','bestiary'].every(key=>Array.isArray(s[key])) ||
      !s.springs || !s.encounter) throw new Error('Save is missing progress data.');
  if(redesigned){
    if(!Object.hasOwn(s,'regionalMapAcquired')){
      // Grandfather older saves in the woodland, including players who have
      // since returned to town with evidence of their travels.
      const explored=maps[s.mapId].zone||maps[s.checkpoint.mapId].zone||s.gauntAttempted||s.radiantUnlocked||
        s.bestiary.length||s.scriptedDefeats.length||s.treasures.some(id=>id!=='heartstone')||
        s.woodland.harvested.length||s.woodland.flags.some(flag=>flag!=='grayson-village');
      s={...s,regionalMapAcquired:!!explored};
    }else if(typeof s.regionalMapAcquired!=='boolean'){
      throw new Error('Invalid regional map progress.');
    }
  }
  const party = s.party.map((member,index) => {
    const id = expected[index];
    const max = data.balance.individualXp?data.balance.globalCap:Math.min(data.balance.globalCap,data.balance.chapterCap);
    if (member?.id !== id || !Number.isInteger(member.level) || member.level < 1 ||
        member.level > max || !Number.isSafeInteger(member.xp) ||
        member.xp < cumulativeXp(member.level,data.balance) ||
        (member.level < max && member.xp >= cumulativeXp(member.level+1,data.balance)) ||
        !member.bonuses || !Object.entries(member.bonuses).every(([key,value]) =>
          (redesigned?Object.hasOwn(data.balance.growth,key):['hp','mp','atk','def','spd'].includes(key)) && Number.isSafeInteger(value) && value >= 0) ||
        (temporary.includes(id)&&(Object.keys(member.bonuses).length||(!data.balance.individualXp&&(member.level!==s.party[0].level||member.xp!==s.party[0].xp)))) ||
        (id === 'lyra' && s.quest === 'ready' && !(member.bonuses.hp >= 5))) {
      throw new Error('Invalid party progression in save.');
    }
    const base = hero(id,data,member.xp,member.level);
    const stats = deriveStats(data.characters[id],member.level,data.balance,member.bonuses,data.characters);
    if (!['hp','mp'].every(key=>Number.isInteger(member[key]) && member[key] >= 0 && member[key] <= stats[key])) {
      throw new Error('Invalid party resources in save.');
    }
    return {...base,stats,bonuses:member.bonuses,hp:member.hp,mp:member.mp};
  });
  if(redesigned&&s.treasures.includes('spiritstone')&&
      (!s.scriptedDefeats.includes('guard_boar')||(party[1]?.bonuses.mp??0)<2)){
    throw new Error('Invalid Spiritstone progression.');
  }
  if(redesigned&&s.treasures.includes(mightstone)&&
      (!s.scriptedDefeats.includes(beetleGuard)||(party[0].bonuses.atk??0)<(s.treasures.includes(caveTreasure)?4:2))){
    throw new Error('Invalid Mightstone progression.');
  }
  const followerIds=s.quest==='escort'||s.quest==='ready' ? ['halo'] : [];
  followerIds.push(...temporary);
  const map=mapForState(s);
  const followers=followerIds.map(id=>{
    const saved=s.followers?.find?.(f=>f?.id===id);
    return saved&&validPosition(map,saved.x,saved.y,s.scriptedDefeats)
      &&validSavedElevation(map,saved)
      ? placeAt(map,{id},saved.x,saved.y) : placeAt(map,{id},s.x,s.y);
  });
  if(s.stepStoneEntry!==undefined&&(s.mapId!==brooksideId||!onSteppingStone(map,s.x,s.y)||
      ![19,23].includes(s.stepStoneEntry))){
    const {stepStoneEntry,...restored}=s;
    s=restored;
  }
  const zone=maps[s.mapId].zone??null;
  const counter=s.encounter;
  // Older V2 saves stored the template name during these two scenes.
  if(redesigned&&((s.mapId===deepWoodlandId&&counter.deferred==='upper')||
      (s.mapId===brooksideId&&counter.deferred==='middle')))counter.deferred=s.mapId;
  const deferred=counter.deferred!==undefined;
  const pendingStoneEncounter=s.mapId===brooksideId&&s.y===31&&[19,23].includes(s.x)&&
    s.woodland?.flags.includes(steppingStoneFlag);
  if(deferred&&(!redesigned||s.mapId!==deepWoodlandId&&!pendingStoneEncounter||zone!==counter.zone||
      counter.deferred!==map.region||counter.steps!==counter.threshold))throw new Error('Invalid deferred encounter.');
  if ((counter.tickRemainder!==undefined&&!(Number.isFinite(counter.tickRemainder)&&counter.tickRemainder>=0&&counter.tickRemainder<1))||
      !Number.isSafeInteger(counter.steps)||counter.steps<0||
      (counter.trailQuarter!==undefined&&(!Number.isInteger(counter.trailQuarter)||counter.trailQuarter<0||counter.trailQuarter>3))||
      (counter.threshold!==null&&(!Number.isSafeInteger(counter.threshold)||counter.threshold<1||
        counter.steps>counter.threshold||(!battleContinuation&&!deferred&&counter.steps===counter.threshold)))||
      (counter.seed!==undefined&&(!Number.isInteger(counter.seed)||counter.seed<0||counter.seed>0xffffffff))||
      !s.bestiary.every(entry=>entry&&typeof entry.id==='string'&&Number.isSafeInteger(entry.seen)&&
        Number.isSafeInteger(entry.defeated)&&entry.defeated>=0&&entry.seen>=entry.defeated)) {
    throw new Error('Invalid encounter progress.');
  }
  const encounter=zone===counter.zone?counter:{...counter,zone,steps:0,threshold:null};
  const lastSpecials=Object.fromEntries(party.flatMap(actor=>{
    const id=s.lastSpecials?.[actor.id], skill=data.skills?.[id];
    if (id==='radiant_blade'&&s.radiantUnlocked&&data.combos?.[id]?.participants.includes(actor.id)||
        skill&&data.characters[actor.id].skills.includes(id)&&actor.level>=(skill.level??1)) return [[actor.id,id]];
    return [];
  }));
  const bestiary=s.bestiary.map(({observed,...record})=>{
    const known=Array.isArray(observed)?[...new Set(observed.filter(id=>typeof id==='string'&&
      (Object.hasOwn(data.skills??{},id)||record.id==='gaunt'&&id==='heal')))]:[];
    return known.length?{...record,observed:known}:record;
  });
  const conversations=Array.isArray(s.conversations)?[...new Set(s.conversations.filter(key=>
    typeof key==='string'&&ordinaryConversations.has(key.split(':')[0])&&key.length<40))]:[];
  return placeAt(map,{...s,party,bestiary,encounter,dialogue:null,followers,playtime:readPlaytime(s.playtime),...(s.conversations!==undefined?{conversations}:{}),...(s.lastSpecials!==undefined?{lastSpecials}:{})},s.x,s.y);
}
