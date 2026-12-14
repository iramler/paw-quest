import {isGauntBattleMap,redesignedCaveId} from '../data/gaunt-cave.js';
import {chamberPurification,finaleScenes} from '../data/chapter-finale.js';
import {recoveryPresentation} from '../data/defeat-recovery.js';
import {recruitTemporary} from './temporary-party.js';
import {finishEncounter} from './woodland.js';

export const finaleDialogue=(state,scene,next=null,choice=null)=>({
  ...state,dialogue:{lines:finaleScenes[scene],page:0,next,choice},
});

export function beginGauntConfrontation(state) {
  if(state.startGaunt)return state;
  return state.radiantUnlocked ? finaleDialogue(state,'cleansed')
    : finaleDialogue(state,state.gauntAttempted?'retry':'confrontation','gaunt-intro','gaunt');
}

// Ordinary and scripted defeats share the same mechanical checkpoint recovery.
export function finishStoryBattle(state,battle,guardId) {
  const next=finishEncounter(state,battle.bossStory?{...battle,radiantUnlocked:false}:battle,guardId);
  if (battle.bossStory&&battle.outcome==='victory') {
    const captive=battle.foes.find(foe=>foe.definition==='angel');
    const scene=finaleDialogue(next,'purification','purification');
    if(state.mapId===redesignedCaveId)scene.dialogue.lines=chamberPurification;
    // This data is part of the pending scene. The existing save boundary
    // commits the roster, resources and unlock together after the rescue.
    scene.dialogue.captiveResources={hp:captive.hp/captive.stats.hp,mp:captive.mp/captive.stats.mp};
    return scene;
  }
  if (battle.outcome!=='defeat') return next;
  const recovery=recoveryPresentation(battle.party,state.recoverySeen??[]);
  if (!recovery) return next;
  const verdict=battle.bossStory?finaleScenes[battle.failure==='captive'?'captiveFailure':'gauntDefeat']:[];
  return {...state,party:battle.party,dialogue:{
    lines:[...verdict,...recovery.before],page:0,next:'recovery-checkpoint',checkpoint:next,recovery,
  }};
}

export function showRecoveryCheckpoint(dialogue) {
  return {...dialogue.checkpoint,dialogue:{
    lines:dialogue.recovery.after,page:0,next:'recovery-finished',recovery:dialogue.recovery.key,
  }};
}

export function markRecoverySeen(state,key) {
  return {...state,recoverySeen:[...new Set([...(state.recoverySeen??[]),key])]};
}

export function commitPurification(state,data,captiveResources) {
  if (state.radiantUnlocked||!isGauntBattleMap(state.mapId)||!state.gauntAttempted) return state;
  return recruitTemporary({...state,radiantUnlocked:true,finale:'escort'},'angel',data,captiveResources);
}

export function welcomeAngel(previous,next) {
  if (previous.mapId==='village'||next.mapId!=='village'||next.finale!=='escort') return next;
  return {...next,finale:'report'};
}

export const reportedToElder=state=>['homecoming','bedtime','complete'].includes(state.finale);

export function chapterObjective(state) {
  if(state.finale==='escort') return 'Bring Angel back to Willowbrook.';
  if(state.finale==='report') return 'Tell Elder Whiskerpaw what happened.';
  if(state.finale==='homecoming') return 'Go home and speak with Lyra’s parents.';
  if(state.finale==='bedtime') return 'Go to bed when you’re ready to end Chapter 1.';
  if(state.finale==='complete') return 'Chapter 1 complete. Willowbrook and the trail are open to explore.';
}
