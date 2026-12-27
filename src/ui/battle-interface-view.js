import {characterPortrait} from './character-portrait.js';
import {characterAsset} from './sprite-sheet.js';
import {adjustPadControl} from './gamepad.js';
import {actingCombatants} from './battle-animation.js';
import {specialDescription,titleCase} from './battle-session.js';

const effectsArt={tibbons:'../../assets/willowbrook-pixel/raccoon.webp',
  silkena:'../../assets/experimental/battle-visual/silkena.webp',spruce:'../../assets/experimental/battle-visual/spruce.webp'};

export function node(tag, cls, text) {
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(text!==undefined)el.textContent=text;
  return el;
}
export const canFocus=element=>element && element.getClientRects().length && !element.disabled &&
  !element.closest('[hidden]') && element.getAttribute('tabindex')!=='-1';

export function statusDetails(actor) {
  const statuses=[];
  if(!actor.hp)statuses.push(['KO','Knocked out','This combatant cannot act.']);
  if(actor.entangled)statuses.push(['≈','Entangled','Blocks physical actions, including Defend.']);
  if(actor.defendMultiplier)statuses.push(['◆','Defending','Effective DEF is doubled.']);
  if(actor.sleep)statuses.push(['Z','Sleep','The sleeping combatant cannot act.']);
  if(actor.mute)statuses.push(['◌','Mute','Blocks spells.']);
  if(actor.paralyze)statuses.push(['ϟ','Paralyzed','Prevents actions while active.']);
  for(const [stat,modifier] of Object.entries(actor.modifiers??{})){
    const direction=modifier.fraction>0?'increased':'decreased';
    statuses.push([stat.toUpperCase()+(modifier.fraction>0?'↑':'↓'),stat.toUpperCase()+' '+direction,'Effective '+stat.toUpperCase()+' is '+direction+'.']);
  }
  return statuses;
}
export const approximateHealth=actor=>actor.hp/actor.stats.hp>.5?'Healthy':actor.hp/actor.stats.hp>.25?'Injured':'Critical health';

function effects(actor) {
  const result=node('span','effects');
  const add=(mark,label)=>{
    const icon=node('span','effect',mark);
    icon.title=label;
    icon.setAttribute('aria-label',label);
    icon.setAttribute('role','img');
    result.append(icon);
  };
  for(const [mark,label] of statusDetails(actor))add(mark,label);
  return result;
}
function meter(value,max,kind) {
  const track=node('span','meter '+(kind==='enemy'?'enemy-meter':''));
  const fill=node('span','fill');
  const fraction=max>0?value/max:0;
  fill.style.setProperty('--fill',100*fraction+'%');
  fill.style.setProperty('--meter',kind==='mp'?'var(--blue)':'var(--green)');
  fill.style.setProperty('--enemy-color',fraction>.5?'var(--health-high,var(--green))':fraction>.25?'var(--health-mid,var(--amber))':'var(--health-low,var(--red))');
  track.append(fill);
  track.setAttribute('aria-hidden','true');
  return track;
}
function resource(label,value,max) {
  const el=node('span','resource');
  el.append(node('span','',label),node('span','',value+'/'+max),meter(value,max,label.toLowerCase()));
  return el;
}
const commandName=(id,chapter1)=>chapter1&&id==='wait'?'Break Free':titleCase(id);
function queueLabel(command,chapter1) {
  return command?commandName(command.skill,chapter1):'';
}
function actionTarget(action,data,actorName,showSelf=true) {
  if(action.target)return actorName(action.target);
  const kind=(data.skills[action.skill]??data.combos[action.skill])?.target;
  return kind==='enemies'?'All enemies':kind==='allies'?'All allies':showSelf?actorName(action.actor):'';
}
export function actionSummary(action,data,actorName) {
  return queueLabel(action,true)+' → '+actionTarget(action,data,actorName);
}
export function actionNarration(frame,actorName,round,chapter1=false) {
  const action=frame?.action;
  if(!action)return 'Resolving round '+(frame?.state.round||round);
  const actor=actorName(action.actor);
  if(chapter1&&['wait','tangled_vines'].includes(action.skill)){
    const launch=[...action.state.party,...action.state.foes];
    const current=[...frame.state.party,...frame.state.foes];
    if(action.skill==='wait'&&launch.some(member=>member.id===action.actor&&member.entangled)){
      if(!frame.contact)return actor+' struggles to break free from the vines!';
      return current.some(member=>member.id===action.actor&&member.entangled)
        ? 'The vines continue to restrain '+actor+'.' : actor+' breaks free from the vines!';
    }
    if(frame.contact&&action.skill==='tangled_vines'){
      const bound=current.filter(member=>member.entangled&&!launch.find(before=>before.id===member.id)?.entangled);
      if(bound.length)return bound.map(member=>member.name).join(' and ')+' tangled in vines!';
    }
  }
  const name=action.skill==='radiant_blade'?'Lyra and Halo':actor;
  const outcome=frame.feedback.find(hit=>hit.type!=='mp');
  if(outcome){
    const target=actorName(outcome.actor);
    if(outcome.type==='miss')return actor+' misses '+target;
    const feedback=outcome.type==='revive'?target+' revived':
      outcome.type==='heal'?target+' +'+outcome.amount+' HP':target+' −'+outcome.amount+' HP';
    return name+' · '+titleCase(action.skill)+' · '+(outcome.critical?'Critical hit · ':'')+feedback;
  }
  if(action.narration)return action.narration;
  const targets=(action.targets??[]).filter(id=>id!==action.actor).map(actorName);
  return name+' · '+titleCase(action.skill)+(targets.length?' → '+targets.join(', '):'');
}
export function enemyHealthVisible(difficulty,boss){
  return difficulty==='easy'||difficulty==='normal'&&!boss;
}

