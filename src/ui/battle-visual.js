import {createPreviewSession, previewData, presets, titleCase} from './battle-preview-model.js';
import {createAnimationDemo,previewMoves} from './battle-animation-preview.js';
import {createBattleRenderer} from './battle-visual-renderer.js';
import {actionNarration,battleLayout,battleSpeeds,canFocus,moveFocus,node,
  renderCommands as commandControls,renderFighters as fighterControls,renderHistory} from './battle-interface-view.js';
import {setupFullscreen} from './fullscreen.js';
import {readGamepad} from './gamepad.js';
import {createAudioManager} from './audio-manager.js';
import {createBrowserAudio} from './browser-audio.js';
import {musicTracks,battleMusicTracks} from '../data/music.js';
import {createBattleSynth} from './battle-synth.js';
import {createBattleSound} from './battle-audio-cues.js';
import {bindBattleAudioControls} from './battle-audio-controls.js';
import {createBattleResultsAudio,partyLevelsGained} from './battle-results-audio.js';

import {mountBattleInterface} from './battle-interface-shell.js';

const get = id => document.getElementById(id);
const game=get('game');
mountBattleInterface(game,{before:game.firstElementChild,tools:`        <button id="settings" class="panel" type="button">Compare</button>
        <button id="fullscreen" class="panel icon" type="button" aria-label="Enter fullscreen">⛶</button>
`,demo:`    <div id="demo-controls" class="panel" role="group" aria-label="Animation playback" hidden>
      <button id="demo-replay" type="button">Replay</button>
      <button id="demo-pause" type="button">Pause</button>
      <button id="demo-loop" type="button" aria-pressed="false">Loop</button>
      <button id="demo-setup" type="button">Moves</button>
      <button id="demo-exit" type="button" aria-label="Exit preview">Exit</button>
    </div>
`});
const commandBox=get('commands'), partyBox=get('party'), fighterBox=get('fighters');
const comparison=get('comparison'), history=get('history'), animation=get('animation'), narration=get('narration');
const audioSettings=get('audio-settings');
const speedKey='paw-quest.battle-visual.speed';
const themeKey='paw-quest.battle-visual.theme';
const speeds=battleSpeeds;
let speed=1, theme='d', data, session, renderer, layout, config, marked, demo, lastTick=0;
try {
  const saved=Number(localStorage.getItem(speedKey));
  if(speeds.includes(saved))speed=saved;
  if(localStorage.getItem(themeKey)==='c')theme='c';
} catch { /* Storage can be unavailable in private windows. */ }
const motionQuery=matchMedia('(prefers-reduced-motion: reduce)');
const audio=createAudioManager({tracks:{...musicTracks,...battleMusicTracks},backend:createBrowserAudio()});
const sounds=createBattleSound(createBattleSynth(audio));
let audioControls, resultsReturned=false, resultLabel='', startingState, playbackPaused=false;
const results=createBattleResultsAudio(audio,{notify:label=>{resultLabel=label;if(session?.phase==='result')renderNarration();}});

const reduced=()=>motionQuery.matches||get('motion').checked;
const selectOption=(value,label)=>new Option(label,value);
const activeDialog=()=>[comparison,history,animation,audioSettings].find(dialog=>dialog.open);

