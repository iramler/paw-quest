import {createPreviewSession, previewData, presets, titleCase} from './battle-preview-model.js';
import {createAnimationDemo,previewMoves} from './battle-animation-preview.js';
import {createBattleRenderer} from './battle-visual-renderer.js';
import {characterAsset} from './sprite-sheet.js';
import {setupFullscreen} from './fullscreen.js';
import {readGamepad} from './gamepad.js';
import {createAudioManager} from './audio-manager.js';
import {createBrowserAudio} from './browser-audio.js';
import {musicTracks,battleMusicTracks} from '../data/music.js';
import {createBattleSynth} from './battle-synth.js';
import {createBattleSound} from './battle-audio-cues.js';
import {bindBattleAudioControls} from './battle-audio-controls.js';
import {createBattleResultsAudio,partyLevelsGained} from './battle-results-audio.js';

const get = id => document.getElementById(id);
const game=get('game'), commandBox=get('commands'), partyBox=get('party'), fighterBox=get('fighters');
const comparison=get('comparison'), history=get('history'), animation=get('animation'), narration=get('narration');
const audioSettings=get('audio-settings');
const speedKey='paw-quest.battle-visual.speed';
const themeKey='paw-quest.battle-visual.theme';
const speeds=[1,1.5,2,3];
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
const effectsArt={tibbons:'../../assets/willowbrook-pixel/raccoon.webp',
  silkena:'../../assets/experimental/battle-visual/silkena.webp',spruce:'../../assets/experimental/battle-visual/spruce.webp'};

function node(tag, cls, text) {
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!==undefined)el.textContent=text;
  return el;
}
function actionButton(label, activate, {disabled=false, detail, cls}={}) {
  const button=node('button',cls,label);
  button.type='button';
    // Keep unavailable controls focusable and announce the reason. Activation
  // produces the approved unavailable cue and never enters the command flow.
  if(disabled)button.setAttribute('aria-disabled','true');
  if(detail)button.append(node('span','sub',detail));
  button.onclick=()=>{
    if(!button.isConnected)return;
    audio.unlock();
    if(disabled){sounds.menu('invalid');return;}
    activate();
  };
  return button;
}
const selectOption=(value,label)=>new Option(label,value);
const activeDialog=()=>[comparison,history,animation,audioSettings].find(dialog=>dialog.open);
const canFocus=element=>element && element.getClientRects().length && !element.disabled &&
  !element.closest('[hidden]') && element.getAttribute('tabindex')!=='-1';