export function renderFighters({session,visible,interactive,layout,marked,describe,fighterBox,partyBox,chooseTarget,chooseActor,inspect,frame=session.frame,sceneHealth=false,healthVisible=()=>true}) {
  const {phase}=session;
  const actors=new Map([...visible.foes,...visible.party].map(actor=>[actor.id,actor]));
  const targets=interactive&&['target','group'].includes(phase)?session.targets():[];
  const actorsInMotion=new Set(actingCombatants(frame));
  const aimed=new Set((frame?.action?.targets??[]).filter(id=>!actorsInMotion.has(id)));
  const targetIds=new Set(targets.map(actor=>actor.id));
  const group=phase==='group';
  const isMarked=id=>targetIds.has(id)&&(group||marked===id);

  fighterBox.replaceChildren(...layout.spots.map(spot=>{
    const actor=actors.get(spot.id), enemy=spot.side==='enemy';
    const valid=phase==='target'&&targetIds.has(actor.id);
    const inspectable=inspect&&enemy&&interactive&&!['target','group','playback'].includes(phase)&&actor.hp;
    const item=node(valid||inspectable?'button':'div',['fighter',!enemy&&'ally',spot.boss&&'boss'].filter(Boolean).join(' '));
    item.dataset.fighter=actor.id;
    item.style.left=spot.x+'px';
    item.style.top=spot.y+'px';
    item.style.setProperty('--sprite-width',spot.w+'px');
    item.style.setProperty('--hit-width',spot.hitWidth+'px');
    item.style.setProperty('--hit-top',spot.hitTop-spot.y+'px');
    item.style.setProperty('--hit-height',spot.hitHeight+'px');
    item.style.setProperty('--label-width',spot.labelWidth+'px');
    item.hidden=!actor.hp&&enemy&&!actor.collapsed;
    if(enemy) {
      const tags=effects(actor);
      const info=node('span','enemy-info');
      if(tags.childElementCount)info.append(tags);
      const label=healthVisible(actor)?approximateHealth(actor):'';
      item.setAttribute('aria-label',[actor.name,label].filter(Boolean).join(', '));
      info.append(node('span','enemy-name',actor.name));
      if(healthVisible(actor))info.append(meter(actor.hp,actor.stats.hp,'enemy'));
      item.append(info);
    }
    if(!enemy&&sceneHealth) {
      const hp=node('span','hero-scene-hp');
      hp.append(meter(actor.hp,actor.stats.hp,'enemy'));
      hp.title=actor.name+' · '+actor.hp+'/'+actor.stats.hp+' HP';
      item.append(hp);
    }
    if(valid) {
      item.type='button';
      item.dataset.target=actor.id;
      if(!enemy)item.setAttribute('aria-label','Target '+actor.name);
      item.onclick=()=>{if(item.isConnected)chooseTarget(actor.id);};
    }
    if(inspectable) {item.type='button';item.dataset.inspect=actor.id;item.onclick=()=>inspect(actor.id);}
    item.toggleAttribute('data-marker',isMarked(actor.id));
    if(session.quickQueue)item.toggleAttribute('data-eligible',targetIds.has(actor.id));
    item.toggleAttribute('data-active',interactive&&actor.id===session.active && ['command','special'].includes(phase));
    item.toggleAttribute('data-acting',actorsInMotion.has(actor.id));
    item.toggleAttribute('data-aim',aimed.has(actor.id)&&actor.hp);
    return item;
  }));
  partyBox.dataset.count=visible.party.length;
  partyBox.replaceChildren(...visible.party.map(actor=>{
    const valid=phase==='target'&&targetIds.has(actor.id);
    const commandable=interactive&&actor.hp&&['command','special','review'].includes(phase);
    const item=node(valid||commandable?'button':'div','panel hero-panel');
    if(valid||commandable)item.type='button';
    const portrait=node('img');
    portrait.alt='';
    portrait.src=effectsArt[actor.id]?new URL(effectsArt[actor.id],import.meta.url):(characterPortrait(actor.id)??characterAsset(actor.id,'overworld/portrait.png'));
    const details=node('span');
    const label=node('span','hero-name',actor.name);
    const status=effects(actor);
    status.classList.add('party-effects');
    const queued=interactive?session.queued(actor.id):null;
    const summary=queued&&describe?describe(queued):queueLabel(queued);
    details.append(label);
    if(status.childElementCount)details.append(status);
    details.append(resource('HP',actor.hp,actor.stats.hp),resource('MP',actor.mp,actor.stats.mp),
      node('span','queued',!actor.hp?'Knocked out':actorsInMotion.has(actor.id)?'Acting now':aimed.has(actor.id)?'Targeted':summary));
    item.append(portrait,details);
    item.toggleAttribute('data-active',interactive&&actor.id===session.active && phase!=='playback');
    item.toggleAttribute('data-ko',!actor.hp);
    item.toggleAttribute('data-acting',actorsInMotion.has(actor.id));
    item.toggleAttribute('data-aim',aimed.has(actor.id)&&actor.hp);
    item.toggleAttribute('data-marker',isMarked(actor.id));
    if(session.quickQueue)item.toggleAttribute('data-eligible',targetIds.has(actor.id));
    if(valid) {
      item.dataset.target=actor.id;
      item.onclick=()=>{if(item.isConnected)chooseTarget(actor.id);};
    } else if(commandable) {
      item.dataset.actor=actor.id;
      item.onclick=()=>chooseActor(actor.id);
    }
    return item;
  }));
}