function actorName(id) {
  return [...session.state.foes,...session.state.party].find(actor=>actor.id===id)?.name??'';
}
function commit(change,focus=true,feedback='confirm') {
  const before=session.phase;
  change();
  if(session.phase==='target'&&!marked)marked=session.targets()[0]?.id;
  if(session.error)sounds.menu('invalid');
  else if(before!=='playback'&&session.phase==='playback')sounds.menu('round');
  else if(feedback)sounds.menu(feedback);
  render(focus);
}
function beginTarget(id,origin) {
  commit(()=>{
    session.select(id,origin);
    marked=session.phase==='target'?session.targets()[0]?.id:null;
  });
}
function chooseTarget(id) {
  if(session.phase==='target')commit(()=>session.target(id));
}
function back() {
  const dialog=activeDialog();
  if(dialog){sounds.menu('back');dialog.close();return;}
  if(demo){exitDemo();return;}
  if(session.phase==='playback'||session.phase==='result')return;
  commit(()=>{
    session.back();
    if(session.phase==='target'&&!marked)marked=session.targets()[0]?.id;
  },true,'back');
}
function renderFighters() {
  fighterControls({session,visible:demo?.visible??session.visible,interactive:!demo,
    layout,marked,frame:demo?.frame??session.frame,fighterBox,partyBox,chooseTarget,chooseActor:id=>commit(()=>session.choose(id))});
}
function renderCommands() {
  if(demo){commandBox.replaceChildren();return;}
  commandControls({session,data,commandBox,beginTarget,commit,back,actorName,audio,sounds,result({heading,add}){
    const {state}=session;
    heading({victory:'Victory',defeat:'The party fell',fled:'Escaped'}[state.outcome]);
    add('Restart encounter',()=>start(config));
    if(!resultsReturned&&['victory','defeat'].includes(state.outcome))
      add(state.outcome==='defeat'?'Return to checkpoint music':'Return to environmental music',()=>{
        resultsReturned=true;
        results.stop();
        render(true);
      });
    if(state.boss&&state.outcome==='victory')
      add('Try Radiant Blade',()=>start({preset:'custom',party:2,foes:presets.woodland.foes,radiant:true}));
    add('Compare',()=>comparison.showModal());
  }});
}

function renderNarration() {
  const {phase,choice,frame,state}=session;
  let text;
  if(demo)text='Preview · '+demo.def.label+(demo.paused?' · Paused':demo.done?' · Complete':'');
  else if(session.error)text=session.error;
  else if(phase==='group')text=titleCase(choice)+' · All eligible targets';
  else if(phase==='target')text=titleCase(choice)+' · Select target';
  else if(phase==='playback')text=actionNarration(frame,actorName,state.round);
  else if(phase==='result')text=resultLabel||(session.history.at(-1)??'Encounter complete');
  else text=(presets[config.preset]?.title??'Custom woodland')+' · Round '+(state.round+1);
  if(narration.textContent!==text)narration.textContent=text;
}

function render(focus) {
  renderFighters();
  renderCommands();
  renderNarration();
  if(!focus||activeDialog())return;
  const firstTarget=Array.from(fighterBox.querySelectorAll('[data-target]')).find(item=>item.dataset.target===marked);
  const remembered=[...commandBox.querySelectorAll('[data-special]')].find(button=>button.dataset.special===session.lastSpecial);
  const firstButton=remembered??commandBox.querySelector('button:not(:disabled):not([aria-disabled=true])');
  (firstTarget??firstButton??get('settings')).focus({preventScroll:true});
}
function layoutBattle() {
  layout=battleLayout(renderer,demo?.before??session.state,get);
}
function start(next) {
  results.stop();
  resultsReturned=false;
  sounds.stop();
  const candidate=createPreviewSession(data,next);
  config=next;
  session=candidate;
  startingState=candidate.state;
  partyBox.dataset.count=session.state.party.length;
  stopDemo();
  marked=null;
  game.dataset.region=session.state.boss?'cave':'woodland';
  audio.setExploration(session.state.boss?'gaunt':'forest');
  layoutBattle();
  render(true);
}

function updateSpeed(value) {
  if(speed!==value){
    sounds.cancelAction();
    if(!playbackPaused)sounds.resumeBed(demo?.frame??session?.frame,value);
  }
  speed=value;
  for(const button of get('speed').querySelectorAll('button'))button.setAttribute('aria-pressed',String(Number(button.dataset.speed)===speed));
  try {localStorage.setItem(speedKey,String(speed));} catch { /* In-memory fallback. */ }
}

