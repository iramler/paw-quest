import {buckSparring} from '../data/buck-sparring.js';
import {elevationLift} from './elevation-art.js';
import {beetleGuard,encampmentId,onSteppingStone} from '../data/woodland-phase1.js';
import {beginBuckPractice} from '../engine/buck-practice.js';
import {advanceExplorationEvent} from '../engine/proximity-events.js';
import {withPlaytestProgression,dataForEdition,mapsForEdition,progressionKey} from '../data/game-editions.js';
import {boarGuard,woodlandEdition} from '../data/woodland-phase1.js';
import {woodlandObjective} from '../engine/woodland-phase1.js';
import {stageWoodlandDialogue,woodlandCinematicDuration,woodlandSceneHold} from './woodland-staging.js';
import {placeWoodlandPlaytest,woodlandDestinations,woodlandPlaytestStates,woodlandPlaytestFixture} from './woodland-playtest.js';
import {chapterOneJournal} from '../data/chapter1-journal.js';
import {bestiaryDisclosure} from '../data/bestiary.js';
import {createPlaytimeClock,formatPlaytime} from '../engine/playtime.js';
import {cumulativeXp} from '../engine/calculations.js';
import {renderHistory} from './battle-interface-view.js';
import {levelPlaytestParty,placePlaytestParty,playtestDestinations,playtestParty} from './playtest-tools.js';
import {accessibilityControls,accessibilityPreferences,applyAccessibility,movementDelay} from './accessibility-settings.js';
import {combatPreferences,encounterPreferences,encounterSetting} from './encounter-settings.js';
import {encounterIntros} from '../data/encounter-intros.js';
import {encounterPose,planEncounterIntro} from './encounter-intro.js';
import {decodeImage,observeCanvasResolution} from './canvas-resolution.js';
import {chapterObjective,finishStoryBattle,reportedToElder} from '../engine/chapter-finale.js';
import {recruitmentCelebration} from '../data/chapter-finale.js';
import {rescueHealAudio,stageEarlierStory,storyBeatDuration,storyCutawayDuration} from './story-choreography.js';
import {paintStoryFade,stageBedtime,stageCaveCry,stageFinale} from './chapter-finale-art.js';
import {caveTreasure,caveZone,redesignedCaveId} from '../data/gaunt-cave.js';
import {caveAreaAt,caveAreaNames} from '../data/gaunt-cave-redesign.js';
import {advanceAmbient,discoveryPose,explorationCompassVisible,residentPose} from './willowbrook-staging.js';
import {scripts} from '../data/willowbrook-dialogue.js';
import {currentDialoguePage} from '../data/dialogue.js';
import {enhancementCue} from '../data/stat-enhancements.js';
import {enhancementDuration,enhancementFrame} from './stat-enhancement-art.js';
import {renderDialogueText} from './dialogue.js';
import {createDialoguePortrait,preloadDialoguePortraits} from './dialogue-portrait.js';
import {buckAside} from '../data/willowbrook.js';
import {directions,combineDirections,travelDistance} from '../engine/exploration.js';
import {
  difficulties, objectives, people, newGame, dialogueChoices, findTarget, finishBuckPractice,
  interactVillage, walkVillage, mapForState, serializeSave, parseSave, canCancelDialogue, cancelVillageDialogue,
} from '../engine/willowbrook.js';
import {musicTracks,v2ExplorationTracks,battleMusicTracks,encounterMusicTracks,chapterSceneTracks,explorationMusic,titleMusic,encounterSoundtrack} from '../data/music.js';
import {audioDefaults,audioPreferences,createAudioManager} from './audio-manager.js';
import {readSettings,sharedSettingsKey} from './audio-settings.js';
import {createBrowserAudio} from './browser-audio.js';
import {createOpeningAudio} from './willowbrook-audio.js';
import {setupFullscreen} from './fullscreen.js';
import {bindVirtualGamepad} from './virtual-gamepad.js';
import {createPainter,explorationView} from './willowbrook-art.js';
import {adjustPadControl,readGamepad} from './gamepad.js';
import {mountChapter1Party} from './chapter1-party.js';
import {appendBattleRecord,mountChapter1Records} from './chapter1-records.js';
import {moveOverviewFocus} from './chapter1-menu-layout.js';
import {deleteManualSave,isManualSlot} from './manual-save-management.js';
import {characterPortrait} from './character-portrait.js';
import {recordTravel,releaseDeferredEncounter,beginEncounter,springCheckpoints} from '../engine/woodland.js';
import {chapter1Monsters} from '../data/chapter1-monsters.js';
import {approvedMonster,enemySprite,loadEnemySprite} from './enemy-art.js';
import {specialDescription,titleCase} from './battle-session.js';
import {createBattleResultsAudio} from './battle-results-audio.js';
import {readingChoices,readingLabel,readingSpeed} from './battle-presentation.js';
import {battleSpeed,battleSpeeds} from './battle-interface-view.js';
import {createProductionBattle} from './production-battle.js';
import {decodeBattleContinuation,encodeBattleContinuation} from '../engine/battle-continuation.js';
import {createBattleContinuationStore} from './battle-continuation-store.js';
import {openFieldSpecials} from './field-specials.js';
import {createBattleSound,miracleImpact} from './battle-audio-cues.js';
import {createBattleSynth} from './battle-synth.js';
import {mountChapterEnding,mountRegionalMap} from './chapter1-release.js';

const byId = id => document.getElementById(id);
const panel=byId('panel'), dialogue=byId('dialogue'), notice=byId('notice');
const dialogueCopy=dialogue.querySelector('.dialogue-copy');
const game=document.querySelector('main');
const v2=game.hasAttribute('data-v2')?await import('../../v2/viewport.js'):null;
const edition=game.hasAttribute('data-chapter-one-redesign')?woodlandEdition:undefined;
const showPortrait=createDialoguePortrait(byId('portrait'),{decodeBudget:edition?800:0});
const maps=mapsForEdition(edition);
const saveOptions={edition};
const touchMedia=matchMedia(v2?'(any-pointer:coarse)':'(any-pointer:coarse) and (orientation:landscape)');
let virtualPad, touchHidden=false;
const controls={
  ArrowUp:'up', w:'up', ArrowDown:'down', s:'down',
  ArrowLeft:'left', a:'left', ArrowRight:'right', d:'right',
};
const recordsLabel='Bestiary & Battle History';
const entries=edition?['Party','Journal',recordsLabel,'Regional Map','Save','Load','Settings','Title Screen']:
  ['Party','Abilities','Journal','Bestiary','Save','Load','Settings','Title Screen'];
const compass=byId('compass');
const held=new Map();
let navigation,queuedStep, previousPad, padRepeatAt=0,comparisonButtonHeld=false;
const battleEntryKeys=new Set();
function clearMovement() { navigation?.cancel(); virtualPad?.reset(); held.clear(); queuedStep=undefined; }
function pressDirection(input, direction) {
  navigation?.cancel();
  if (held.get(input)!==direction) {
    queuedStep={input,direction};
    held.delete(input);
  }
  held.set(input,direction);
}
let delay=movementDelay('walk');
const comparisonPage=document.querySelector('[data-visual-comparison]');
const devMode=!comparisonPage&&new URLSearchParams(location.search).get('dev')==='1';
let departure;
let previewTerrain='lower', pendingApproach;
const approachImages={};
const privateV2=!!v2&&!game.hasAttribute('data-public-release');
const xmasPlaytest=privateV2&&devMode&&new URLSearchParams(location.search).get('xmas05')==='1';
const publicV2=!!v2&&game.hasAttribute('data-public-release')&&!devMode;
const publicSaves=publicV2?await import('../../v2/public-saves.js'):null;
const prefix=xmasPlaytest?v2.namespace(true)+'xmas05.':publicSaves?.publicPrefix??v2?.namespace(devMode);
const settingsKey=v2?prefix+'settings':devMode?(edition?'paw-quest.chapter1.dev.settings':'paw-quest.dev.settings'):
  comparisonPage?'paw-quest.visual.settings':sharedSettingsKey;
let comparison,buildComparisonVisit,comparisonVisit=false;
const saveKey=slot=>v2?prefix+'save.'+slot:progressionKey(slot,{
  edition,development:devMode,visual:!!comparisonPage,visit:comparisonVisit,
});
const battleStore=createBattleContinuationStore(()=>window.indexedDB,saveKey('battle-continuation'));
const activeMaps={...maps};
const playtime=createPlaytimeClock();
let gameSuspended=false, restoringBattle=false, playtimeDisplay, storyTransition;
let endingSession=false, importedEndingEligible=false, regionalMap;
let partyOverview, selectedPartyMember, pauseSelection;
let battleHistory=[], recordView={tab:'bestiary'};
let partyDetail, state, previous, painter, data, lastFrame, started=0, walkStarted=null, scene='loading', messageTimer, lastDialogue;
// A saved preview preference always wins, including changes from another tab.
const battleNotices=saved=>privateV2
  ? {...encounterPreferences({enemyAnnouncements:'extended',...saved}),...combatPreferences(saved)}
  : encounterPreferences(saved);
let settings={battleSpeed:1,battleTheme:'d',...audioDefaults,...accessibilityPreferences(),...battleNotices({})};
function changePreferences(patch) {
  settings={...settings,...patch};
  audio.setPreferences(settings);
  updateAccessibility();
  try {localStorage.setItem(settingsKey,JSON.stringify(settings));}
  catch {inform('This browser couldn’t save preferences.');}
}
function updateAccessibility() {
  applyAccessibility(document.documentElement,settings);
  const control=byId('movement');
  const running=settings.movement==='run';
  control.textContent=running?'Run':'Walk';
  control.setAttribute('aria-label',running?'Running. Switch to walking':'Walking. Switch to running');
  byId('touch-movement')?.setAttribute('aria-pressed',String(running));
}
function toggleMovement(){
  const movement=settings.movement==='run'?'walk':'run';
  changePreferences({movement});
}
let informedAudioBlock=false;
const audio=createAudioManager({tracks:{...(v2?v2ExplorationTracks():musicTracks),...encounterMusicTracks,...battleMusicTracks},backend:createBrowserAudio(),onBlocked:()=>{
  if (informedAudioBlock) return;
  informedAudioBlock=true;
  inform('Tap, click, or press a key to enable music.');
}});
const openingAudio=createOpeningAudio(audio);
const fieldCelebration=createBattleResultsAudio(audio);
const synth=createBattleSynth(audio);
const battleSounds=createBattleSound(synth);
function syncLocation() {
  const map=activeMaps[state.mapId];
  const area=map.caveLayout&&caveAreaNames[caveAreaAt(state.x,state.y)];
  byId('location').textContent=area?map.name+' · '+area:map.name;
}

function syncMusic() {
  if(!state){
    audio.setExploration(comparisonPage?'willowbrook':titleMusic);
    return;
  }
  const map=activeMaps[state.mapId];
  // The cinematic has already purified Gaunt when the rescue dialogue begins.
  const musicalState=state.dialogue?.next==='purification'?{...state,radiantUnlocked:true}:state;
  audio.setExploration(explorationMusic(musicalState,map)??'willowbrook');
}
let dialogueSince=0,dialogueHold=0,cinematic,releaseIntro,recentBattle,battlePadArmed=false;
const systemMotion=matchMedia('(prefers-reduced-motion: reduce)');
const reducedMotion={get matches(){return settings.reducedMotion||systemMotion.matches;}};
const dialogueGestures={hat:'thimble',glasses:'pebble',inspect:'elder','elder-gesture':'elder',
  'mother-gesture':'mother','father-gesture':'father'};
let ambientElapsed=0, previousFrameTime, ambientMap, campEnteredAt=0;
let productionBattle;
const battleRoot=document.createElement('section');
battleRoot.className='battle-ui production-battle';
battleRoot.dataset.mode='d';
battleRoot.setAttribute('aria-label','Battle');
battleRoot.hidden=true;
byId('screen').append(battleRoot);
const encounterSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];