export function renderCommands({session,data,commandBox,beginTarget,commit,back,actorName,audio,sounds,result,abilityLabel='Special',autoAttack=false,endPractice,chapter1=false}) {
  function actionButton(label, activate, {disabled=false, detail, cls, ariaLabel}={}) {
    const button=node('button',cls,label);
    button.type='button';
    // Keep unavailable controls focusable and announce the reason. Activation
    // produces the approved unavailable cue and never enters the command flow.
    if(disabled)button.setAttribute('aria-disabled','true');
    if(ariaLabel)button.setAttribute('aria-label',ariaLabel);
    if(detail)button.append(node('span','sub',detail));
    button.onclick=()=>{
      if(!button.isConnected)return;
      audio.unlock();
      if(disabled){sounds.menu('invalid');return;}
      activate();
    };
    return button;
  }

  const {phase,active}=session;
  commandBox.classList.toggle('target-controls',['target','group'].includes(phase));
  commandBox.replaceChildren();
  const heading=label=>commandBox.append(node('h2','',label));
  const add=(label,activate,options)=>{
    const button=actionButton(label,activate,options);
    commandBox.append(button);
    return button;
  };
  function secondary(){
    const control=add('Back',back);
    if(session.quickQueue)control.classList.add('battle-back');
  }
  if(phase==='command') {
    heading(actorName(active));
    for(const [id,label] of [[session.primaryCommand,commandName(session.primaryCommand,chapter1)],['special',abilityLabel],[session.defenseCommand,commandName(session.defenseCommand,chapter1)],['flee','Flee']]) {
      if(id==='flee'&&endPractice){
        add('End Practice',endPractice).dataset.command='end-practice';
        continue;
      }
      const reason=id==='special'?(session.specials().length?'':'No learned abilities'):session.blocked(id);
      const activate=id==='special'?()=>commit(()=>session.openSpecial()):()=>beginTarget(id,'command');
      const hideDetail=id==='flee'&&(session.quickQueue||chapter1&&reason);
      const detail=hideDetail?'':reason||(id==='flee'?Math.round(session.chanceToFlee*100)+'% chance':'');
      add(label,activate,{disabled:reason,detail}).dataset.command=id;
    }
    if(session.state.letGo)add('Let Go',()=>beginTarget('let_go','command')).dataset.command='let_go';
    if(autoAttack&&session.autoAvailable)add('Auto Attack',()=>commit(()=>session.autoAttack())).dataset.command='auto';
    if(session.actions().length||(session.quickQueue&&session.queued(active)))secondary();
  } else if(phase==='awakening'||phase==='awakeningChoice'){
    heading('Lyra + Halo');
    if(phase==='awakening')add('Combo',()=>commit(()=>session.openAwakening()));
    else {
      add('Radiant Blade',()=>commit(()=>session.confirm()),{detail:chapter1?'Combo Ability · 0 MP':'Awaken together · 0 MP',cls:'confirm-button'});
      secondary();
    }
  } else if(phase==='special') {
    heading(actorName(active)+' · '+abilityLabel);
    const list=node('div','choices');
    for(const id of session.specials()) {
      const def=data.skills[id], reason=session.blocked(id);
      const cost=def?def.mp+' MP':data.combos[id].mpEach+' MP each';
      const effect=specialDescription(id,def);
      const button=actionButton(titleCase(id),()=>beginTarget(id,'special'),{disabled:reason,detail:[cost,effect,reason].filter(Boolean).join(' · ')});
      button.dataset.special=id;
      list.append(button);
    }
    commandBox.append(list);
    secondary();
  } else if(phase==='group') {
    add('Confirm',()=>commit(()=>session.confirm()),
      {cls:'confirm-button',ariaLabel:'Confirm '+titleCase(session.choice)});
    if(session.quickQueue)secondary();
    else add('Cancel',back);
  } else if(phase==='target') {
    if(session.quickQueue){
      for(const actor of session.targets()) {
        const control=add(actor.name,()=>commit(()=>session.target(actor.id)));
        control.dataset.pick=actor.id;
      }
      secondary();
    }else add('Cancel target',back);
  } else if(phase==='review') {
    heading(session.quickQueue?'Review actions':'Confirm round');
    const list=node('div','choices');
    for(const action of session.actions()) {
      const combo=data.combos[action.skill];
      const target=actionTarget(action,data,actorName,session.quickQueue);
      list.append(actionButton((combo?combo.participants.map(actorName).join(' + '):actorName(action.actor))+' · '+queueLabel(action,chapter1),
        ()=>commit(()=>session.choose(action.actor)),{detail:target}));
    }
    if(session.quickQueue)commandBox.append(list);
    add(session.quickQueue?'Resolve Round':'Resolve round',()=>commit(()=>session.confirm()),{cls:'confirm-button'});
    if(session.quickQueue)secondary();
    else commandBox.append(list);
  } else if(phase==='decision'||phase==='warning') {
    const flee=phase==='decision';
    const release=flee&&session.pending?.skill==='let_go';
    heading(release?'Let the enemies go?':flee?'Flee encounter?':'Replace queued actions?');
    const soleTarget=!flee&&session.quickQueue&&session.targets().length===1;
    commandBox.append(node('p','',release?'End the encounter peacefully.':flee?'The party will attempt to escape together.':
      soleTarget?'Replace both actions with '+titleCase(session.choice)+' on '+session.targets()[0].name+'?':
      'Radiant Blade reserves Lyra and Halo. Queued actions are replaced only after you choose a target.'));
    const proceed=release?'Let Go':flee?'Attempt escape':soleTarget?'Replace actions':'Choose target';
    add(proceed,()=>commit(()=>session.confirm()),{cls:'confirm-button'});
    secondary();
  } else if(phase==='result') result({heading,add});
}
export function moveFocus(direction,{fromPad,choices,entries,sounds}) {
  const current=document.activeElement;
  if(fromPad&&adjustPadControl(current,direction)){sounds.menu('nav');return;}
  if(current===entries&&['up','down'].includes(direction)) {
    current.scrollBy(0,direction==='up'?-52:52);
    return;
  }
  const items=choices(), horizontal=['left','right'].includes(direction);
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

export const battleSpeeds=[1,1.5,2,3];
export const battleSpeed=value=>battleSpeeds.includes(value)?value:1;

export function battleLayout(renderer, state, get, {textScale=1}={}) {
  const field=get('battlefield'), toolbar=get('toolbar');
  const width=field.clientWidth, height=field.clientHeight;
  const minimum=Number.parseFloat(getComputedStyle(field).getPropertyValue('--battle-command-min'))||142;
  return renderer.layout(state,{width,height,textScale,
    sideInset:Math.max(toolbar.offsetLeft,field.clientWidth-toolbar.offsetLeft-toolbar.offsetWidth),
    header:toolbar.offsetTop+toolbar.offsetHeight,
    menuWidth:getComputedStyle(field).getPropertyValue('--stack-commands').trim()==='1'?0:Math.max(minimum,Math.min(width*(textScale>1?.34:.29),textScale>1?355:340)),
  });
}

export function renderHistory(entries, logs) {
  entries.replaceChildren();
  if(!logs.length)entries.append(node('p','','Round history will appear here.'));
  for(const line of logs)entries.append(/^Round \d+$/.test(line)?node('h2','',line):node('p','',line));
  entries.scrollTop=entries.scrollHeight;
}