function animate(now) {
  requestAnimationFrame(animate);
  const canAdvance=!activeDialog()&&!document.hidden;
  const dt=Math.min(now-lastTick,80);
  const paused=!canAdvance||!!demo?.paused;
  if(paused!==playbackPaused){
    sounds.cancelAction();
    if(!paused)sounds.resumeBed(demo?.frame??session.frame,speed);
    playbackPaused=paused;
  }
  if(audioSettings.open&&!document.hidden)audioControls.update(dt);
  if(!demo&&session.phase==='result'&&canAdvance)results.update(dt);
  if(demo&&canAdvance){
    const changed=demo.advance(dt,speed,sounds.cue);
    if(changed)renderFighters();
    renderNarration();
  } else if(session.phase==='playback'&&canAdvance){
    const changed=session.advance(dt,speed,sounds.cue);
    if(changed){
      if(session.phase==='playback'){renderFighters();renderNarration();}
      else {
        sounds.cancelAction();
        const {state}=session;
        if(session.phase==='result'&&['victory','defeat'].includes(state.outcome)){
          results.play(state.outcome,{levels:partyLevelsGained(startingState,state)});
          if(state.boss&&(state.radiantUnlocked||state.outcome==='defeat'))audio.setExploration('cave');
        }
        render(document.activeElement===document.body||document.activeElement===get('settings'));
      }
    }
  }
  lastTick=now;
  renderer.draw(demo?.visible??session.visible,layout,demo?demo.frame:session.frame,now,reduced(),get('ground-overlay').checked);
  audio.update();
  pollGamepad(now);
}

function stopDemo() {
  sounds.cancelAction();
  demo=null;
  get('demo-controls').hidden=true;
}
function exitDemo() {
  stopDemo();
  game.dataset.region=session.state.boss?'cave':'woodland';
  layoutBattle();
  render(true);
}
function openAnimation() {
  activeDialog()?.close();
  animation.showModal();
  get('demo-who').focus();
}
function bindAnimation() {
  const who=get('demo-who'), skill=get('demo-skill');
  const setRequirements=()=>{
    const selected=previewMoves[who.value].find(move=>move.id===skill.value);
    const hint=selected.kind==='fallen'?'This preview supplies a KO recipient and at least two party members.':
      selected.kind==='combo'?'Radiant Blade uses both heroes and the selected Halo lane.':'';
    get('demo-requirements').textContent=hint;
    get('demo-requirements').hidden=!hint;
  };
  who.onchange=()=>{
    skill.replaceChildren(...previewMoves[who.value].map(move=>selectOption(move.id,
      move.label+(move.level?' · Lv '+move.level:''))));
    setRequirements();
  };
  skill.onchange=setRequirements;
  who.onchange();
  get('open-demo').onclick=openAnimation;
  get('demo-setup').onclick=openAnimation;
  const syncPaused=()=>{get('demo-pause').textContent=demo.paused?'Resume':'Pause';renderNarration();};
  get('demo-play').onclick=()=>{
    audio.unlock();
    sounds.cancelAction();
    const loop=demo?.loop??false;
    demo=createAnimationDemo(data,{who:who.value,skill:skill.value,count:Number(get('demo-count').value),
      group:get('demo-group').value,condition:get('demo-condition').value,
      haloInner:get('demo-halo').value==='inner',finish:get('demo-finish').checked});
    demo.loop=loop;
    get('demo-loop').setAttribute('aria-pressed',String(loop));
    game.dataset.region=demo.before.boss?'cave':'woodland';
    get('demo-controls').hidden=false;
    animation.close();
    layoutBattle();
    render(false);
    syncPaused();
    get('demo-replay').focus();
  };
  get('demo-replay').onclick=()=>{audio.unlock();sounds.cancelAction();demo.replay();syncPaused();renderFighters();};
  get('demo-pause').onclick=()=>{
    audio.unlock();
    if(demo.done)demo.replay();
    else demo.paused=!demo.paused;
    syncPaused();
  };
  get('demo-loop').onclick=()=>{
    demo.loop=!demo.loop;
    get('demo-loop').setAttribute('aria-pressed',String(demo.loop));
  };
  get('demo-exit').onclick=exitDemo;
}