function effects(actor) {
  const result=node('span','effects');
  const add=(mark,label)=>{
    const icon=node('span','effect',mark);
    icon.title=label;
    icon.setAttribute('aria-label',label);
    icon.setAttribute('role','img');
    result.append(icon);
  };
  if(!actor.hp)add('KO','Knocked out');
  if(actor.entangled)add('≈','Entangled');
  if(actor.defendMultiplier)add('◆','Defending');
  for(const [stat,modifier] of Object.entries(actor.modifiers??{}))
    add(stat.toUpperCase()+(modifier.fraction>0?'↑':'↓'),stat.toUpperCase()+(modifier.fraction>0?' increased':' decreased'));
  return result;
}
function meter(value,max,kind) {
  const track=node('span','meter '+(kind==='enemy'?'enemy-meter':''));
  const fill=node('span','fill');
  const fraction=value/max;
  fill.style.setProperty('--fill',100*fraction+'%');
  fill.style.setProperty('--meter',kind==='mp'?'var(--blue)':'var(--green)');
  fill.style.setProperty('--enemy-color',fraction>.5?'var(--green)':fraction>.25?'var(--amber)':'var(--red)');
  track.append(fill);
  track.setAttribute('aria-hidden','true');
  return track;
}
function resource(label,value,max) {
  const el=node('span','resource');
  el.append(node('span','',label),node('span','',value+'/'+max),meter(value,max,label.toLowerCase()));
  return el;
}
function queueLabel(command) {
  return command?titleCase(command.skill):'';
}
function actorName(id) {
  return [...session.state.foes,...session.state.party].find(actor=>actor.id===id)?.name??'';
}
function commit(change,focus=true,feedback='confirm') {
  const before=session.phase;
  change();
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
  const {phase,choice}=session;
  const visible=demo?.visible??session.visible;
  const interactive=!demo;
  const actors=new Map([...visible.foes,...visible.party].map(actor=>[actor.id,actor]));
  const targets=interactive&&phase==='target'?session.targets():[];
  const targetIds=new Set(targets.map(actor=>actor.id));
  const group=interactive&&phase==='target'&&['allies','enemies'].includes(data.skills[choice]?.target);
  const isMarked=id=>targetIds.has(id)&&(group||marked===id);
  const intent=new Map((demo?[]:session.actions()).map(action=>[action.actor,action]));
  fighterBox.replaceChildren(...layout.spots.map(spot=>{
    const actor=actors.get(spot.id), enemy=spot.side==='enemy';
    const valid=targetIds.has(actor.id);
    const item=node(valid?'button':'div',['fighter',!enemy&&'ally',spot.boss&&'boss'].filter(Boolean).join(' '));
    item.dataset.fighter=actor.id;
    item.style.left=spot.x+'px';
    item.style.top=spot.y+'px';
    item.style.setProperty('--sprite-width',spot.w+'px');
    item.style.setProperty('--hit-width',spot.hitWidth+'px');
    item.style.setProperty('--hit-top',spot.hitTop-spot.y+'px');
    item.style.setProperty('--hit-height',spot.hitHeight+'px');
    item.style.setProperty('--label-width',spot.labelWidth+'px');
    item.hidden=!actor.hp&&enemy;
    if(enemy) {
      const tags=effects(actor);
      const info=node('span','enemy-info');
      if(tags.childElementCount)info.append(tags);
      const label=actor.hp/actor.stats.hp>.5?'Healthy':actor.hp/actor.stats.hp>.25?'Injured':'Critical health';
      item.setAttribute('aria-label',actor.name+', '+label);
      info.append(node('span','enemy-name',actor.name),meter(actor.hp,actor.stats.hp,'enemy'));
      item.append(info);
    }
    if(valid) {
      item.type='button';
      item.dataset.target=actor.id;
      if(!enemy)item.setAttribute('aria-label','Target '+actor.name);
      item.onclick=()=>{if(item.isConnected)chooseTarget(actor.id);};
    }
    item.toggleAttribute('data-marker',isMarked(actor.id));
    item.toggleAttribute('data-active',interactive&&actor.id===session.active && ['command','special'].includes(phase));
    return item;
  }));
  partyBox.dataset.count=visible.party.length;
  partyBox.replaceChildren(...visible.party.map(actor=>{
    const valid=targetIds.has(actor.id);
    const commandable=interactive&&actor.hp&&['command','special','review'].includes(phase);
    const item=node(valid||commandable?'button':'div','panel hero-panel');
    if(valid||commandable)item.type='button';
    const portrait=node('img');
    portrait.alt='';
    portrait.src=effectsArt[actor.id]?new URL(effectsArt[actor.id],import.meta.url):characterAsset(actor.id,'overworld/portrait.png');
    const details=node('span');
    const label=node('span','hero-name',actor.name);
    label.append(' ',effects(actor));
    const queued=intent.get(actor.id);
    details.append(label,resource('HP',actor.hp,actor.stats.hp),resource('MP',actor.mp,actor.stats.mp),
      node('span','queued',!actor.hp?'Knocked out':queueLabel(queued)));
    item.append(portrait,details);
    item.toggleAttribute('data-active',interactive&&actor.id===session.active && phase!=='playback');
    item.toggleAttribute('data-ko',!actor.hp);
    item.toggleAttribute('data-marker',isMarked(actor.id));
    if(valid) {
      item.dataset.target=actor.id;
      item.onclick=()=>{if(item.isConnected)chooseTarget(actor.id);};
    } else if(commandable) {
      item.dataset.actor=actor.id;
      item.onclick=()=>commit(()=>session.choose(actor.id));
    }
    return item;
  }));
}

function renderCommands() {
  const {phase,active,choice,state,pending}=session;
  commandBox.classList.toggle('target-controls',phase==='target');
  commandBox.replaceChildren();
  if(demo)return;
  const heading=label=>commandBox.append(node('h2','',label));
  const add=(label,activate,options)=>commandBox.append(actionButton(label,activate,options));
  if(phase==='command') {
    heading(actorName(active));
    for(const [id,label] of [['attack','Attack'],['special','Special'],[session.defenseCommand,titleCase(session.defenseCommand)],['flee','Flee']]) {
      const reason=id==='special'?(session.specials().length?'':'No learned abilities'):session.blocked(id);
      const activate=id==='special'?()=>commit(()=>session.openSpecial()):()=>beginTarget(id,'command');
      add(label,activate,{disabled:reason,detail:reason});
    }
    if(session.actions().length)add('Back',back);
  } else if(phase==='special') {
    heading(actorName(active)+' · Special');
    const list=node('div','choices');
    for(const id of session.specials()) {
      const def=data.skills[id], reason=session.blocked(id);
      const cost=def?def.mp+' MP':data.combos[id].mpEach+' MP each';
      const effect=def?.heal?Math.round(def.heal*100)+'% max HP':def?.target==='enemies'?'All enemies':'';
      list.append(actionButton(titleCase(id),()=>beginTarget(id,'special'),{disabled:reason,detail:[cost,effect,reason].filter(Boolean).join(' · ')}));
    }
    commandBox.append(list);
    add('Back',back);
  } else if(phase==='target') {
    add('Cancel target',back);
  } else if(phase==='review') {
    heading('Confirm round');
    const list=node('div','choices');
    for(const action of session.actions()) {
      const kind=data.skills[action.skill]?.target;
      const target=action.target?actorName(action.target):kind==='enemies'?'All enemies':kind==='allies'?'All allies':'';
      list.append(actionButton(actorName(action.actor)+' · '+queueLabel(action),
        ()=>commit(()=>session.choose(action.actor)),{detail:target}));
    }
    add('Resolve round',()=>commit(()=>session.confirm()),{cls:'confirm-button'});
    commandBox.append(list);
  } else if(phase==='decision') {
    const flee=pending.skill==='flee';
    heading(flee?'Flee encounter?':'Radiant Blade');
    commandBox.append(node('p','',flee?'The party will attempt to escape together.':
      'Lyra and Halo use their turns and spend 3 MP each. Target: '+actorName(pending.target)+'.'));
    if(session.actions().length)commandBox.append(node('p','','Confirming replaces the queued actions.'));
    add(flee?'Attempt escape':'Confirm Radiant Blade',()=>commit(()=>session.confirm()),{cls:'confirm-button'});
    add('Back',back);
  } else if(phase==='result') {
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
  }
}

