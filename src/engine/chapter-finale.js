import {finaleScenes} from '../data/chapter-finale.js';
import {recruitTemporary,dismissTemporary} from './temporary-party.js';
import {finishEncounter} from './woodland.js';

export const finaleDialogue=(state,scene,next=null,choice=null)=>({
  ...state,dialogue:{lines:finaleScenes[scene],page:0,next,choice},
});

export function beginGauntConfrontation(state) {
  if(state.startGaunt)return state;
  return state.radiantUnlocked ? finaleDialogue(state,'cleansed')
    : finaleDialogue(state,state.gauntAttempted?'retry':'confrontation','gaunt-intro','gaunt');
}

// All battle outcomes still go through the shared recovery and reward path.
export function finishStoryBattle(state,battle,guardId) {
  const next=finishEncounter(state,battle.bossStory?{...battle,radiantUnlocked:false}:battle,guardId);
  if (!battle.bossStory) return next;
  if (battle.outcome==='victory') return finaleDialogue(next,'purification','purification');
  return finaleDialogue(next,battle.failure==='captive'?'captiveFailure':'gauntDefeat','gaunt-recovered');
}

export function commitPurification(state,data) {
  if (state.radiantUnlocked||state.mapId!=='gaunt_room'||!state.gauntAttempted) return state;
  return recruitTemporary({...state,radiantUnlocked:true,finale:'escort'},'angel',data);
}

export function welcomeAngel(previous,next) {
  if (previous.mapId==='village'||next.mapId!=='village'||next.finale!=='escort') return next;
  return {...next,finale:'report'};
}

export function finishChapter(state){
  return {...dismissTemporary(state,'angel'),finale:'complete'};
}

export function chapterObjective(state) {
  if(state.finale==='escort') return 'Bring Angel back to Willowbrook.';
  if(state.finale==='report') return 'Tell Elder Whiskerpaw what happened.';
  if(state.finale==='complete') return 'Chapter 1 complete. Willowbrook and the trail are open to explore.';
}