function inform(message) {
  notice.textContent=message;
  clearTimeout(messageTimer);
  messageTimer=setTimeout(()=>{notice.textContent='';},5500);
}
function button(label,action,parent=panel) {
  const b=document.createElement('button');
  b.type='button';
  b.textContent=label;
  b.onclick=event=>{
    if(endingSession||['regional-map','ending-replay'].includes(scene)||label==='View Ending'){
      battleSounds.menu(b.dataset.menuBack!==undefined?'back':'confirm');
    }
    action(event);
  };
  parent.append(b);
  return b;
}
function line(text,parent=panel) {
  const p=document.createElement('p');
  p.textContent=text;
  parent.append(p);
  return p;
}
function row() {
  const div=document.createElement('div');
  div.className='row';
  panel.append(div);
  return div;
}
function heading(text,back) {
  const header=document.createElement('header'), h=document.createElement('h2');
  h.textContent=text;
  header.append(h);
  if (back) button('Back',back,header).dataset.menuBack='';
  panel.append(header);
}
function menuChoices() {
  return [...panel.querySelectorAll('button:not(:disabled),[data-menu-scroll],select:not(:disabled),input:not(:disabled):is([type=radio],[type=checkbox],[type=range])')];
}
function firstMenuChoice(choices) {
  return choices.find(choice=>!choice.closest('header'))??choices[0];
}
function show(mode) {
  scene=mode;
  if(mode!=='party-detail')partyDetail=undefined;
  if(mode!=='party-overview')partyOverview=undefined;
  if(compass)compass.hidden=true;
  if(mode!=='regional-map')regionalMap=undefined;
  if (mode==='battle') comparison?.setOpen(false);
  panel.dataset.mode=mode;
  byId('movement').hidden=true;
  if(!v2)byId('touch-movement').disabled=true;
  if(mode!=='battle')panel.setAttribute('aria-label','Game menu');
  panel.hidden=false;
  panel.replaceChildren();
  clearMovement();
  byId('menu').hidden=!state || endingSession || mode==='regional-map' || mode==='title' || mode==='new' || mode==='title-load' || mode==='battle' || mode==='approach' || mode==='story-transition';
  byId('dialogue').hidden=true;
  byId('prompt').hidden=true;
  // Let the caller add controls and set an explicit default before choosing a fallback.
  queueMicrotask(()=>{
    if (scene===mode&&!panel.hidden&&!panel.contains(document.activeElement)) {
      firstMenuChoice(menuChoices())?.focus({preventScroll:true});
    }
  });
}
function loadGame(nextState) {
  fieldCelebration.stop();
  if(edition)resetMenuSession();
  playtime.load(nextState.playtime);
  enterGame(nextState);
}
function enterGame(nextState) {
  if(endingSession)openingAudio.stop();
  endingSession=false;
  regionalMap=undefined;
  playtime.setActive(!gameSuspended&&!document.hidden);
  state=previous=nextState.encounter.seed===undefined
    ? {...nextState,encounter:{...nextState.encounter,seed:encounterSeed()}} : nextState;
  if(!edition)activeMaps.middle={...maps.middle,npcs:maps.middle.npcs.filter(n=>!n.guard||!state.scriptedDefeats.includes(n.id))};
  delay=movementDelay(settings.movement);
  started=performance.now()-delay;
  walkStarted=null;
  clearMovement();
  scene='play';
  panel.hidden=true;
  byId('chapter-title').hidden=true;
  syncLocation();
  syncMusic();
  renderDialogue();
}
let autoStatusAt=-Infinity, autoStatusTimer;
function timedSave(snapshot,clockSnapshot=playtime.snapshot()) {
  return serializeSave({...snapshot,playtime:clockSnapshot});
}
function save(slot,snapshot=state,{quiet=false,clockSnapshot}={}) {
  try {
    const envelope=JSON.parse(timedSave(snapshot,clockSnapshot));
    envelope.savedAt=new Date().toISOString();
    if(devMode)envelope.development=true;
    localStorage.setItem(saveKey(slot),JSON.stringify(envelope));
    if(slot!=='auto') inform('Saved to slot '+slot+'.');
    else if(!quiet&&performance.now()-autoStatusAt>=4200) {
      autoStatusAt=performance.now();
      const indicator=byId('save-indicator');
      indicator.hidden=false;
      indicator.textContent='✓ Autosaved';
      clearTimeout(autoStatusTimer);
      autoStatusTimer=setTimeout(()=>{indicator.hidden=true;indicator.textContent='';},1750);
    }
    return true;
  } catch {
    inform('Couldn’t save in this browser. Try exporting your game.');
    return false;
  }
}
function saveRecord(slot) {
  try {
    const raw=localStorage.getItem(saveKey(slot));
    return raw?{game:parseSave(raw,data,saveOptions),raw,savedAt:JSON.parse(raw).savedAt}:null;
  } catch {
    return null;
  }
}
const stored=slot=>saveRecord(slot)?.game;
function downloadSave(raw,label) {
  const url=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
  const link=document.createElement('a');
  link.href=url;
  link.download=(v2?'paw-quest-v2-':edition?'paw-quest-chapter1-':'paw-quest-')+label+'.json';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function latestAutosave() {
  const saved=stored('auto');
  if (saved) loadGame(saved);
  else inform('No readable autosave yet.');
}
async function readBattleContinuation() {
  const raw=await battleStore.read();
  if(raw===undefined)return {raw};
  try {return {raw,valid:decodeBattleContinuation(raw,data,saveOptions)};}
  catch {return {raw,invalid:true};}
}
async function resumeAdventure({raw,valid}) {
  if(scene!=='title'||restoringBattle)return;
  restoringBattle=true;
  panel.inert=true;
  let mounted=false;
  try {
    await battleStore.resume(raw,()=>{
      mounted=true;
      loadGame(valid.game);
      playtime.setActive(false);
      mountBattle(valid,undefined,valid);
    });
  } catch {
    if(mounted)productionBattle.cancelRestore();
    restoringBattle=false;
    panel.inert=false;
    title();
    inform('Couldn’t resume this battle. If it’s still available, try again from the title screen.');
    return;
  }
  restoringBattle=false;
  panel.inert=false;
  inform('');
  playtime.setActive(!gameSuspended&&!document.hidden);
  productionBattle.activateRestored();
}
function resetMenuSession() {
  recentBattle=null;
  battleHistory=[];
  recordView={tab:'bestiary'};
  selectedPartyMember=undefined;
  pauseSelection=undefined;
}

function title({focusEnding=false}={}) {
  endingSession=false;
  playtime.setActive(false);
  playtime.load();
  state=null;
  resetMenuSession();
  comparisonVisit=false;
  syncMusic();
  openingAudio.stop();
  fieldCelebration.stop();
  show('title');
  byId('location').textContent='Chapter 1';
  const h=document.createElement('h1');
  h.textContent='Paw Quest';
  panel.append(h);
  line(publicV2?'Chapter 1':v2?'Chapter 1 · V2 Development':comparison?'Willowbrook visual sandbox':edition?'Chapter 1':'Chapter 1 · Willowbrook');
  if(v2)line('Tap to walk · Double-tap to run · Select a friend to talk');
  const actions=row();
  if (stored('auto')) button('Continue',latestAutosave,actions);
  button('New Game',requestNewGame,actions);
  if (comparison) button('Explore with Halo',()=>{
    comparisonVisit=true;
    loadGame(buildComparisonVisit(data));
  },actions);
  button('Load',()=>slots(false,true),actions);
  button('Accessibility',()=>preferencesPanel(true),actions);
  if(edition&&(importedEndingEligible||['auto',1,2,3].some(slot=>stored(slot)?.finale==='complete'))){
    const replay=button('View Ending',()=>showChapterEnding(true),actions);
    if(focusEnding)replay.focus({preventScroll:true});
  }
  if(devMode)byId('location').textContent='Playtest mode';
  if(devMode)button('Playtest tools',playtestMenu,actions);
  if(!comparisonPage)readBattleContinuation().then(record=>{
    if(scene!=='title'||!actions.isConnected)return;
    if(record.valid){
      const first=actions.firstElementChild;
      const resume=button('Resume Adventure',()=>resumeAdventure(record),actions);
      actions.prepend(resume);
      if(document.activeElement===first||!panel.contains(document.activeElement))resume.focus({preventScroll:true});
    } else if(record.invalid) {
      line('This suspended battle can’t be opened. You can load an ordinary save or start a new game.');
    }
  }).catch(()=>{ /* Ordinary saves still work if private battle storage is unavailable. */ });
}
function requestNewGame() {
  const start=()=>loadGame(newGame(data,'normal',edition));
  if (!stored('auto')) {start();return;}
  show('replace-auto');
  heading('Start a new game?',title);
  line('Starting over replaces your autosave when the opening finishes. Your three manual slots stay available.');
  button('Start New Game',start);
}
function menu() {
  if (!state || endingSession || scene==='regional-map' || state.dialogue || state.chapterTitle || state.scriptedEvent || ['battle','approach','story-transition'].includes(scene)) return;
  if (scene!=='play') {enterGame(state);return;}
  show(edition?'chapter1-menu':'menu');
  heading('Menu',()=>enterGame(state));
  line('Difficulty · '+state.difficulty);
  const grid=document.createElement('div');
  grid.className='menu-grid';
  panel.append(grid);
  const available=entries.filter(entry=>entry!=='Regional Map'||state.regionalMapAcquired);
  for (const entry of devMode?[...available,'Playtest tools']:available) button(entry,()=>submenu(entry),grid);
  const selected=edition&&[...grid.children].find(control=>control.textContent===pauseSelection);
  (selected||grid.firstElementChild).focus({preventScroll:true});
}
function backToMenu() {
  scene='play';
  menu();
}
function slots(writing,fromTitle=false,returnToEnding,selected) {
  const mode=writing?'save':fromTitle?'title-load':'load';
  const again=()=>slots(writing,fromTitle,returnToEnding);
  const back=returnToEnding??(fromTitle?title:backToMenu);
  const describe=(snapshot,savedAt)=>{
    if(!snapshot)return 'Empty';
    const time=typeof savedAt==='string'?new Date(savedAt):null;
    const when=time&&Number.isFinite(time.getTime())?' · '+time.toLocaleString():'';
    const timing=snapshot.playtime;
    const finished=timing.completedChapters[1];
    return (snapshot.finale==='complete'?'Chapter 1 Complete':'Chapter 1')+' · '+maps[snapshot.mapId].name+
      ' · Lv '+snapshot.party[0].level+' · '+snapshot.difficulty+when+' · Played '+formatPlaytime(timing.totalMs)+
      (finished===undefined?'':' · Chapter 1 finished at '+formatPlaytime(finished));
  };
  const labelFor=slot=>slot==='active'?'Active game':slot==='auto'?'Autosave':'Slot '+slot;
  function selectedSlot(slot){
    const record=slot==='active'?null:saveRecord(slot);
    let raw=record?.raw;
    if(raw===undefined&&slot!=='active'){
      try {raw=localStorage.getItem(saveKey(slot));}catch { /* Storage may be unavailable. */ }
    }
    return {record,raw,snapshot:slot==='active'?{...state,playtime:playtime.snapshot()}:record?.game};
  }
  function exportActive(){
    const raw=timedSave(state);
    downloadSave(devMode?JSON.stringify({...JSON.parse(raw),development:true}):raw,'active-game');
  }
  function focusSlot(slot){
    panel.querySelector('[data-save-slot="'+slot+'"]')?.focus({preventScroll:true});
  }
  function returnToList(slot){again();focusSlot(slot);}
  function actionPage(slot){
    const label=labelFor(slot), {record,raw,snapshot}=selectedSlot(slot);
    const description=!snapshot&&typeof raw==='string'?'Unreadable save':describe(snapshot,record?.savedAt);
    const cancel=()=>returnToList(slot);
    const reopen=()=>actionPage(slot);
    show(mode);
    heading(label,cancel);
    line(description);
    const actions=row();
    if(writing&&isManualSlot(slot))button('Save',()=>{
      const write=()=>{
        try{
          if(localStorage.getItem(saveKey(slot))!==raw){
            inform(label+' changed. Review the slot before saving.');
            reopen();
            return;
          }
        }catch { /* Let save report storage errors. */ }
        if(save(slot)&&returnToEnding)returnToEnding();
        else cancel();
      };
      if(typeof raw==='string'){
        show(mode);
        heading('Replace '+label.toLowerCase()+'?',reopen);
        line(description);
        button('Replace Save',write);
        panel.querySelector('[data-menu-back]').focus();
      }else write();
    },actions);
    if(!writing&&snapshot&&slot!=='active')button('Load',()=>{
      if(!edition)recentBattle=null;
      loadGame(snapshot);
    },actions);
    if(slot==='active')button('Export',exportActive,actions);
    if(record)button('Export',()=>downloadSave(record.raw,slot==='auto'?'autosave':'slot-'+slot),actions);
    if(edition&&isManualSlot(slot)&&typeof raw==='string'){
      button('Delete',()=>{
        show('delete-save');
        panel.setAttribute('aria-label','Delete manual save');
        heading('Delete '+label+'?');
        line(description);
        line('This permanently removes the save in '+label+'.');
        const confirm=row();
        button('Cancel',reopen,confirm).dataset.menuBack='';
        button('Delete Save',()=>{
          try {
            if(deleteManualSave(localStorage,saveKey,slot,raw))inform(label+' deleted.');
            else inform(label+' changed. Review the slot before deleting.');
          }catch {inform('This browser couldn’t delete '+label+'.');}
          cancel();
        },confirm).classList.add('manual-delete');
        confirm.firstElementChild.focus();
      },actions).classList.add('manual-delete');
    }
  }
  if(selected!==undefined){actionPage(selected);return;}
  show(mode);
  heading(writing?'Save':'Load',back);
  const list=document.createElement('div');
  list.className='save-list';
  panel.append(list);
  for(const slot of [...(state?['active']:[]),'auto',1,2,3]){
    const {record,raw,snapshot}=selectedSlot(slot);
    const label=labelFor(slot);
    const select=button(label,()=>slots(writing,fromTitle,returnToEnding,slot),list);
    select.className='save-entry save-slot';
    select.dataset.saveSlot=slot;
    select.disabled=slot!=='active'&&!(writing&&isManualSlot(slot))&&!record&&
      !(edition&&isManualSlot(slot)&&typeof raw==='string');
    const detail=document.createElement('small');
    detail.textContent=!snapshot&&typeof raw==='string'?'Unreadable save':describe(snapshot,record?.savedAt);
    select.append(detail);
  }
  if (!writing) {
    const input=document.createElement('input');
    input.type='file';input.accept='.json,application/json';input.hidden=true;
    button('Import JSON',()=>{
      if (navigator.userActivation && !navigator.userActivation.isActive) {
        inform('Use a mouse, touch, or the keyboard to choose an import file.');
      } else input.click();
    });
    input.onchange=async()=>{
      try {
        const file=input.files[0];
        if (!file) return;
        if (file.size>1048576) throw new Error('Save file exceeds 1 MB.');
        const raw=await file.text();
        if(!devMode&&JSON.parse(raw).development)throw Error('This save belongs to Playtest tools.');
        if(!edition)recentBattle=null;
        const imported=parseSave(raw,data,saveOptions);
        if(edition&&imported.finale==='complete')importedEndingEligible=true;
        loadGame(imported);
        inform('Save imported.');
      } catch (error) {inform(error.message);}
    };
    panel.append(input);
  }
}
function submenu(entry) {
  if(scene==='chapter1-menu')pauseSelection=entry;
  if(entry==='Playtest tools'){playtestMenu();return;}
  if(entry==='Settings'){preferencesPanel();return;}
  if (entry==='Save'||entry==='Load') {slots(entry==='Save');return;}
  if(entry==='Abilities') {
    openFieldSpecials({data,party:()=>state.party,begin:()=>show('submenu'),heading,line,button,back:backToMenu,
      apply:applyFieldRestoration});
    return;
  }
  if(entry==='Party'){if(edition)showPartyOverview();else showParty();return;}
  if(entry===recordsLabel){showChapter1Records();return;}
  if(entry==='Regional Map'){showRegionalMap(backToMenu);return;}
  if(entry==='Journal'&&edition){showJournal();return;}
  show('submenu');
  heading(entry,backToMenu);
  if (entry==='Title Screen') {
    line('Return to the title screen? Use Save to keep progress since your last autosave.');
    button('Return to Title',title);
  }
  if(entry==='Journal') {
    line('Current quest');
    line(chapterObjective(state)??objectives[state.quest]);
    line('Completed quests');
    if(state.quest==='ready')line('Helped Halo and returned to Whiskerpaw together.');
    if(state.radiantUnlocked)line('Purified Gaunt and rescued Angel.');
    if(state.finale==='report'||reportedToElder(state))line('Brought Angel to Willowbrook.');
    if(reportedToElder(state))line('Reported to Elder Whiskerpaw.');
    if(['bedtime','complete'].includes(state.finale))line('Spoke with Lyra’s parents.');
    if(state.finale==='complete')line('Chapter 1 Complete');
    if(state.quest!=='ready')line('No completed quests yet.');
    if(recentBattle)button('Recent battle log',showRecentBattle);
  }
  if(entry==='Bestiary'){
    if(!state.bestiary.length)line('You haven’t encountered any monsters yet.');
    for(const record of state.bestiary){
      const foe=data.enemies[record.id];
      if(!foe||record.id==='angel')continue;
      const listing=row(), art=document.createElement('img');
      art.className='bestiary-sprite';art.src=enemySprite(record.id,edition);art.alt='';
      if(record.seen){
        listing.append(art);
        if(approvedMonster(record.id,edition)){
          loadEnemySprite(record.id,edition).then(crop=>{
            crop.className='bestiary-sprite';
            crop.setAttribute('aria-hidden','true');
            art.replaceWith(crop);
          }).catch(()=>{ /* The approved full sprite remains visible. */ });
        }
      }
      line(foe.name+' · Seen '+record.seen+' · Defeated '+record.defeated,listing);
      const {description,observed,stats,remaining}=bestiaryDisclosure(record,foe,{scriptedDefeats:state.scriptedDefeats});
      if(description)line(description);
      if(observed.length)line('Observed abilities · '+observed.map(titleCase).join(', '));
      if(stats)line(Object.entries(stats).map(([stat,value])=>stat.toUpperCase()+' '+value).join(' · ')+' · '+(foe.regularXp??foe.xp)+' XP');
      else if(remaining!==null)line(edition?'Complete statistics undiscovered.':
        'Complete statistics after '+remaining+' more '+(remaining===1?'defeat.':'defeats.'));
    }
  }
}

function applyFieldRestoration(result,skill){
  state=previous={...state,party:result.party};
  save('auto',state,{quiet:true});
  const revived=result.changes.some(change=>change.revived);
  synth.stop('field');
  synth.play({sound:revived?'angelChoir':'waters',args:[1,skill.target==='allies'?1.25:1]},{channel:'field'});
}

function showPartyOverview(){
  show('party-overview');
  heading('Party',()=>{if(!partyOverview?.back())backToMenu();});
  playtimeDisplay=line('Playtime · '+formatPlaytime(playtime.elapsed()),panel.firstElementChild);
  playtimeDisplay.className='party-playtime';
  partyOverview=mountChapter1Party({panel,data,directPortraits:!!v2,party:()=>state.party,radiantUnlocked:state.radiantUnlocked,
    selected:selectedPartyMember,button,meter:partyMeter,apply:applyFieldRestoration,onSelect:id=>{selectedPartyMember=id;}});
  partyOverview.focus();
}

function showChapter1Records(){
  show('records-overview');
  heading(recordsLabel,backToMenu);
  mountChapter1Records({panel,edition,bestiary:state.bestiary,data,history:battleHistory,scriptedDefeats:state.scriptedDefeats,button,
    view:recordView}).focus();
}

function partyMeter(label,value,max,parent=panel){
  const group=document.createElement('span'), bar=document.createElement('progress');
  group.className='party-meter';
  bar.setAttribute('aria-label',label);
  bar.max=max||1;
  bar.value=max?value:1;
  group.append(label+' · '+(max?value+'/'+max:'Level cap reached'),bar);
  parent.append(group);
}

function showParty(focusId){
  show('submenu');
  heading('Party',backToMenu);
  const hero=state.party[0], cap=data.balance.individualXp?data.balance.globalCap:Math.min(data.balance.chapterCap,data.balance.globalCap);
  const prior=cumulativeXp(hero.level,data.balance), end=cumulativeXp(Math.min(hero.level+1,cap),data.balance);
  const progress=row();
  if(!data.balance.individualXp)line('Party level '+hero.level,progress);
  playtimeDisplay=line('Playtime · '+formatPlaytime(playtime.elapsed()),progress);
  if(!data.balance.individualXp)partyMeter('Shared XP',hero.xp-prior,end-prior);
  playtimeDisplay.className='party-playtime';
  const cards=document.createElement('div');
  cards.className='party-cards';
  panel.append(cards);
  for(const member of state.party){
    const card=button('',()=>showPartyDetail(member.id),cards);
    card.type='button';
    const image=characterPortrait(member.id), name=document.createElement('strong');
    name.textContent=member.name;
    if(image){
      const portrait=document.createElement('img');
      portrait.alt='';
      portrait.src=image;
      card.append(portrait);
    }
    card.append(name);
    partyMeter('HP',member.hp,member.stats.hp,card);
    partyMeter('MP',member.mp,member.stats.mp,card);
    if(focusId===member.id)card.focus({preventScroll:true});
  }
}

function showPartyDetail(id,focus){
  show('party-detail');
  partyDetail=id;
  const member=state.party.find(hero=>hero.id===id);
  heading(member.name,()=>showParty(id));
  const summary=row();
  summary.classList.add('party-detail-summary');
  const portrait=characterPortrait(id);
  if(portrait){
    const image=document.createElement('img');
    image.alt='';
    image.src=portrait;
    summary.append(image);
  }
  const stats=document.createElement('div');
  partyMeter('HP',member.hp,member.stats.hp,stats);
  partyMeter('MP',member.mp,member.stats.mp,stats);
  line('ATK '+member.stats.atk+' · DEF '+member.stats.def+' · SPD '+member.stats.spd,stats);
  summary.append(stats);
  if(state.party.length>1){
    const navigation=row();
    button('Previous character',()=>switchPartyDetail(-1),navigation);
    button('Next character',()=>switchPartyDetail(1),navigation);
  }
  line('Learned abilities').className='party-section-label';
  const abilities=(data.characters[id]?.skills??[]).filter(skill=>data.skills[skill].level<=member.level);
  for(const ability of abilities){
    const skill=data.skills[ability];
    line(titleCase(ability)+' · '+skill.mp+' MP · '+specialDescription(ability,skill));
  }
  if(!abilities.length)line('No learned abilities yet.');
  if(state.radiantUnlocked&&['lyra','halo'].includes(id))line('Radiant Blade · 3 MP each · A combined strike that heals the party.');
  line('Permanent upgrades').className='party-section-label';
  const upgrades=Object.entries(member.bonuses).map(([stat,value])=>'+'+value+' '+stat.toUpperCase());
  line(upgrades.join(', ')||'No permanent upgrades yet.');
}

function switchPartyDetail(offset){
  const index=state.party.findIndex(member=>member.id===partyDetail);
  if(index<0)return;
  showPartyDetail(state.party[(index+offset+state.party.length)%state.party.length].id,offset);
}

function showJournal() {
  show('journal');
  heading('Journal',backToMenu);
  const objective=chapterObjective(state)?.replace('back to Willowbrook.','back to Willowbrook Village.')
    ??woodlandObjective(state)??objectives[state.quest];
  const {active,optional,completed}=chapterOneJournal(state,objective);
  const layout=document.createElement('div'), list=document.createElement('div'), detail=document.createElement('section');
  layout.className='journal-layout';
  list.className='journal-list';
  detail.className='journal-detail';
  detail.tabIndex=0;
  detail.dataset.menuScroll='';
  detail.setAttribute('aria-label','Selected quest');
  detail.setAttribute('aria-live','polite');
  layout.append(list,detail);
  panel.append(layout);
  let selected;
  function select(control,quest,status){
    selected?.setAttribute('aria-pressed','false');
    control.setAttribute('aria-pressed','true');
    selected=control;
    const name=document.createElement('h3');
    name.textContent=quest.title;
    detail.replaceChildren(name);
    line(status,detail).className='journal-status';
    line(quest.description,detail);
    detail.scrollTop=0;
  }
  const groups=[
    ['Current main quest',active,'Active',state.finale==='complete'?'Chapter 1 complete.':'No active main quest.'],
    ['Optional quests',optional,'Optional','No discovered optional quests.'],
    ['Completed quests',completed,'Completed','No completed quests yet.'],
  ];
  for(const [title,quests,status,empty] of groups){
    const label=document.createElement('h3');
    label.textContent=title;
    list.append(label);
    if(!quests.length)line(empty,list);
    for(const quest of quests){
      const control=button(quest.title,()=>select(control,quest,status),list);
      control.setAttribute('aria-pressed','false');
      if(!selected)select(control,quest,status);
    }
  }
  if(!selected)line('Your objectives will appear here as you discover them.',detail);
}

function showRecentBattle(){
  show(edition?'recent-battle':'submenu');
  heading('Recent battle log',()=>submenu('Journal'));
  const entries=panel.appendChild(document.createElement('section'));
  if(edition){
    entries.dataset.menuScroll='';
    entries.tabIndex=0;
    entries.setAttribute('aria-label','Battle log entries');
  }
  renderHistory(entries,recentBattle);
}

function playtestMenu(previewLevel){
  const fromTitle=!state;
  show('playtest');
  heading('Playtest tools',fromTitle?title:backToMenu);
  if(privateV2){
    const info=line('V2 · DEV · Reading build…');
    import('../../v2/build.js').then(({build})=>{
      const profile=xmasPlaytest?'Christmas playtest (xmas05)':'Standard development';
      info.textContent='V2 · DEV · '+build.commit.slice(0,10)+' · '+build.builtAt+' · '+profile;
      const copy=button('Copy build info',async()=>{
        const details=['Paw Quest V2 DEV',build.commit,build.builtAt,profile,location.href].join(' · ');
        try{
          await navigator.clipboard.writeText(details);
          copy.textContent='Build info copied';
        }catch{
          const field=document.createElement('textarea');
          field.readOnly=true;
          field.value=details;
          field.setAttribute('aria-label','Build information');
          copy.replaceWith(field);
          field.select();
        }
      });
      info.after(copy);
    }).catch(()=>{info.textContent='V2 · DEV · Build information unavailable';});
  }
  line('Isolated playtest state. Enter an area or set the party’s level and restore its resources.');
  const form=row();
  const label=document.createElement('label'), level=document.createElement('input');
  level.type='number';level.min=1;level.max=data.balance.individualXp?data.balance.globalCap:Math.min(data.balance.chapterCap,data.balance.globalCap);
  level.value=Number.isInteger(previewLevel)?previewLevel:(state?.party[0].level??(edition?5:1));
  label.append('Party level ',level);
  form.append(label);
  const current=()=>state?.quest==='ready'?state:playtestParty(data,edition);
  button('Set level',()=>{
    const original=current(), next=levelPlaytestParty(original,level.valueAsNumber,data);
    if(next===original){inform('Enter a whole level within the displayed range.');return;}
    if(fromTitle)loadGame((edition?placeWoodlandPlaytest:placePlaytestParty)(next,'village'));
    else enterGame(next);
  },form);
  if(edition){
    const caveOptions=row(), difficulty=document.createElement('select'), resources=document.createElement('select');
    for(const [control,title,options] of [
      [difficulty,'Cave fixture difficulty',[['normal','Normal'],['easy','Easy'],['hard','Hard']]],
      [resources,'Cave fixture resources',[['full','Full'],['low','25% HP and MP'],['empty','1 HP, 0 MP']]],
    ]){
      const label=document.createElement('label');
      label.append(title+' ',control);
      for(const [value,text] of options)control.add(new Option(text,value));
      caveOptions.append(label);
    }
    difficulty.value=state?.difficulty??'normal';
    const sparring=row();
    for(const [tier,{title:match}] of Object.entries(buckSparring)){
      button('Preview Buck · '+match,()=>{
        const back=state&&{...state,playtime:playtime.snapshot()};
        const selectedLevel=level.valueAsNumber;
        const fixture=woodlandPlaytestFixture(data,tier==='master'?'complete':'entrance',selectedLevel,{
          difficulty:difficulty.value,
        });
        loadGame(placeWoodlandPlaytest({...fixture,difficulty:difficulty.value},'village',[44,13,'right']));
        startBuckSparring(tier,()=>{
          if(back)loadGame(back);
          else title();
          playtestMenu(selectedLevel);
        });
      },sparring);
    }
    for(const [key,label] of woodlandPlaytestStates)button(label,()=>{
      recentBattle=null;
      loadGame(woodlandPlaytestFixture(data,key,level.valueAsNumber,{
        difficulty:difficulty.value,resources:resources.value,
      }));
    });
    for(const id of Object.keys(woodlandDestinations))button('Go to '+maps[id].name,()=>{
      const original=state&&(state.quest==='ready'||!maps[id].zone)?state:current();
      enterGame(placeWoodlandPlaytest(original,id));
    });
    chapter1MonsterPreviews(level);
    return;
  }
  encounterPreviewControls();
  if(!comparisonPage){
    button('Preview encounter cue',()=>openingAudio.play('encounter'));
    button('Preview celebration cue',()=>openingAudio.play('recruit'));
  }
  for(const map of Object.keys(playtestDestinations))button('Go to '+maps[map].name,()=>{
    const party=current();
    const next=levelPlaytestParty(party,level.valueAsNumber,data);
    enterGame(placePlaytestParty(next,map));
  });
}
function chapter1MonsterPreviews(level) {
  const groups=Object.entries(chapter1Monsters).map(([id,{name}])=>[name,[id]]);
  groups.push(
    ['Blob pair',['green_slime','amber_slime']],
    ['Bramble pair',['green_bramble','autumn_bramble']],
    ['Beetle pair',['cave_beetle','iron_beetle']],
    ['Sporeling and Buzzbloom',['shadow_touched_squirrel','shadow_touched_songbird']],
    ['Wide formation',['shadow_touched_boar','green_slime','amber_slime','green_bramble']],
  );
  for(const [name,enemies] of groups)button('Preview '+name,()=>{
    const resume=state,clock=playtime.snapshot(),selectedLevel=level.valueAsNumber;
    const fixture=woodlandPlaytestFixture(data,'entrance',selectedLevel);
    enterGame(placeWoodlandPlaytest({...fixture,encounter:{...fixture.encounter,seed:42}},
      'woodland_entrance',[22,17,'right']));
    beginRegularEncounter({enemies,scripted:false},()=>{
      if(resume)loadGame({...resume,playtime:clock});
      else title();
      playtestMenu(selectedLevel);
    });
  });
}

function encounterPreviewControls(){
  const controls=row();
  controls.append(encounterSetting('encounterIntroduction',settings,changePreferences));
  const label=document.createElement('label'), area=document.createElement('select');
  label.textContent='Preview terrain ';
  area.add(new Option('Open woodland','lower'));
  area.add(new Option('Confined cave entrance','cave_outer'));
  area.value=previewTerrain;
  area.onchange=()=>{previewTerrain=area.value;};
  label.append(area);
  controls.append(label);

  for(const id of Object.keys(encounterIntros)){
    button('Preview '+data.enemies[id].name,()=>{
      const resume=state;
      const fixture=placePlaytestParty(levelPlaytestParty(playtestParty(data),5,data),area.value);
      if(area.value==='lower')Object.assign(fixture,{x:15,y:16,facing:'right',followers:[{id:'halo',x:14,y:16}]});
      else Object.assign(fixture,{facing:'right',followers:[{id:'halo',x:1,y:11}]});
      enterGame(fixture);
      beginRegularEncounter({enemies:[id],scripted:false},()=>{
        if(resume)enterGame(resume);
        else title();
        playtestMenu();
      });
    });
  }
}
function preferencesPanel(fromTitle=false) {
  show(fromTitle?'title-settings':'submenu');
  heading(fromTitle?'Accessibility':'Settings',fromTitle?title:backToMenu);
  panel.append(accessibilityControls(settings,changePreferences,{includeMovement:true,includeCompass:!!edition,restoreDefaults:!!edition}),
    encounterSetting('enemyAnnouncements',settings,changePreferences),encounterSetting('encounterIntroduction',settings,changePreferences));
  if(privateV2)panel.append(encounterSetting('combatNotifications',settings,changePreferences));
  if(!fromTitle) {
    const speed=document.createElement('fieldset');
    speed.className='row';
    const legend=document.createElement('legend');
    legend.textContent='Battle Speed';
    speed.append(legend);
    for (const value of privateV2?readingChoices(settings.battleSpeed):battleSpeeds) {
      const label=document.createElement('label'), choice=document.createElement('input');
      choice.type='radio';
      choice.name='battle-speed';
      choice.value=value;
      choice.checked=settings.battleSpeed===value;
      choice.onchange=()=>changePreferences({battleSpeed:value});
      label.append(choice,' '+(privateV2?readingLabel(value):value+'×'));
      speed.append(label);
    }
    panel.append(speed);
    const audioOptions=document.createElement('fieldset');
    audioOptions.className='audio-settings';
    const audioLegend=document.createElement('legend');
    audioLegend.textContent='Audio';
    audioOptions.append(audioLegend);
    function audioControl(key,labelText,type) {
      const label=document.createElement('label'), input=document.createElement('input');
      const caption=document.createElement('span');
      caption.textContent=labelText;
      input.type=type;
      if (type==='range') {
        input.min=0;input.max=100;input.step=5;input.value=settings[key];
        input.setAttribute('aria-valuetext',input.value+'%');
        caption.textContent=labelText+' · '+input.value+'%';
      } else input.checked=settings[key];
      input.oninput=()=>{
        settings[key]=type==='range'?input.valueAsNumber:input.checked;
        if(type==='range'){
          input.setAttribute('aria-valuetext',input.value+'%');
          caption.textContent=labelText+' · '+input.value+'%';
        }
        changePreferences({[key]:settings[key]});
      };
      input.setAttribute('aria-label',labelText);
      label.append(caption,input);
      audioOptions.append(label);
    }
    audioControl('musicVolume','Music volume','range');
    audioControl('effectsVolume','Sound-effect volume','range');
    audioControl('musicMuted','Mute music','checkbox');
    audioControl('effectsMuted','Mute sound effects','checkbox');
    button('Restore audio defaults',()=>{
      changePreferences(audioDefaults);
      submenu('Settings');
    },audioOptions);
    panel.append(audioOptions);
    const theme=row();
    for(const [value,label] of [['d','Navy and gold'],['c','Parchment']]){
      const option=button(label,()=>{changePreferences({battleTheme:value});submenu('Settings');},theme);
      option.setAttribute('aria-pressed',String(settings.battleTheme===value));
    }
  }
}
function renderDialogue() {
  byId('menu').hidden=!!(state.dialogue||state.chapterTitle||state.scriptedEvent);
  byId('movement').hidden=!!(state.dialogue||state.chapterTitle||state.scriptedEvent);
  if(!v2)byId('touch-movement').disabled=byId('movement').hidden;
  if(lastDialogue===state.dialogue&&(!dialogue.hidden||cinematic?.page===lastDialogue))return;
  const previousDialogue=lastDialogue;
  const previousLines=previousDialogue?.lines;
  cinematic=undefined;
  lastDialogue=state.dialogue;
  dialogueSince=performance.now();
  dialogue.hidden=true;
  dialogueHold=0;
  if (!lastDialogue) return;
  const page=currentDialoguePage(lastDialogue);
  const [speaker,,effect]=page;
  const duration=(lastDialogue.woodlandScene&&woodlandCinematicDuration(effect))||(edition&&storyCutawayDuration(effect));
  if(duration){
    cinematic={page:lastDialogue,duration,elapsed:0,lastFrame:dialogueSince};
    return;
  }
  const presented=lastDialogue;
  const portraitContext={purified:state.radiantUnlocked||presented.next==='purification'};
  if(presented.lines!==previousLines)preloadDialoguePortraits(presented.lines,portraitContext);
  const reveal=()=>{
    if(state?.dialogue!==presented||scene!=='play'||lastDialogue!==presented)return;
    dialogueSince=performance.now();
    dialogue.hidden=false;
    (byId('dialogue-choices').querySelector('[aria-pressed=true]')??byId('dialogue-choices').firstElementChild)
      ?.focus({preventScroll:true});
  };
  byId('speaker').textContent=people[speaker]??speaker??'';
  renderDialogueText(byId('line'),page);
  const upgrade=enhancementCue(effect);
  if (upgrade) dialogueHold=enhancementDuration(upgrade.phase,reducedMotion.matches);
  if(lastDialogue.woodlandScene)dialogueHold=Math.max(dialogueHold,woodlandSceneHold(effect,reducedMotion.matches));
  if (['halo-approach','purify-charge','purify-strike','angel-joins','cave-cry-check','cave-cry-forward'].includes(effect)&&!reducedMotion.matches) dialogueHold=390;
  if(edition&&!reducedMotion.matches)dialogueHold=Math.max(dialogueHold,storyBeatDuration(effect));
  if (['buck-step','recovery-dark','recovery-gold','recovery-wake'].includes(effect)&&!reducedMotion.matches)dialogueHold=390;
  if(recruitmentCelebration(state,previousDialogue)){
    if(edition)fieldCelebration.celebrateLevel();
    else openingAudio.play('recruit');
  }
  dialogueCopy.scrollTop=0;
  dialogue.scrollTop=0;
  const row=byId('dialogue-choices'), choices=dialogueChoices(lastDialogue);
  byId('next').hidden=!!choices;
  byId('dialogue-dismiss').hidden=!canCancelDialogue(state);
  byId('next').disabled=dialogueHold>0;
  row.hidden=!choices;
  row.replaceChildren();
  if (choices) {
    const details=['A more forgiving adventure.','A balanced adventuring experience.','A more challenging adventure.'];
    for (const [index,label] of choices.entries()) {
      const b=button(label,()=>act(index),row);
      if (lastDialogue.choice==='mirror') {
        const hint=document.createElement('small');
        hint.textContent=details[index];
        b.append(hint);
        b.setAttribute('aria-pressed',String(label.toLowerCase()===state.difficulty));
      }
    }
  }
  if(edition)showPortrait(page,portraitContext).then(reveal);
  else {
    showPortrait(page,portraitContext);
    reveal();
  }
}

function showRegionalMap(back=()=>enterGame(state)) {
  show('regional-map');
  panel.setAttribute('aria-label','Whiskerpaw’s Map');
  regionalMap=mountRegionalMap(panel,button,back);
}

function showChapterEnding(retrospective=false,firstReveal=false) {
  endingSession=!retrospective;
  playtime.setActive(false);
  audio.setExploration(chapterSceneTracks.ending);
  if(firstReveal)openingAudio.play('complete');
  show(retrospective?'ending-replay':'chapter-complete');
  panel.setAttribute('aria-label','Chapter 1 Complete');
  const again=()=>showChapterEnding();
  mountChapterEnding(panel,button,{
    explore:retrospective?null:()=>enterGame(state),
    save:()=>slots(true,false,again),
    title:retrospective?()=>title({focusEnding:true}):()=>{
      show('ending-title');
      heading('Return to the title screen?',again);
      line('Chapter 1 is complete and your autosave is ready to continue.');
      button('Return to Title',title);
    },
  });
}

function persistChapterEnding(clockSnapshot) {
  state=previous={...state,playtime:clockSnapshot};
  playtime.setActive(false);
  endingSession=true;
  if(save('auto',state,{quiet:true,clockSnapshot})){
    showChapterEnding(false,true);
    return;
  }
  show('completion-save');
  heading('Keep your completed game');
  line('The autosave could not be written. Retry it or export this completed game before leaving.');
  button('Retry Autosave',()=>persistChapterEnding(clockSnapshot));
  button('Export Completed Game',()=>downloadSave(timedSave(state,clockSnapshot),'chapter-1-complete'));
  button('Continue Exploring',()=>enterGame(state));
}

function act(selection) {
  navigation?.cancel();
  if (scene!=='play'||state.scriptedEvent||state.dialogue&&dialogue.hidden) return;
  if (state.chapterTitle) {finishTitle();return;}
  if (performance.now()-started<delay ||
      state.dialogue&&performance.now()-dialogueSince<dialogueHold) return;
  const target=!state.dialogue&&findTarget(state,activeMaps);
  if(target?.guard&&target.id!==beetleGuard||target?.id==='boar_treasure'&&!state.scriptedDefeats.includes('guard_boar')){
    startBattle(data.encounters[boarGuard],boarGuard);
    return;
  }
  const before=state;
  const next=interactVillage(state,data,activeMaps,selection);
  if(!reducedMotion.matches&&next.dialogue!==before.dialogue&&
      before.dialogue?.page===before.dialogue?.lines.length-1&&
      ['chapter-finish','recovery-checkpoint'].includes(before.dialogue.next)) {
    storyTransition={before,next,selection,start:performance.now()};
    show('story-transition');
    panel.hidden=true;
    return;
  }
  finishInteraction(before,next,selection);
}
function finishInteraction(before,next,selection) {
  state=next;
  if(before.mapId===state.mapId&&(before.x!==state.x||before.y!==state.y))previous=state;
  if(edition&&!before.regionalMapAcquired&&state.regionalMapAcquired){
    fieldCelebration.celebrateLevel();
    save('auto',{...state,dialogue:null},{quiet:true});
  }
  if(before.treasures!==state.treasures||(!before.opening.heartstone&&state.opening.heartstone)){
    fieldCelebration.celebrateLevel();
  }
  if(edition&&!before.treasures.includes('spiritstone')&&state.treasures.includes('spiritstone')){
    save('auto',{...state,dialogue:null},{quiet:true});
  }
  if(before.dialogue?.next==='recovery-checkpoint'&&state.dialogue?.next==='recovery-finished'){
    enterGame(state);
    return;
  }
  if (state.mapId!==before.mapId) {
    enterGame(recordTravel(before,state,data).state);
    save('auto');
    return;
  }
  if (state===before) return;
  if(edition&&before.dialogue?.next==='regional-map'&&!state.dialogue){
    showRegionalMap();
    return;
  }
  if(state.startBuckPractice){
    const {startBuckPractice,...ready}=state;
    state=ready;
    startBuckSparring(startBuckPractice);
    return;
  }
  if(state.startGuard){
    const {startGuard,...ready}=state;
    state=ready;
    save('auto');
    startBattle(data.encounters[startGuard],startGuard);
    return;
  }
  if (state.startGaunt) {
    const {startGaunt,...ready}=state;
    state=ready;
    save('auto');
    startBattle(data.encounters.gaunt,undefined,{bossStory:true});
    return;
  }
  if (!state.dialogue&&before.finale!==state.finale) {
    const completion=state.finale==='complete'?playtime.snapshot({completeChapter:state.chapter}):undefined;
    if(edition&&completion){
      persistChapterEnding(completion);
      return;
    }
    syncMusic();
    save('auto',state,{clockSnapshot:completion});
    if (completion) {
      show('chapter-complete');
      const title=document.createElement('h1');
      title.textContent='Chapter 1 Complete';
      panel.append(title);
      line('Completed in '+formatPlaytime(completion.completedChapters[state.chapter]));
      openingAudio.play('complete');
      button('Continue exploring',()=>enterGame(state));
      return;
    }
  }
  if(state.dialogue?.next==='spring-report'&&before.dialogue?.next!=='spring-report'){
    if(state.party.some((hero,i)=>hero.hp>before.party[i].hp||hero.mp>before.party[i].mp)){
      synth.stop('field');
      for(const cue of miracleImpact)synth.play(cue,{channel:'field'});
    }
    save('auto',{...state,dialogue:null});
  }
  if (state.dialogue||state.scriptedEvent) clearMovement();
  if (!state.dialogue && !state.scriptedEvent && (before.quest!==state.quest || before.opening!==state.opening ||
      before.difficulty!==state.difficulty || before.conversations!==state.conversations ||
      before.woodland!==state.woodland || ['woodland-berry','woodland-spiritstone','woodland-mightstone'].includes(before.dialogue?.next) || before.dialogue?.lines.some(([speaker])=>speaker==='father') ||
      (Object.hasOwn(springCheckpoints,before.dialogue?.next)||['spring-report','treasure',caveTreasure].includes(before.dialogue?.next)) || ['rest','bedtime'].includes(before.dialogue?.choice)&&selection===0 || before.dialogue?.next==='recovery-finished')) save('auto');
  renderDialogue();
}
function finishTitle() {
  if (!state?.chapterTitle) return;
  state=interactVillage(state,data);
  releaseIntro?.();releaseIntro=undefined;
  previous=state;
  byId('chapter-title').hidden=true;
  byId('skip-chapter').blur();
  clearMovement();
  save('auto');
  renderDialogue();
}
function cancel() {
  if (scene==='approach'||scene==='story-transition'||state?.scriptedEvent||state?.dialogue&&dialogue.hidden) return;
  if (scene==='battle') {productionBattle.back();return;}
  if (scene==='title') return;
  if(scene==='ending-replay'){title({focusEnding:true});return;}
  if(scene==='delete-save'||scene==='title-load'){panel.querySelector('[data-menu-back]').click();return;}
  if (!state) {title();return;}
  if (scene!=='play') {
    if(scene==='party-overview'&&partyOverview?.back())return;
    const back=panel.querySelector('[data-menu-back]');
    if (back) back.click(); else enterGame(state);
    return;
  }
  if (state.chapterTitle) {finishTitle();return;}
  if(canCancelDialogue(state)) {
    const before=state;
    state=cancelVillageDialogue(state);
    if(before.opening.dinner!==undefined&&before.dialogue.memory?.startsWith('father:'))save('auto');
    renderDialogue();
  }
  clearMovement();
}
function padMenu(direction) {
  const options=scene==='play'
    ? [...byId('dialogue-choices').querySelectorAll('button')]
    : menuChoices();
  if (!options.length) return;
  const current=document.activeElement;
  const index=options.indexOf(current);
  if(regionalMap&&current===regionalMap.viewport){
    if(direction==='confirm')regionalMap.fit();
    else {
      const [dx,dy]=directions[direction];
      current.scrollBy(dx*52,dy*52);
    }
    return;
  }
  if (index>=0&&adjustPadControl(current,direction)) return;
  if(['party-overview','records-overview'].includes(scene)&&direction!=='confirm'){
    moveOverviewFocus(options,current,direction);
    return;
  }
  if(scene==='recent-battle'&&['up','down'].includes(direction)){
    const entries=panel.querySelector('[data-menu-scroll]');
    if(current!==entries)entries.focus({preventScroll:true});
    entries.scrollBy(0,direction==='up'?-46:46);
    return;
  }
  if(current.dataset.menuScroll!==undefined&&['up','down'].includes(direction)&&current.scrollHeight>current.clientHeight){
    current.scrollBy(0,direction==='up'?-46:46);
    return;
  }
  if(scene==='party-detail'&&!edition&&['up','down'].includes(direction)&&panel.scrollHeight>panel.clientHeight){
    panel.scrollBy(0,direction==='up'?-46:46);
    return;
  }
  if (direction==='confirm') {
    const control=options[index]??firstMenuChoice(options);
    if(control.dataset.menuScroll===undefined&&!adjustPadControl(control,direction))control.click();
    return;
  }
  const horizontal=direction==='left'||direction==='right';
  const offset=direction==='up'||direction==='left' ? -1 : 1;
  const grid=current.closest('.menu-grid');
  if(edition&&scene==='chapter1-menu'&&grid&&!horizontal){
    const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length;
    const controls=[...grid.children];
    const next=controls[controls.indexOf(current)+offset*columns];
    (next??(offset<0?options[0]:current)).focus();
    return;
  }
  if(edition&&scene==='chapter1-menu'&&current===options[0]&&direction==='down'){
    options[1]?.focus();
    return;
  }
  const step=!horizontal&&grid?offset*3:offset;
  options[index<0?0:((index+step)%options.length+options.length)%options.length].focus();
  if(endingSession||scene==='ending-replay'||scene==='regional-map')battleSounds.menu('nav');
}

function syncTouchControls() {
  const supported=touchMedia.matches;
  // V2 keeps the coarse-device marker for inherited mobile battle CSS,
  // but has no virtual pad or restoration control.
  const visible=supported&&(v2||!touchHidden);
  if(supported)game.dataset.touchControls=visible?'visible':'hidden';
  else delete game.dataset.touchControls;
  if(v2)return;
  byId('restore-touch').hidden=!supported||!touchHidden;
  if(!visible)virtualPad?.reset();
}

function touchContext() {
  if(comparison?.open)return comparison;
  if(scene==='battle')return productionBattle.inputContext;
  return scene==='play'?(state.dialogue??(state.chapterTitle?'chapter-title':'play')):scene;
}

function touchDirection(input,direction) {
  if(restoringBattle||state?.scriptedEvent)return;
  if(comparison?.open)comparison.input(direction);
  else if(scene==='battle'){
    if(battleRoot.dataset.phase!=='intro')productionBattle.input(direction);
  }
  else if(scene==='play'&&state.dialogue&&!dialogueChoices(state.dialogue)){
    if(['up','down'].includes(direction))dialogueCopy.scrollBy(0,direction==='up'?-40:40);
  } else if(touchContext()==='play')pressDirection(input,direction);
  else if(!['approach','story-transition'].includes(scene))padMenu(direction);
}

function touchAction(action) {
  if(restoringBattle||state?.scriptedEvent)return;
  if(['approach','story-transition'].includes(scene))return;
  if(comparison?.open){
    if(action==='cancel'||action==='menu')comparison.setOpen(false);
    else if(action==='confirm')comparison.input('confirm');
  } else if(scene==='battle') {
    if(action!=='run'&&battleRoot.dataset.phase!=='intro')productionBattle.input(action);
  } else if(action==='run'){
    if(touchContext()==='play')toggleMovement();
  } else if(action==='menu')menu();
  else if(action==='cancel')cancel();
  else if(scene==='play'&&!dialogueChoices(state.dialogue))act();
  else padMenu('confirm');
}

function pollGamepad(now) {
  const previous=previousPad;
  const pads=document.hasFocus()?navigator.getGamepads?.():null;
  const standard=readGamepad(pads,privateV2&&scene==='play'&&!state.dialogue&&!state.chapterTitle&&!state.scriptedEvent);
  const buttons=standard&&Array.from(pads).find(pad=>pad?.index===standard.index)?.buttons;
  const pad=standard&&{...standard,leftShoulder:!!buttons?.[4]?.pressed,run:!!buttons?.[5]?.pressed,log:!!buttons?.[3]?.pressed,inspect:!!buttons?.[2]?.pressed};
  previousPad=pad;
  if(restoringBattle)return;
  if (!pad) {held.delete('gamepad');comparisonButtonHeld=false;return;}
  const same=previous?.index===pad.index;
  const freshDirection=pad.direction&&(!same||pad.direction!==previous.direction);
  const freshButton=['confirm','cancel','menu','log','inspect','run','leftShoulder'].some(key=>pad[key]&&(!same||!previous[key]));
  if(!v2&&!touchHidden&&touchMedia.matches&&(freshDirection||freshButton)){
    touchHidden=true;
    syncTouchControls();
  }
  const comparisonButton=comparison&&!!buttons?.[2]?.pressed;
  if (comparisonButton&&!comparisonButtonHeld) {
    audio.unlock();
    comparison.setOpen(!comparison.open);
  }
  comparisonButtonHeld=!!comparisonButton;
  if ((pad.confirm&&(!same||!previous.confirm)) || (pad.menu&&(!same||!previous.menu)) || (pad.log&&(!same||!previous.log)) ||
      (pad.cancel&&(!same||!previous.cancel)) || (pad.direction&&(!same||pad.direction!==previous.direction))) audio.unlock();
  if(scene==='approach'||scene==='story-transition'||state?.scriptedEvent)return;
  if (comparison?.open) {
    held.delete('gamepad');
    if (pad.cancel&&(!same||!previous.cancel) || pad.menu&&(!same||!previous.menu)) comparison.setOpen(false);
    else if (pad.confirm&&(!same||!previous.confirm)) comparison.input('confirm');
    else if (pad.direction&&(!same||pad.direction!==previous.direction||now>=padRepeatAt)) {
      comparison.input(pad.direction);
      padRepeatAt=now+180;
    }
    return;
  }
  if(scene==='battle') {
    held.delete('gamepad');
    if(!battlePadArmed){
      battlePadArmed=!pad.direction&&!pad.menu&&!pad.log&&!pad.inspect&&!pad.confirm&&!pad.cancel;
      return;
    }
    const action=['menu','cancel','confirm','log','inspect'].find(key=>pad[key]&&(!same||!previous[key]));
    if(action){audio.unlock();productionBattle.input(action);}
    else if(pad.direction&&(!same||previous.direction!==pad.direction||now>=padRepeatAt)){
      productionBattle.input(pad.direction);
      padRepeatAt=now+(!same||previous.direction!==pad.direction?300:130);
    }
    return;
  }
  if(scene==='party-detail'&&pad.leftShoulder&&(!same||!previous.leftShoulder))switchPartyDetail(-1);
  else if(scene==='party-detail'&&pad.run&&(!same||!previous.run))switchPartyDetail(1);
  else if (pad.log&&(!same||!previous.log) || pad.menu&&(!same||!previous.menu)) {
    menu();
  } else if (pad.cancel && (!same || !previous.cancel)) {
    cancel();
  } else if (pad.confirm && (!same || !previous.confirm)) {
    if (scene==='play'&&!dialogueChoices(state.dialogue)) act(); else padMenu('confirm');
  }
  if (!pad.direction) {held.delete('gamepad');return;}
  if(scene==='play'&&state.dialogue&&!dialogueChoices(state.dialogue)&&['up','down'].includes(pad.direction)){
    if(!same||previous.direction!==pad.direction||now>=padRepeatAt){
      dialogueCopy.scrollBy(0,pad.direction==='up'?-40:40);
      padRepeatAt=now+140;
    }
    return;
  }
  const changed=!same||pad.direction!==previous.direction;
  if (scene==='play'&&!dialogueChoices(state.dialogue)) {
    if (!state.dialogue && !state.chapterTitle && (changed || held.has('gamepad'))) pressDirection('gamepad',pad.direction);
  } else if (changed || now>=padRepeatAt) {
    padMenu(pad.direction);
    padRepeatAt=now+(changed?350:125);
  }
}

function handleKey(event) {
  if(restoringBattle){event.preventDefault();return;}
  if((scene==='story-transition'||state?.scriptedEvent)&&event.target!==byId('fullscreen')){event.preventDefault();return;}
  if(scene==='approach'){
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(event.target!==byId('fullscreen')&&(controls[key]||['Enter',' ','z','Escape','x','r','l','i'].includes(key))){
      battleEntryKeys.add(key);
      event.preventDefault();
    }
    return;
  }
  if(scene==='battle'&&event.target!==byId('fullscreen')){
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    if(battleEntryKeys.has(key)){event.preventDefault();return;}
    productionBattle.key(event);return;
  }
  const k=event.key.length===1?event.key.toLowerCase():event.key;
  if (comparison) {
    if (k==='c' && !event.repeat && !event.target.matches('input')) {
      event.preventDefault();comparison.setOpen(!comparison.open);return;
    }
    if (comparison.open&&k==='Escape') {event.preventDefault();comparison.setOpen(false);return;}
    if (comparison.contains(event.target)||event.target===byId('compare')&&['Enter',' '].includes(k)) return;
  }
  if((scene==='play'&&state.dialogue||scene==='delete-save'||scene==='chapter-complete'||scene==='title'||endingSession||scene==='ending-replay'||scene==='regional-map')&&event.repeat&&['Enter',' ','z'].includes(k)){event.preventDefault();return;}
  const focusedButton=event.target.closest('button');
  if (focusedButton?.getClientRects().length&&['Enter',' '].includes(k)) return;
  if(k==='r'&&!event.repeat&&scene==='play'&&!state.dialogue&&!state.chapterTitle){event.preventDefault();toggleMovement();return;}
  if (scene==='play'&&dialogueChoices(state.dialogue)) {
    if (controls[k]) {event.preventDefault();padMenu(controls[k]);return;}
    if (k==='z'||k==='Enter') {event.preventDefault();if(!event.repeat)padMenu('confirm');return;}
  }
  if (event.target.matches('select,input') && !['Escape','Tab'].includes(k)) return;
  const mapConfirm=scene==='regional-map'&&k==='Enter';
  if(edition&&(['chapter1-menu','party-detail','party-overview','records-overview','journal','regional-map','ending-replay','recent-battle','title-load','save','load','delete-save'].includes(scene)||endingSession)&&(controls[k]||k==='z'||mapConfirm)){
    event.preventDefault();
    if(k!=='z'||!event.repeat)padMenu(controls[k]??'confirm');
    return;
  }
  if (scene!=='play' && ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d','z'].includes(k)) {
    const options=[...panel.querySelectorAll('button:not(:disabled)')];
    if (!options.length) return;
    event.preventDefault();
    const index=options.indexOf(document.activeElement);
    if (k==='z'&&index>=0&&!event.repeat) options[index].click();
    else {
      const offset=['ArrowUp','ArrowLeft','w','a'].includes(k)?-1:1;
      options[index<0?0:(index+offset+options.length)%options.length].focus();
    }
    return;
  }
  if (scene==='play'&&controls[k]) {
    event.preventDefault();
    if(state.dialogue&&['up','down'].includes(controls[k]))dialogueCopy.scrollBy(0,controls[k]==='up'?-40:40);
    if (!event.repeat&&!state.dialogue&&!state.chapterTitle) pressDirection(k,controls[k]);
    return;
  }
  if (k==='Tab' && scene==='play' && !state.dialogue&&!state.chapterTitle) {event.preventDefault();if(!event.repeat)menu();return;}
  if (['Escape','x'].includes(k)) {event.preventDefault();if(!event.repeat)cancel();return;}
  if (scene==='play' && ['z','Enter'].includes(k)) {event.preventDefault();if(!event.repeat)act();}
}
function frame(now) {
  pollGamepad(now);
  if(compass)compass.hidden=!explorationCompassVisible(settings.showCompass,scene,state,!!cinematic);
  audio.update();
  playtime.tick();
  if(playtimeDisplay?.isConnected) {
    const label='Playtime · '+formatPlaytime(playtime.elapsed());
    if(playtimeDisplay.textContent!==label)playtimeDisplay.textContent=label;
  }
  comparison?.resize();
  if(scene==='play'&&state.scriptedEvent&&!document.hidden&&(reducedMotion.matches||now-started>=delay)){
    previous=state;
    const activeMap=mapForState(state,activeMaps);
    if(reducedMotion.matches){
      // The preflight plan is finite. Accessibility mode commits the same tiles.
      const remaining=state.scriptedEvent.steps.length-state.scriptedEvent.index+1;
      for(let i=0;i<remaining&&state.scriptedEvent;i++)state=advanceExplorationEvent(state,activeMap);
      previous=state;
    } else state=advanceExplorationEvent(state,activeMap);
    walkStarted=state.x!==previous.x||state.y!==previous.y?(walkStarted??now):null;
    started=now;
    delay=state.scriptedEvent?(state.scriptedEvent.stepMs??movementDelay('walk')):movementDelay(settings.movement);
    if(state.mapId===redesignedCaveId){syncLocation();syncMusic();}
    if(!state.scriptedEvent){clearMovement();renderDialogue();}
  }
  if(scene==='play'&&cinematic&&state.dialogue===cinematic.page&&!document.hidden){
    const beforeCue=cinematic.elapsed;
    cinematic.elapsed+=Math.min(80,now-(cinematic.lastFrame??now));
    if(currentDialoguePage(cinematic.page)?.[2]==='angel-heal'){
      for(const cue of rescueHealAudio(beforeCue,cinematic.elapsed,reducedMotion.matches))synth.play(cue,{channel:'field'});
    }
    cinematic.lastFrame=now;
    if(reducedMotion.matches||cinematic.elapsed>=cinematic.duration){
      cinematic=undefined;
      finishInteraction(state,interactVillage(state,data,activeMaps));
    }
  }
  if(scene==='play'&&!state.dialogue&&!state.chapterTitle&&!state.scriptedEvent&&state.encounter.deferred&&!document.hidden){
    const travel=releaseDeferredEncounter(state,data);
    state=travel.state;
    handleTravel(travel,now);
  }
  if (scene==='play' && !state.dialogue&&!state.chapterTitle&&!state.scriptedEvent) {
    const ready=now-started>=delay;
    const auto=ready&&navigation&&!queuedStep&&!held.size?navigation.advance(state,now):null;
    if ((queuedStep || held.size || auto) && ready) {
      previous=state;
      let direction=auto?.direction ?? queuedStep?.direction ?? [...held.values()].at(-1);
      if(privateV2&&!auto&&held.size>1&&!held.has('gamepad')){
        const keys=[...held.values()];
        direction=combineDirections(keys.at(-2),keys.at(-1));
      }
      queuedStep=undefined;
      const travel=recordTravel(previous,walkVillage(state,direction,activeMaps),data);
      state=travel.state;
      handleTravel(travel,now);
      started=now;
      delay=travelDistance(direction)*movementDelay(auto?(auto.run?'run':'walk'):held.has('gamepad')?(previousPad?.run?'run':'walk'):settings.movement);
      if (state.mapId!==previous.mapId) {
        clearMovement();
        walkStarted=null;
        previous=state;
        syncMusic();
        syncLocation();
        if (state.chapterTitle) {
          releaseIntro=chapterSceneTracks.introduction?audio.override(chapterSceneTracks.introduction):undefined;
          byId('chapter-title').hidden=false;
          byId('skip-chapter').focus({preventScroll:true});
          clearMovement();
          renderDialogue();
        } else save('auto');
      } else if (previous.x!==state.x||previous.y!==state.y) {
        walkStarted??=now;
        if(state.mapId===redesignedCaveId&&caveAreaAt(previous.x,previous.y)!==caveAreaAt(state.x,state.y)){
          syncLocation();
          syncMusic();
        }
      } else {
        navigation?.cancel();
        walkStarted=null;
      }
      if(state.scriptedEvent)delay=movementDelay('walk');
      if (state.dialogue||state.scriptedEvent) {
        clearMovement();
        renderDialogue();
      }
    }
  }
  ambientElapsed=advanceAmbient(ambientElapsed,now-(previousFrameTime??now),scene,state);
  previousFrameTime=now;
  if(edition&&['chapter-complete','ending-replay'].includes(scene)){
    lastFrame=requestAnimationFrame(frame);
    return;
  }
  if (scene==='battle') {
    productionBattle.update(now);
    lastFrame=requestAnimationFrame(frame);
    return;
  }
  if(pendingApproach&&!document.hidden){
    const pending=pendingApproach;
    pending.elapsed+=now-(pending.lastFrame??now);
    pending.lastFrame=now;
    if(reducedMotion.matches||pending.elapsed>=pending.plan.duration){
      pendingApproach=undefined;
      delete byId('world').dataset.encounterIntro;
      startBattle(pending.encounter,undefined,undefined,pending.restore);
      lastFrame=requestAnimationFrame(frame);
      return;
    }
  }
  const current=state??{mapId:'village',quest:'opening'};
  const map=mapForState(current,activeMaps);
  const progress=Math.min(1,Math.max(0,(now-started)/delay));
  const mix=(from,to,t=progress)=>from+(to-from)*t;
  const x=state?mix(previous.x,state.x):28.6, y=state?mix(previous.y,state.y):14.2;
  const openingPage=currentDialoguePage(state?.dialogue);
  const effect=openingPage?.[2];
  const dialogueElapsed=cinematic?.elapsed??(edition&&dialogue.hidden?0:now-dialogueSince);
  const beat=reducedMotion.matches?1:Math.min(1,Math.max(0,dialogueElapsed/((edition&&storyBeatDuration(effect))||390)));
  if (dialogueHold&&dialogueElapsed>=dialogueHold&&byId('next').disabled) byId('next').disabled=false;
  if(ambientMap!==current.mapId){
    ambientMap=current.mapId;
    if(ambientMap===encampmentId)campEnteredAt=ambientElapsed;
  }
  const residentElapsed=current.mapId===encampmentId?ambientElapsed-campEnteredAt:ambientElapsed;
  const ambientActive=scene==='play' && !state?.dialogue && !state?.chapterTitle;
  const pleading=effect==='poppy-plead'||openingPage?.[0]==='poppy'&&state?.dialogue?.choice==='dragons';
  const glassesOn=state?.conversations?.includes('pebble:ordinary') || state?.dialogue?.lines
    .slice(0,state.dialogue.page+1).some(line=>line[2]==='glasses-on');
  const cast=map.npcs.filter(n=>!n.object&&n.id!==beetleGuard).map(n=>{
    const faces=state?.dialogue && Math.abs(n.x-state.x)+Math.abs(n.y-state.y)===1;
    const reverse={up:'down',down:'up',left:'right',right:'left'};
    if (n.id==='buck'&&effect==='buck-step') {
      return {...n,x:mix(n.x,buckAside.x,beat),y:mix(n.y,buckAside.y,beat),facing:'left',moving:beat<1,walkElapsed:beat*390};
    }
    const leap=effect==='fox-leap'&&['finn','poppy'].includes(n.id);
    const gesture=dialogueGestures[effect]===n.id||leap ? Math.sin(beat*Math.PI)*(leap ? .3 : .11) : 0;
    const tilt=n.id==='poppy'&&!reducedMotion.matches
      ? pleading?(effect==='poppy-plead'?beat:1)*.21:effect==='poppy-straighten' ? .21*(1-beat):0 : 0;
    const pose=current.npcPositions?.[current.mapId]?.[n.id]?n:residentPose(n,residentElapsed,ambientActive,reducedMotion.matches);
    const facing=n.id==='hazel'&&effect==='hazel-bush'?'right':faces?reverse[state.facing]:pose.facing;
    const relocated=current.npcPositions?.[current.mapId]?.[n.id];
    if(relocated&&previous?.mapId===current.mapId){
      const old=previous.npcPositions?.[current.mapId]?.[n.id]??activeMaps[current.mapId].npcs.find(actor=>actor.id===n.id);
      if(old&&(old.x!==n.x||old.y!==n.y)){
        const direction=Object.keys(directions).find(key=>directions[key][0]===n.x-old.x&&directions[key][1]===n.y-old.y);
        return {...pose,x:mix(old.x,n.x),y:mix(old.y,n.y),
          lift:mix(elevationLift(map,old.x,old.y),elevationLift(map,n.x,n.y)),facing:direction??facing,
          moving:progress<1,walkElapsed:progress*delay};
      }
    }
    return {...pose,y:pose.y-gesture,facing,tilt,glassesOn:n.id==='pebble'&&glassesOn};
  });
  if (state) {
    const target=findTarget(state,activeMaps);
    const prompt=byId('prompt');
    prompt.hidden=scene!=='play'||!!state.dialogue||!!state.chapterTitle||!!state.scriptedEvent||!target||target.id==='bush'&&state.quest!=='tipped';
    if (!prompt.hidden) {
      const label=v2?'Interact: '+target.name:target.name;
      if(prompt.textContent!==label)prompt.textContent=label;
      if(v2)prompt.disabled=!!navigation?.active||now-started<delay;
    }
    for (const follower of state.followers) {
      const old=previous.followers.find(p=>p.id===follower.id)??follower;
      const dx=follower.x-old.x,dy=follower.y-old.y;
      const facing=Object.keys(directions).find(k=>directions[k][0]===dx&&directions[k][1]===dy)??state.facing;
      const showingDoor=effect==='toward-door';
      const flutter=['flutter','wibble-pair','toward-door'].includes(effect)||openingPage?.[0]==='halo';
      const hop=effect==='urgent-wibble' ? Math.abs(Math.sin(beat*2*Math.PI))*.32
        : flutter ? Math.sin(beat*Math.PI)*.28 : 0;
      cast.push({id:follower.id,x:mix(old.x,follower.x),lift:mix(elevationLift(map,old.x,old.y),elevationLift(map,follower.x,follower.y)),
        y:mix(old.y,follower.y)+(showingDoor?Math.sin(beat*Math.PI)*.75:0)-hop,
        facing:showingDoor&&beat<.5?'down':facing,moving:progress<1&&(dx!==0||dy!==0)});

    }
    if (state.dialogue?.next==='escort') {
      const {lines,page}=state.dialogue;
      const stage=cue=>lines.findIndex(line=>line[2]===cue);
      if (page>=stage('emerge')) cast.push({id:'halo',...discoveryPose(state,effect,page>=stage('approach'),beat)});
    }
    if (progress===1 || scene!=='play' || state.dialogue) walkStarted=null;
    const openingWalk=effect==='wake'&&beat<1;
    const look=effect==='look-mirror'?'up':state.facing;
    const resting=state.dialogue?.lines.slice(0,state.dialogue.page+1)
      .filter(line=>line[2]==='hollow-rest'||line[2]==='hollow-rise').at(-1)?.[2]==='hollow-rest';
    const hopping=!reducedMotion.matches&&state.mapId===previous.mapId&&previous.steps!==state.steps&&
      (onSteppingStone(map,previous.x,previous.y)||onSteppingStone(map,state.x,state.y));
    cast.push({id:'lyra',altitude:hopping?Math.sin(Math.PI*progress)*.39:0,
      lift:mix(elevationLift(map,previous.x,previous.y),elevationLift(map,state.x,state.y)),x:openingWalk?x-(1-beat)*.8:x,y:openingWalk?y-(1-beat)*.53:y,facing:look,
      crouching:resting||effect==='kneel'||openingWalk&&beat<.35,walkElapsed:openingWalk?now-dialogueSince:walkStarted===null?null:now-walkStarted});
  }
  if(departure){
    const {plan,mapId,since}=departure;
    const elapsed=now-since;
    if(scene!=='play'||mapId!==current.mapId||elapsed>=plan.duration)departure=undefined;
    else {
      const pose=encounterPose(plan,reducedMotion.matches?plan.duration/2:elapsed);
      pose.alpha=Math.min(pose.alpha,1-elapsed/plan.duration);
      cast.push({x:pose.x,y:pose.y,approach:pose,image:approachImages[plan.enemy],
        facesLeft:approvedMonster(plan.enemy,edition)?.facesLeft});
    }
  }
  if(pendingApproach){
    const {plan,elapsed}=pendingApproach;
    const pose=encounterPose(plan,elapsed);
    cast.push({x:pose.x,y:pose.y,approach:pose,image:approachImages[plan.enemy],
      facesLeft:approvedMonster(plan.enemy,edition)?.facesLeft});
  }
  stageFinale(map,current,cast,effect,beat,dialogueElapsed);
  stageCaveCry(current,cast,beat);
  if(edition)stageEarlierStory(current,cast,effect,beat,dialogueElapsed);
  stageBedtime(current,cast,beat);
  stageWoodlandDialogue(map,current,cast,dialogueElapsed,reducedMotion.matches);
  const reveal=state?.chapterTitle?1:0;
  painter(map,current,mix(x,28.6,reveal),mix(y,14.2,reveal),cast,now,
    enhancementFrame(state?.dialogue,dialogueElapsed,reducedMotion.matches),beat,reducedMotion.matches,devMode,false,dialogueElapsed);
  navigation?.paint(map);
  if(storyTransition) {
    const progress=Math.min(1,Math.max(0,(now-storyTransition.start)/400));
    const cue=storyTransition.before.dialogue.next==='chapter-finish'?'ending-fade':'recovery-fade';
    paintStoryFade(byId('world'),cue,progress,false);
    if(progress===1){
      const {before,next,selection}=storyTransition;
      storyTransition=undefined;
      scene='play';
      finishInteraction(before,next,selection);
    }
  }else paintStoryFade(byId('world'),effect,beat,settings.brightEffects);
  if (effect==='wake'&&beat<1) {
    const canvas=byId('world'), ctx=canvas.getContext('2d');
    ctx.resetTransform();
    ctx.fillStyle='rgba(0,0,0,'+(1-beat)+')';
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }
  lastFrame=requestAnimationFrame(frame);
}
function rememberMovementKeys(){
  battleEntryKeys.clear();
  for(const input of held.keys())if(controls[input])battleEntryKeys.add(input);
}
function handleTravel(travel,now) {
  if(travel.encounter)return beginRegularEncounter(travel.encounter);
  if(!travel.departing)return;
  if(privateV2)inform('The enemies ran away before the battle. No XP earned.');
  // A field effect only: do not transition scenes, capture input or change music.
  const map=mapForState(state,activeMaps);
  const plan=planEncounterIntro({enemies:travel.departing},map,state,
    explorationView(map,state.mapId,state.x,state.y,v2?.framing(byId('world'))),id=>!!approachImages[id]);
  const enemy=travel.departing.find(id=>approachImages[id]&&Object.hasOwn(encounterIntros,id));
  if(!enemy)return;
  const from={x:state.x,y:state.y};
  const to=plan?.from??{x:state.x+(state.facing==='left'?-2:2),y:state.y};
  departure={mapId:state.mapId,since:now,plan:{enemy,...encounterIntros[enemy],from,to,duration:700}};
}
function beginRegularEncounter(encounter,restore){
  if(comparisonPage||settings.encounterIntroduction==='classic'||reducedMotion.matches)
    return startBattle(encounter,undefined,undefined,restore);
  const map=mapForState(state,activeMaps);
  const plan=planEncounterIntro(encounter,map,state,explorationView(map,state.mapId,state.x,state.y,v2?.framing(byId("world"))),id=>!!approachImages[id]);
  if(!plan)return startBattle(encounter,undefined,undefined,restore);
  rememberMovementKeys();
  show('approach');
  panel.hidden=true;
  pendingApproach={plan,encounter,restore,elapsed:0};
  byId('world').dataset.encounterIntro=plan.enemy;
}
function startBattle(encounter,guardId,options,restore) {
  const begun=beginEncounter(state,encounter,data,options);
  if(scene!=='approach')rememberMovementKeys();
  openingAudio.play('encounter');
  state=begun.state;
  const encounterId=encounter.soundtrack??(options?.bossStory?'gaunt':guardId);
  mountBattle({...begun,guardId,encounterId},restore);
}
function startBuckSparring(tier,restore){
  const seed=privateV2?crypto.getRandomValues(new Uint32Array(1))[0]:undefined;
  mountBattle({...beginBuckPractice(state,data,tier,seed),sparringTier:tier},restore);
}

function mountBattle({battle,rng,guardId,encounterId,legacyCaveRegion,sparringTier},restore,resume) {
  const practice=!!sparringTier;
  fieldCelebration.stop();
  battlePadArmed=false;
  show('battle');
  panel.hidden=true;
  const exitPreview=restore&&(()=>{
    openingAudio.stop();
    restore();
  });
  const region=activeMaps[state.mapId].zone===caveZone?'cave':'woodland';
  productionBattle.start({battle,rng,region,resume,practice,music:comparisonPage||practice?undefined:encounterSoundtrack(region,encounterId),
    purified:()=>audio.setExploration(explorationMusic({...state,radiantUnlocked:true},activeMaps[state.mapId])),
    name:practice?buckSparring[sparringTier].title+' with Buck':battle.bossStory?'Gaunt’s chamber':guardId===beetleGuard?'Beetle Nest':guardId?'Guarded clearing':maps[state.mapId].name,
    remembered:state.lastSpecials,remember:practice?undefined:(actor,skill)=>{
      state={...state,lastSpecials:{...state.lastSpecials,[actor]:skill}};
    },
    exitPreview,
    suspendBattle:!practice&&!exitPreview&&!comparisonPage&&{
      read:readBattleContinuation,
      save:(snapshot,expected)=>{
        const game={...state,playtime:playtime.snapshot()};
        const raw=encodeBattleContinuation({game,guardId,encounterId,legacyCaveRegion,...snapshot});
        decodeBattleContinuation(raw,data,saveOptions);
        return battleStore.save(raw,expected);
      },
      quit:title,
    },
    finish:battle=>{
      if(exitPreview){exitPreview();return;}
      if(practice){
        const next=finishBuckPractice(state,battle.outcome,sparringTier);
        if(next.buckMastered&&!state.buckMastered)save('auto',{...next,dialogue:null});
        enterGame(next);
        return;
      }
      if(edition)battleHistory=appendBattleRecord(battleHistory,battle);
      else recentBattle=battle.log;
      const next=finishStoryBattle(state,battle,guardId);
      enterGame(next);
      if(next.dialogue?.checkpoint)save('auto',next.dialogue.checkpoint);
      else if(!next.dialogue)save('auto',next);
      if (battle.outcome==='defeat'&&!next.dialogue) inform('You wake fully recovered at your resting place. Your progress is safe.');
      if (guardId&&battle.outcome==='victory') inform(guardId===beetleGuard?'The remaining beetles retreat into the rocks.':edition?'The Stumpcrusher retreats from the clearing.':
        'The boar shakes off the shadow and trots away.');
    }});
}
try {
  const canvas=byId('world');
  const modeD=!comparisonPage;
  if (modeD) {
    canvas.dataset.mode='d';
    if(v2)v2.observeViewport(canvas);else observeCanvasResolution(canvas);
  }
  const [art,...records]=await Promise.all([
    createPainter(canvas,{viewport:v2,modeD,smooth:modeD,outdoors:edition===woodlandEdition}),
    ...['characters','balance','skills','enemies','encounters','combos'].map(name=>fetch(new URL('../data/'+name+'.json',import.meta.url))
      .then(response=>{if(!response.ok)throw new Error('Couldn’t load '+name);return response.json();})),
  ]);
  painter=art;
  if(!comparisonPage){
    for(const id of Object.keys(encounterIntros))loadEnemySprite(id,edition).then(image=>{
      approachImages[id]=image;
    }).catch(()=>{ /* Optional art. The battle can start immediately. */ });
  }
  data=dataForEdition(Object.fromEntries(
    ['characters','balance','skills','enemies','encounters','combos'].map((key,index)=>[key,records[index].records])),edition);
  // Owner activation remains separate from implementing and testing XMAS-05.
  if(xmasPlaytest){
    data=withPlaytestProgression(data);
  }
  if(publicSaves)try{
    publicSaves.migrateClassicSaves(localStorage,raw=>parseSave(raw,data,saveOptions));
    await publicSaves.migrateClassicBattle(localStorage,
      createBattleContinuationStore(()=>window.indexedDB,'paw-quest.chapter1.save.battle-continuation'),
      battleStore,raw=>decodeBattleContinuation(raw,data,saveOptions));
  }catch{/* Storage denial must not block startup. */}
  try {
    const saved={...(v2?{}:readSettings(localStorage)),...readSettings(localStorage,settingsKey)};
    settings={battleSpeed:privateV2?readingSpeed(saved.battleSpeed):battleSpeed(saved.battleSpeed),battleTheme:saved.battleTheme==='c'?'c':'d',...audioPreferences(saved),...accessibilityPreferences(saved),...battleNotices(saved)};
  } catch { /* Defaults work without storage. */ }
  updateAccessibility();
  productionBattle=await createProductionBattle(battleRoot,{data,edition,quickQueue:!!v2,readable:privateV2,audio,sounds:battleSounds,
    preferences:()=>settings,changePreferences,reduced:()=>reducedMotion.matches,
    fullscreen:()=>byId('fullscreen').click()});
  audio.setPreferences(settings);
  if (comparisonPage) {
    const sandbox=await import('./visual-comparison.js');
    buildComparisonVisit=sandbox.buildComparisonVisit;
    comparison=sandbox.setupComparison({
      canvas:byId('world'),baseline:painter,audio,getSettings:()=>settings,onOpen:clearMovement,
      changeSettings:patch=>{
        settings={...settings,...patch};
        audio.setPreferences(settings);
        try {localStorage.setItem(settingsKey,JSON.stringify(settings));} catch { /* Session still works. */ }
      },
    });
    painter=comparison.draw;
  }
  window.addEventListener('storage',event=>{
    if(event.key!==settingsKey)return;
    const saved=readSettings(localStorage,settingsKey);
    Object.assign(settings,audioPreferences(saved),accessibilityPreferences(saved),battleNotices(saved));
    audio.setPreferences(settings);
    updateAccessibility();
  });
  const unlockAudio=event=>{if(event.isTrusted&&!event.repeat)audio.unlock();};
  for (const type of ['keydown','pointerup','click']) addEventListener(type,unlockAudio,true);
  addEventListener('keydown',handleKey);
  addEventListener('keyup',event=>{
    const key=event.key.length===1?event.key.toLowerCase():event.key;
    held.delete(key);battleEntryKeys.delete(key);
  });
  addEventListener('blur',()=>{clearMovement();battleEntryKeys.clear();});
  function setAudioHidden(hidden) {
    playtime.setActive(!!state&&!hidden&&!gameSuspended&&!restoringBattle&&!endingSession);
    if (hidden) {
      clearMovement();battleEntryKeys.clear();
      if(pendingApproach)pendingApproach.lastFrame=undefined;
      if(cinematic)cinematic.lastFrame=undefined;
      openingAudio.stop();productionBattle.suspend();synth.stop('field');
    }
    audio.setHidden(hidden);
  }
  document.addEventListener('visibilitychange',()=>setAudioHidden(document.hidden||gameSuspended));
  document.addEventListener('freeze',()=>{
    gameSuspended=true;
    setAudioHidden(true);
  });
  document.addEventListener('resume',()=>{
    gameSuspended=false;
    setAudioHidden(document.hidden);
  });
  setAudioHidden(document.hidden);
  addEventListener('pagehide',()=>{
    gameSuspended=true;
    cancelAnimationFrame(lastFrame);
    setAudioHidden(true);
  });
  addEventListener('pageshow',event=>{
    if(event.persisted){
      gameSuspended=false;
      setAudioHidden(document.hidden);
      lastFrame=requestAnimationFrame(frame);
    }
  });
  if(v2){
    const {bindNavigation}=await import('../../v2/navigation.js');
    navigation=bindNavigation(canvas,activeMaps,()=>(
      scene==='play'&&canvas.fieldMap===state.mapId&&!state.dialogue&&!state.chapterTitle&&!state.scriptedEvent&&!cinematic&&
      !restoringBattle&&!gameSuspended&&!document.hidden&&!held.size&&!queuedStep?state:null
    ),facing=>{
      state={...state,facing};
      act();
    },inform);
  }
  if(!v2){
    virtualPad=bindVirtualGamepad(document.querySelectorAll('.touch'),{
      context:touchContext,press:touchDirection,perform:touchAction,
      release(input,canceled){
        held.delete(input);
        if(canceled&&queuedStep?.input===input)queuedStep=undefined;
      },
    });
    byId('restore-touch').onclick=()=>{
      touchHidden=false;
      syncTouchControls();
    };
  }
  touchMedia.addEventListener('change',syncTouchControls);
  byId('world').addEventListener('contextmenu',event=>event.preventDefault());
  syncTouchControls();
  if(v2)byId('prompt').onclick=()=>{
    if(!byId('prompt').hidden&&scene==='play'&&!state.dialogue&&!state.chapterTitle&&!state.scriptedEvent&&findTarget(state,activeMaps))act();
  };
  if(v2){
    const {bindDialogueInput}=await import('../../v2/dialogue-input.js');
    const next=byId('next');
    bindDialogueInput(byId('screen'),next,()=>(
      scene==='play'&&state?.dialogue&&!state.chapterTitle&&!state.scriptedEvent&&
      !cinematic&&!dialogue.hidden&&!next.hidden&&!next.disabled&&
      !gameSuspended&&!document.hidden&&!restoringBattle&&
      lastDialogue===state.dialogue&&performance.now()-dialogueSince>=dialogueHold
      ?state.dialogue:null
    ),()=>act());
  }else byId('next').onclick=()=>act();
  byId('dialogue-dismiss').onclick=cancel;
  byId('movement').onclick=toggleMovement;
  if(v2){
    const {bindChapterIntro}=await import('../../v2/chapter-intro.js');
    bindChapterIntro(byId('chapter-title'),byId('skip-chapter'),()=>!!state?.chapterTitle,finishTitle);
  }else byId('skip-chapter').onclick=finishTitle;
  byId('menu').onclick=menu;
  setupFullscreen(game,byId('fullscreen'),inform,{lockLandscape:!v2});
  title();
  // Warm the first portraits while the title is open. Later scenes load on entry.
  preloadDialoguePortraits([...scripts.wake,...scripts.mom,...scripts.dad]);
  if(!comparisonPage)audio.unlock();
  lastFrame=requestAnimationFrame(frame);
} catch (error) {
  show('loading');
  heading('Willowbrook couldn’t load');
  line(error.message||'An illustrated asset failed to load.');
  button('Retry',()=>location.reload());
  console.error(error);
}