function focusables() {
  const dialog=activeDialog();
  const elements=(dialog??game).querySelectorAll('button,select,input,[tabindex],a');
  const candidates=[...elements].filter(canFocus);
  if(!dialog&&session.phase==='target'&&document.activeElement.dataset.target) {
    const targets=candidates.filter(element=>element.dataset.target&&!element.classList.contains('hero-panel'));
    if(targets.length)return targets;
  }
  return candidates;
}
function move(direction,fromPad) {
  moveFocus(direction,{fromPad,choices:focusables,entries:get('entries'),sounds});
}
let returnFocus;
function openComparison() {
  const dialog=activeDialog();
  if(dialog===comparison){sounds.menu('back');dialog.close();return;}
  if(dialog)dialog.close();
  if(!returnFocus?.isConnected || document.activeElement!==get('settings'))returnFocus=document.activeElement;
  comparison.showModal();
}
let previousPad=null, repeatAt=0;
function pollGamepad(now) {
  const pad=readGamepad(navigator.getGamepads?.());
  if(!pad){previousPad=null;return;}
  const edge=key=>pad[key]&&!previousPad?.[key];
  if(edge('menu')||edge('cancel')||edge('confirm')||pad.direction!==previousPad?.direction)audio.unlock();
  if(edge('menu'))openComparison();
  else if(edge('cancel'))back();
  else if(edge('confirm'))document.activeElement.click();
  else if(pad.direction&&(pad.direction!==previousPad?.direction||now>=repeatAt)) {
    game.classList.add('navigating');
    move(pad.direction,true);
    repeatAt=now+(pad.direction===previousPad?.direction?120:275);
  }
  previousPad=pad;
}
function bindControls() {
  get('settings').onpointerdown=()=>{returnFocus=document.activeElement;};
  get('settings').onclick=openComparison;
  comparison.addEventListener('close',()=>{
    if(!activeDialog()&&returnFocus?.isConnected && returnFocus!==get('settings'))returnFocus.focus({preventScroll:true});
    returnFocus=null;
  });
  get('log').onclick=()=>{renderHistory(get('entries'),session.history);history.showModal();};
  for(const dialog of [comparison,history,animation,audioSettings]) {
    dialog.querySelector('[data-close]').onclick=()=>{sounds.menu('back');dialog.close();};
    dialog.addEventListener('cancel',event=>{event.preventDefault();dialog.close();});
  }
  setupFullscreen(game,get('fullscreen'),message=>{if(message)narration.textContent=message;});
  get('speed').onclick=event=>{if(event.target.dataset.speed)updateSpeed(Number(event.target.dataset.speed));};
  updateSpeed(speed);
  bindAnimation();
  get('mode').onchange=()=>{game.dataset.mode=get('mode').value;};
  get('style').value=game.dataset.style=theme;
  get('style').onchange=()=>{
    game.dataset.style=get('style').value;
    try {localStorage.setItem(themeKey,get('style').value);} catch { /* In-memory fallback. */ }
  };
  const syncMotion=()=>game.toggleAttribute('data-reduced',reduced());
  get('motion').onchange=syncMotion;
  motionQuery.addEventListener('change',syncMotion);
  syncMotion();
  audioControls=bindBattleAudioControls({audio,sounds,dialog:audioSettings,openAnimation,onMute:()=>sounds.stop()});
  get('open-audio').onclick=()=>{
    comparison.close();
    audioSettings.showModal();
    get('audio-musicVolume').focus();
  };
  const unlock=event=>{if(event.isTrusted&&!event.repeat)audio.unlock();};
  document.addEventListener('pointerdown',unlock);
  document.addEventListener('keydown',unlock);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){audioControls.stop();sounds.stop();}
    audio.setHidden(document.hidden);
  });
  window.addEventListener('pageshow',()=>audio.setHidden(document.hidden));
  window.addEventListener('pagehide',()=>{
    sounds.stop();
    audio.setHidden(true);
  });
  const syncFixture=()=>{
    const preset=get('preset').value;
    const count=preset==='custom'?Number(get('count').value):presets[preset].party;
    get('custom').hidden=preset!=='custom';
    get('injured').disabled=preset==='gaunt';
    get('ko').disabled=preset==='gaunt'||count===1;
    get('radiant').disabled=count!==2;
  };
  get('preset').onchange=get('count').onchange=syncFixture;
  syncFixture();
  for(let i=0;i<6;i++) {
    const select=node('select');
    select.setAttribute('aria-label','Enemy slot '+(i+1));
    if(i>0)select.append(selectOption('','Empty'));
    for(const [id,enemy] of Object.entries(data.enemies))if(!['gaunt','angel'].includes(id))select.append(selectOption(id,enemy.name));
    get('enemy-slots').append(select);
  }
  get('encounter').onsubmit=event=>{
    event.preventDefault();
    const preset=get('preset').value;
    const count=preset==='custom'?Number(get('count').value):presets[preset].party;
    const next={preset,party:count,foes:[...get('enemy-slots').querySelectorAll('select')].map(el=>el.value).filter(Boolean),
      injured:get('injured').checked,status:get('status').value,emptyMp:get('empty-mp').checked,ko:count>1&&get('ko').checked,
      scripted:preset==='custom'&&get('scripted').checked,radiant:get('radiant').checked&&preset==='custom'};
    comparison.close();
    start(next);
  };
  game.addEventListener('focusin',event=>{
    if(!event.target.dataset.target||session.phase!=='target')return;
    marked=event.target.dataset.target;
    const multi=['allies','enemies'].includes(data.skills[session.choice]?.target);
    for(const item of game.querySelectorAll('[data-target]'))item.toggleAttribute('data-marker',multi||item.dataset.target===marked);
  });
  game.addEventListener('pointerdown',()=>game.classList.remove('navigating'));
  document.addEventListener('keydown',event=>{
    if(event.ctrlKey||event.metaKey||event.altKey)return;
    const key=event.key.toLowerCase();
    if(key==='tab')sounds.menu('nav');
    if(event.repeat&&['enter','z',' '].includes(key)){event.preventDefault();return;}
    if(['escape','x'].includes(key)) {event.preventDefault();back();return;}
    if(event.target.tagName==='SELECT'||event.target.type==='range')return;
    const direction={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'}[key];
    if(direction) {
      event.preventDefault();
      game.classList.add('navigating');
      move(direction,false);
    } else if(key==='z') {
      event.preventDefault();
      document.activeElement.click();
    }
  });
}