function renderNarration() {
  const {phase,choice,frame,state}=session;
  let text;
  if(demo)text='Preview · '+demo.def.label+(demo.paused?' · Paused':demo.done?' · Complete':'');
  else if(session.error)text=session.error;
  else if(phase==='target')text=titleCase(choice)+' · Select '+(data.skills[choice]?.target?.endsWith('s')?'group':'target');
  else if(phase==='playback') {
    const action=frame?.action;
    const first=frame?.feedback.find(hit=>hit.type!=='mp');
    text=first?(first.type==='revive'?actorName(first.actor)+' returns with '+first.amount+' HP':first.type==='heal'?actorName(first.actor)+' recovers '+first.amount+' HP':
      actorName(first.actor)+' takes '+first.amount+' damage'):
      action?action.narration??actorName(action.actor)+' · '+titleCase(action.skill):'Resolving round '+(frame?.state.round||state.round);
  } else if(phase==='result')text=resultLabel||(session.history.at(-1)??'Encounter complete');
  else text=(presets[config.preset]?.title??'Custom woodland')+' · Round '+(state.round+1);
  if(narration.textContent!==text)narration.textContent=text;
}

function render(focus) {
  renderFighters();
  renderCommands();
  renderNarration();
  if(!focus||activeDialog())return;
  const firstTarget=Array.from(fighterBox.querySelectorAll('[data-target]')).find(item=>item.dataset.target===marked);
  const firstButton=commandBox.querySelector('button:not(:disabled):not([aria-disabled=true])');
  (firstTarget??firstButton??get('settings')).focus({preventScroll:true});
}
function layoutBattle() {
  const field=get('battlefield');
  const width=field.clientWidth, height=field.clientHeight;
  layout=renderer.layout(demo?.before??session.state,{width,height,
    sideInset:Math.max(get('toolbar').offsetLeft,field.clientWidth-get('toolbar').offsetLeft-get('toolbar').offsetWidth),
    header:get('toolbar').offsetTop+get('toolbar').offsetHeight,
    menuWidth:Math.max(142,Math.min(width*.29,340)),
  });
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

function renderHistory() {
  const entries=get('entries');
  entries.replaceChildren();
  const logs=session.history;
  if(!logs.length)entries.append(node('p','','Completed rounds will appear here.'));
  for(const line of logs)entries.append(/^Round \d+$/.test(line)?node('h2','',line):node('p','',line));
  entries.scrollTop=entries.scrollHeight;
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
function move(direction, fromPad) {
  const current=document.activeElement;
  if(current.type==='range'&&fromPad&&['left','right'].includes(direction)){
    if(direction==='left')current.stepDown();else current.stepUp();
    current.dispatchEvent(new Event('input',{bubbles:true}));
    sounds.menu('nav');
    return;
  }
  if(current.tagName==='SELECT'&&fromPad&&['left','right'].includes(direction)) {
    current.selectedIndex=(current.selectedIndex+current.length+(direction==='left'?-1:1))%current.length;
    current.dispatchEvent(new Event('change',{bubbles:true}));
    sounds.menu('nav');
    return;
  }
  if(current===get('entries')&&['up','down'].includes(direction)) {
    current.scrollBy(0,direction==='up'?-52:52);
    return;
  }
  const items=focusables(), horizontal=['left','right'].includes(direction);
  const sign=['left','up'].includes(direction)?-1:1;
  const center=el=>{
    const b=el.getBoundingClientRect();
    return {x:b.left+b.width/2,y:b.top+b.height/2};
  };
  const origin=center(current);
  const ranked=items.filter(el=>el!==current).map(el=>{
    const point=center(el), dx=point.x-origin.x, dy=point.y-origin.y;
    return {el,along:(horizontal?dx:dy)*sign,away:Math.abs(horizontal?dy:dx)};
  }).filter(item=>item.along>4).sort((a,b)=>(a.along+2.4*a.away)-(b.along+2.4*b.away));
  let next=ranked[0]?.el;
  if(!next&&current.dataset.target) {
    const index=items.indexOf(current);
    next=items[(index+sign+items.length)%items.length];
  }
  if(!items.includes(current)&&!next)next=items[0];
  if(next&&next!==current){next.focus();sounds.menu('nav');}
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
  get('log').onclick=()=>{renderHistory();history.showModal();};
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