async function loadData() {
  const names=['characters','skills','enemies','balance','combos'];
  return Object.fromEntries(await Promise.all(names.map(async name=>{
    const response=await fetch(new URL('../data/'+name+'.json',import.meta.url));
    if(!response.ok)throw new Error('Cannot load '+name);
    const payload=await response.json();
    if(payload.schemaVersion!==1)throw new Error('Unsupported combat data');
    return [name,payload.records];
  })));
}

try {
  const [records,view]=await Promise.all([loadData(),createBattleRenderer(get('stage').querySelector('canvas'))]);
  data=previewData(records);
  renderer=view;
  bindControls();
  start({preset:'woodland'});
  const initialPreview=new URLSearchParams(location.search).get('preview');
  if(initialPreview==='animation')openAnimation();
  if(initialPreview==='audio')audioSettings.showModal();
  new ResizeObserver(()=>{
    layoutBattle();
    // Keep the same control focused if a viewport change rebuilds target buttons.
    const focus= document.activeElement.closest('[data-fighter], .hero-panel');
    const identity=focus?.dataset.fighter ?? focus?.dataset.target ?? focus?.dataset.actor;
    renderFighters();
    if(identity) {
      const area=focus.dataset.fighter?fighterBox:partyBox;
      [...area.querySelectorAll('button')].find(item=>
        [item.dataset.fighter,item.dataset.target,item.dataset.actor].includes(identity))?.focus({preventScroll:true});
    }
  }).observe(get('battlefield'));
  requestAnimationFrame(animate);
} catch(error) {
  narration.textContent=error.message;
  throw error;
}
