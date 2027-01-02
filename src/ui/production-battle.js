import {readingChoices,motionRate,readingLabel,readingDuration} from './battle-presentation.js';
import {encounterPhaseTrack} from '../data/music.js';
import {readableBattleScenes,chapterOneBattleScenes,finaleScenes} from '../data/chapter-finale.js';
import {createScriptedBattleDialogue} from './scripted-battle-dialogue.js';
import {preloadDialoguePortraits} from './dialogue-portrait.js';
import {announcementDuration,encounterSetting,enemyAbilityName} from './encounter-settings.js';
import {adjustPadControl} from './gamepad.js';
import {accessibilityControls,textScale} from './accessibility-settings.js';
import {enemyLabelSize} from './battle-formation.js';
import {createBattleSession,titleCase} from './battle-session.js';
import {createBattleRenderer} from './battle-visual-renderer.js';
import {createBattleResultsAudio} from './battle-results-audio.js';
import {showBattleResults} from './battle-results-view.js';
import {mountBattleInterface} from './battle-interface-shell.js';
import {
  actionSummary,actionNarration,approximateHealth,battleLayout,battleSpeeds,canFocus,enemyHealthVisible,moveFocus,node,renderCommands,renderFighters,renderHistory,statusDetails,
} from './battle-interface-view.js';

const directions={arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right'};

export async function createProductionBattle(root,{data,edition,quickQueue=false,readable=false,audio,sounds,preferences,changePreferences,reduced,fullscreen}) {
  mountBattleInterface(root,{tools:`
    <button id="inspect" class="panel icon" type="button" aria-label="Inspect combatants" title="Inspect combatants">ⓘ</button>
    <button id="battle-settings" class="panel" type="button">Settings</button>
    <button id="battle-fullscreen" class="panel icon" type="button" aria-label="Toggle fullscreen">⛶</button>
  `});
  root.toggleAttribute('data-readable',readable);
  const get=id=>root.querySelector('#'+id);
  const toolbar=get('toolbar'), commandBox=get('commands'), partyBox=get('party'), fighterBox=get('fighters'), narration=get('narration');
  get('speed').remove();
  const renderer=await createBattleRenderer(get('stage').querySelector('canvas'),{production:true,edition});
  const resultsAudio=createBattleResultsAudio(audio);
  const battleTracks=new Map();
  let soundtrack, onPurified, resumeExplorationMusic;
  function playBattleMusic(track) {
    if(track&&!battleTracks.has(track))battleTracks.set(track,audio.override(track,{restart:true}));
  }
  function stopBattleMusic() {
    for(const release of battleTracks.values())release();
    battleTracks.clear();
  }
  root.toggleAttribute('data-chapter-one',!!edition);
  const field=get('battlefield'), resultsBox=node('section','panel battle-results');
  resultsBox.setAttribute('aria-label','Battle results');
  resultsBox.hidden=true;
  field.append(resultsBox);
  const announcement=node('section','panel enemy-announcement');
  const announcementText=node('div','enemy-announcement-copy');
  announcementText.setAttribute('role','status');
  const acknowledge=node('button','','Continue');
  acknowledge.type='button';
  announcement.append(announcementText);
  if(readable){
    acknowledge.className='battle-continue';
    acknowledge.hidden=true;
    announcementText.id='battle-notice';
    acknowledge.setAttribute('aria-describedby',announcementText.id);
    field.append(acknowledge);
  }else announcement.append(acknowledge);
  announcement.hidden=true;
  root.append(announcement);
  let announced, shownScene, announcementElapsed=0, announcementMode;
  const script=createScriptedBattleDialogue(field,()=>{
    session.acknowledge();
    shownScene=undefined;
    root.focus({preventScroll:true});
  },{synchronize:!!edition,tapToAdvance:readable});
  const dialog=node('dialog','panel battle-dialog'), body=node('div','battle-dialog-content');
  const dialogHeader=node('div','dialog-heading'), dialogTitle=node('h1');
  dialogTitle.id='battle-dialog-title';
  dialog.setAttribute('aria-labelledby',dialogTitle.id);
  const close=node('button','','Done');
  close.type='button';
  dialogHeader.append(dialogTitle,close);
  dialog.append(dialogHeader,body);
  root.append(dialog);
  let session, initial, layout, marked, title, endBattle, results, lastTick, returnFocus, paused, intro, previewExit, practice;
  let suspension, suspensionBusy=false, restoreLocked=false;

  const actorName=id=>[...session.state.foes,...session.state.party].find(actor=>actor.id===id)?.name??'';
  const options=()=>[...(dialog.open?dialog:root).querySelectorAll('button,input,select,[tabindex]')].filter(canFocus);
  const labelButtons=()=>{root.dataset.style=preferences().battleTheme==='c'?'c':'d';};
  const playbackRate=speed=>session?.state.bossStory&&session.state.radiantUnlocked&&session.phase==='playback'
    ? (reduced()?2:.5) : motionRate(speed);
  const showHealth=actor=>enemyHealthVisible(session.state.difficulty,session.state.boss&&['gaunt','angel'].includes(actor.definition));
  function syncTools(){
    const locked=session.phase==='playback';
    for(const id of ['log','inspect','battle-settings'])get(id).disabled=locked;
  }
  function syncNarration() {
    root.dataset.phase=intro>0?'intro':session.phase;
    let text=title;
    if(session.error)text=session.error;
    else if(intro>0)text=session.state.boss?'Gaunt blocks the way.':'An encounter!';
    else if(session.phase==='group')text=titleCase(session.choice)+' · '+(data.skills[session.choice]?.target==='enemies'?'All enemies':'All allies');
    else if(session.phase==='target')text=titleCase(session.choice)+' · '+(quickQueue
      ? (session.state.foes.includes(session.targets()[0])?'Choose a highlighted enemy':'Choose a highlighted ally') : 'Select target');
    else if(quickQueue&&session.phase==='special')text=actorName(session.active)+' · Choose an available ability';
    else if(quickQueue&&session.phase==='review')text='Select an action to change it, or resolve the round.';
    else if(quickQueue&&session.phase==='command')text=actorName(session.active)+' · Choose an action';
    else if(session.phase==='playback')text=actionNarration(session.frame,actorName,session.state.round,!!edition);
    else if(session.phase!=='result')text+=' · Round '+(session.state.round+1);
    const actor=session.frame?.action;
    root.toggleAttribute('data-enemy-ability',session.phase==='playback'&&actor?.actor?.startsWith('enemy_')&&actor.skill!=='attack');
    root.toggleAttribute('data-entanglement',!!edition&&session.phase==='playback'&&['wait','tangled_vines'].includes(actor?.skill));
    if(edition&&actor?.skill==='wait'&&session.frame.contact&&preferences().enemyAnnouncements!=='off'&&
        actor.state.party.some(member=>member.id===actor.actor&&member.entangled)){
      text='';
    }
    if(readable&&session.phase==='playback'&&(
      session.dialogue||session.announcement||actor?.skill==='wibble'||
      preferences().combatNotifications!=='standard'||
      (actor?.skill==='heal'&&actor.assistedBy)))text='';
    if(narration.textContent!==text)narration.textContent=text;
  }
  function fighters() {
    const focus=document.activeElement;
    const fighter=focus.dataset.fighter;
    const party=partyBox.contains(focus) && (focus.dataset.target??focus.dataset.actor);
    renderFighters({session,visible:session.visible,interactive:intro<=0&&session.phase!=='result',
      layout,marked,sceneHealth:true,healthVisible:showHealth,fighterBox,partyBox,
      describe:quickQueue?action=>actionSummary(action,data,actorName):undefined,
      chooseTarget:id=>commit(()=>session.target(id)),
      chooseActor:id=>commit(()=>session.choose(id)),inspect});
    if(fighter||party){
      const box=fighter?fighterBox:partyBox;
      [...box.querySelectorAll('button')].find(el=>fighter?el.dataset.fighter===fighter:
        [el.dataset.actor,el.dataset.target].includes(party))?.focus({preventScroll:true});
    }
  }
  function render(focus=false){
    fighters();
    syncNarration();
    syncTools();
    if(intro>0||results){commandBox.replaceChildren();return;}
    renderCommands({session,data,commandBox,beginTarget,commit,back,actorName,audio,sounds,
      result:()=>{},chapter1:!!edition,abilityLabel:'Abilities',autoAttack:!practice,endPractice:practice?stopPractice:undefined});
    if(focus&&!dialog.open)focusCommands();
  }
  function focusCommands() {
    const target=[...fighterBox.querySelectorAll('[data-target]')].find(el=>el.dataset.target===marked)
      ??(quickQueue?partyBox.querySelector('[data-target]'):null);
    const remembered=[...commandBox.querySelectorAll('[data-special]')].find(el=>el.dataset.special===session.lastSpecial);
    // Selecting the last command must not turn a repeated Enter into execution.
    const revise=quickQueue&&session.phase==='review'?commandBox.querySelector('.choices button'):null;
    const first=target??remembered??revise??commandBox.querySelector('.confirm-button, button:not([aria-disabled=true])')
      ??(session.phase==='playback'?root:get('log'));
    first.focus({preventScroll:!remembered&&!revise});
  }
  function commit(change,feedback='confirm') {
    const was=session.phase;
    change();
    if(session.phase==='target')marked=session.targets()[0]?.id;
    if(session.error)sounds.menu('invalid');
    else if(was!=='playback'&&session.phase==='playback')sounds.menu('round');
    else sounds.menu(feedback);
    render(true);
  }
  function beginTarget(id,origin){commit(()=>session.select(id,origin));}
  function back() {
    if(suspensionBusy||restoreLocked)return;
    if(dialog.open){sounds.menu('back');dialog.close();return;}
    if(intro>0||results||session.phase==='playback')return;
    commit(()=>session.back(),'back');
  }
  function updateLayout() {
    if(!session||root.hidden)return;
    root.style.setProperty('--enemy-font',enemyLabelSize(field.clientWidth,field.clientHeight)+'px');
    const scale=textScale(preferences().textSize);
    layout=battleLayout(renderer,initial,get,{textScale:scale});
    fighters();
  }
  new ResizeObserver(updateLayout).observe(field);

  function modal(label) {
    if(!dialog.open)returnFocus=document.activeElement;
    dialogTitle.textContent=label;
    body.replaceChildren();
    sounds.menu('confirm');
    if(!dialog.open){
      if(root.closest('[data-touch-controls=visible]')){
        // Trap focus in the battlefield settings while leaving the side controls usable.
        field.inert=partyBox.inert=true;
        dialog.classList.add('touch-dialog');
        dialog.show();
      }else dialog.showModal();
    }
    close.focus({preventScroll:true});
  }
  function log() {
    if(restoreLocked||dialog.hasAttribute('data-confirm-suspension')||session.phase==='playback')return;
    if(dialog.open&&dialogTitle.textContent==='Battle log'){dialog.close();return;}
    modal('Battle log');
    const entries=node('div');
    entries.id='entries';
    entries.tabIndex=0;
    entries.setAttribute('aria-label','Encounter history');
    body.append(entries);
    renderHistory(entries,session.history);
    entries.focus({preventScroll:true});
  }
  function inspect(id) {
    if(restoreLocked||dialog.hasAttribute('data-confirm-suspension')||session.phase==='playback')return;
    modal('Inspect combatants');
    const {foes,party}=session.visible;
    const selection=node('div','inspection-options'), detail=node('div','inspection-detail');
    function show(actor){
      for(const button of selection.children)button.setAttribute('aria-pressed',String(button.dataset.combatant===actor.id));
      const enemy=foes.includes(actor);
      detail.replaceChildren(node('h2','',actor.name));
      if(enemy){
        const description=actor.definition==='angel'?'A Flying Wibble held captive.':data.enemies[actor.definition].description;
        if(description)detail.append(node('p','',description));
        if(showHealth(actor))detail.append(node('p','',approximateHealth(actor)));
        const observed=session.observedSkills(actor);
        detail.append(node('p','','Observed abilities · '+(observed.map(titleCase).join(', ')||'None yet')));
      }
      const statuses=statusDetails(actor);
      if(statuses.length)detail.append(...statuses.map(([mark,label,meaning])=>node('p','',mark+' '+label+' · '+meaning)));
      else detail.append(node('p','','No active status effects'));
    }
    const actors=[...foes.filter(actor=>actor.hp),...party];
    for(const actor of actors) {
      const button=node('button','',actor.name);
      button.type='button';
      button.dataset.combatant=actor.id;
      button.onclick=()=>show(actor);
      selection.append(button);
    }
    body.append(selection,detail);
    show(actors.find(actor=>actor.id===id)??actors[0]);
  }
  function settings() {
    if(restoreLocked||dialog.hasAttribute('data-confirm-suspension')||session.phase==='playback')return;
    if(dialog.open&&dialogTitle.textContent==='Battle settings'){dialog.close();return;}
    modal('Battle settings');
    if(suspension&&intro<=0&&session.canSuspend){
      const option=node('button','','Suspend & Quit');
      option.type='button';
      option.onclick=confirmSuspension;
      body.append(option);
    }
    const theme=node('label','','Interface theme');
    const select=node('select');
    select.setAttribute('aria-label','Interface theme');
    select.add(new Option('Navy and gold','d'));
    select.add(new Option('Parchment','c'));
    select.value=root.dataset.style;
    select.onchange=()=>{changePreferences({battleTheme:select.value});labelButtons();body.querySelector('.battle-palette-preview').dataset.theme=select.value;};
    theme.append(select);
    const speedLabel=node('label','','Battle speed'), speedSelect=node('select');
    speedSelect.setAttribute('aria-label','Battle speed');
    for(const speed of readable?readingChoices(preferences().battleSpeed):battleSpeeds)speedSelect.add(new Option(readable?readingLabel(speed):speed+'×',speed));
    speedSelect.value=preferences().battleSpeed;
    speedSelect.onchange=()=>changePreferences({battleSpeed:Number(speedSelect.value)});
    speedLabel.append(speedSelect);
    body.append(theme,speedLabel,encounterSetting('enemyAnnouncements',preferences(),changePreferences),
      ...(readable?[encounterSetting('combatNotifications',preferences(),changePreferences)]:[]),accessibilityControls(preferences(),patch=>{
      changePreferences(patch);
      updateLayout();
    },{restoreDefaults:!!edition}));
    for(const [group,name] of [['music','Music'],['effects','Sound effects']]){
      const volume=node('label'), caption=node('span'), range=node('input'), mute=node('label','check'), check=node('input');
      const key=group+'Volume', muted=group+'Muted';
      range.type='range';range.min=0;range.max=100;range.step=5;range.value=preferences()[key];
      function update(){caption.textContent=name+' volume · '+range.value+'%';}
      range.oninput=()=>{changePreferences({[key]:range.valueAsNumber});update();};
      check.type='checkbox';check.checked=preferences()[muted];
      check.onchange=()=>changePreferences({[muted]:check.checked});
      update();
      volume.append(caption,range);
      mute.append(check,'Mute '+name.toLowerCase());
      body.append(volume,mute);
    }
  }
  async function confirmSuspension() {
    if(suspensionBusy||!suspension||intro>0||!session.canSuspend)return;
    modal('Suspend & Quit?');
    returnFocus=null;
    toolbar.inert=true;
    dialog.dataset.confirmSuspension='';
    close.textContent='Keep Battling';
    const detail=node('p','','Resume this battle from the title screen.');
    const status=node('p');
    status.setAttribute('role','status');
    const confirm=node('button','','Suspend & Quit');
    confirm.type='button';
    confirm.disabled=true;
    const actions=node('div','suspension-actions');
    actions.append(close,confirm);
    body.append(detail,actions,status);
    const setBusy=value=>{
      suspensionBusy=value;
      close.disabled=value;
      confirm.disabled=value;
      dialog.setAttribute('aria-busy',String(value));
    };
    setBusy(true);
    let existing;
    try {
      existing=await suspension.read();
    } catch {
      setBusy(false);
      confirm.disabled=true;
      status.textContent='This browser couldn’t open suspended battle storage. You can keep battling.';
      close.focus({preventScroll:true});
      return;
    }
    if(existing.valid)detail.textContent='This will replace the battle you already have waiting on the title screen.';
    confirm.onclick=async()=>{
      if(suspensionBusy)return;
      setBusy(true);
      status.textContent='Saving your battle…';
      try {
        await suspension.save({...session.snapshot(),marked},existing.raw);
      } catch {
        setBusy(false);
        status.textContent='Your battle couldn’t be saved. Keep battling or reopen this menu to try again.';
        close.focus({preventScroll:true});
        return;
      }
      const quit=suspension.quit;
      suspensionBusy=false;
      closeBattle();
      quit();
    };
    setBusy(false);
    close.focus({preventScroll:true});
  }
  close.onclick=back;
  dialog.addEventListener('cancel',event=>{event.preventDefault();back();});
  dialog.addEventListener('close',()=>{
    dialog.classList.remove('touch-dialog');
    toolbar.inert=false;
    if(Object.hasOwn(dialog.dataset,'confirmSuspension')){
      delete dialog.dataset.confirmSuspension;
      dialogHeader.append(close);
    }
    close.textContent='Done';
    close.disabled=false;
    dialog.removeAttribute('aria-busy');
    field.inert=partyBox.inert=false;
    if(!session)return;
    if(returnFocus?.isConnected&&returnFocus.getClientRects().length)returnFocus.focus({preventScroll:true});
    else if(results)results.focus();
    else if(intro<=0&&session.phase!=='playback')render(true);
  });
  get('log').onclick=log;
  get('inspect').onclick=()=>inspect();
  get('battle-settings').onclick=settings;
  if(readable)get('battle-fullscreen').remove();
  else get('battle-fullscreen').onclick=fullscreen;
  root.addEventListener('pointerdown',()=>root.classList.remove('navigating'));
  root.addEventListener('focusin',event=>{
    const id=event.target.dataset.target??event.target.dataset.pick;
    if(session?.phase!=='target'||!id)return;
    marked=id;
    for(const target of root.querySelectorAll('[data-target],[data-pick]')){
      target.toggleAttribute('data-marker',session.multiTarget||(target.dataset.target??target.dataset.pick)===marked);
    }
  });
  function move(direction,fromPad=false) {
    root.classList.add('navigating');
    const current=document.activeElement;
    if(fromPad&&options().includes(current)&&adjustPadControl(current,direction)){
      sounds.menu('nav');
      return;
    }
    if(fromPad&&dialog.open&&dialogTitle.textContent==='Battle settings'&&['up','down'].includes(direction)){
      const controls=options(), index=controls.indexOf(current);
      controls[(index+(direction==='up'?-1:1)+controls.length)%controls.length]?.focus();
      sounds.menu('nav');
      return;
    }
    if(fromPad&&session.phase==='command'&&!dialog.open){
      const commands=[...commandBox.querySelectorAll(quickQueue?'[data-command], .battle-back':'[data-command]')];
      const index=commands.indexOf(current);
      let next;
      if(direction==='up'||direction==='down'){
        next=commands[index<0?0:(index+(direction==='up'?-1:1)+commands.length)%commands.length];
      }else{
        const secondary=[...toolbar.querySelectorAll('button')].filter(canFocus);
        const side=secondary.indexOf(current);
        if(side<0)next=direction==='left'?secondary.at(-1):secondary[0];
        else next=secondary[side+(direction==='left'?-1:1)]??commands[0];
      }
      if(next&&next!==current){next.focus();sounds.menu('nav');}
      return;
    }
    const choices=()=>session.phase==='target'&&!dialog.open&&current.dataset.target
      ? [...fighterBox.querySelectorAll('[data-target]')] : options();
    moveFocus(direction,{choices,entries:get('entries'),sounds});
  }
  function dismissAnnouncement(){
    session.acknowledge();
    announced=undefined;
    announcement.hidden=true;
    acknowledge.hidden=true;
    if(document.activeElement===acknowledge)root.focus({preventScroll:true});
  }
  acknowledge.onclick=()=>{
    if(!announcement.hidden&&session?.announcement===announced&&
        (readable||preferences().enemyAnnouncements==='manual'))dismissAnnouncement();
  };
  function showAnnouncement(dt,speed){
    const action=session.announcement;
    // Notices use the same pause/input surface as ability previews, but an
    // optional preview setting must never disable a consequence.
    const mode=action.message?(action.critical?'manual':'timed'):preferences().enemyAnnouncements;
    if(mode==='off'){dismissAnnouncement();return;}
    if(action!==announced||mode!==announcementMode){
      announced=action;announcementMode=mode;announcementElapsed=0;
      if(action.message){
        announcementText.replaceChildren(node('strong','',action.message));
      }else if(action.breakFree){
        announcementText.replaceChildren(node('strong','',actorName(action.actor)+' breaks free of the entanglement!'));
      }else{
        announcementText.replaceChildren(
          node('span','',actorName(action.actor)),
          node('strong','',enemyAbilityName(action.skill)),
          ...(!edition?[node('span','','Preparing special attack!')]:[]),
        );
      }
      announcement.scrollTop=0;
      announcement.hidden=false;
      acknowledge.hidden=mode!=='manual';
      if(mode==='manual')acknowledge.focus({preventScroll:true});
    }
    announcementElapsed+=dt;
    const duration=action.message?readingDuration(action,speed):announcementDuration(mode,speed);
    if(announcementElapsed>=duration)dismissAnnouncement();
  }
  // A click belongs to the displayed notice only; never forward it to the
  // command box or to an unrevealed page on the following animation frame.
  announcement.onclick=event=>{
    if(readable&&event.target!==acknowledge&&!announcement.hidden)acknowledge.click();
  };
  function closeBattle() {
    announced=undefined;
    announcement.hidden=true;
    acknowledge.hidden=true;
    script.hide();
    shownScene=undefined;
    previewExit?.remove();
    previewExit=undefined;
    session=null;
    suspension=undefined;
    restoreLocked=false;
    root.inert=false;
    if(dialog.open)dialog.close();
    results=null;
    resultsBox.hidden=true;
    root.hidden=true;
    sounds.stop();
    stopBattleMusic();
    resumeExplorationMusic?.();
    resumeExplorationMusic=undefined;
  }
  function stopPractice() {
    const complete=endBattle;
    closeBattle();
    resultsAudio.stop();
    complete({outcome:'stopped'});
  }
  function finish() {
    const result={...session.state, observations:Object.fromEntries(session.state.foes
      .filter(foe=>foe.definition!=='angel').map(foe=>[foe.definition,session.observedSkills(foe)]))};
    const complete=endBattle;
    closeBattle();
    // Recovery or the destination map chooses the new exploration track.
    complete(result);
    resultsAudio.stop();
  }
  return {
    start({battle,rng,region,name,remembered,remember,finish,exitPreview,music,purified,suspendBattle,resume,practice:practiceMode=false}) {
      practice=practiceMode;
      session=createBattleSession({data,battle,rng,quickQueue,remembered,remember,announce:true,readable,notifications:()=>preferences().combatNotifications,resume:resume?.selection,chapter1:!!edition});
      initial=resume?.initial??battle;
      suspension=suspendBattle;
      restoreLocked=!!resume;
      root.inert=restoreLocked;
      soundtrack=music;
      onPurified=purified;
      const restoredTrack=resume&&battle.frantic?encounterPhaseTrack(soundtrack,'gaunt-frantic'):undefined;
      playBattleMusic(restoredTrack??soundtrack?.track);
      if(soundtrack?.track)resumeExplorationMusic=audio.holdExploration();
      title=name;
      endBattle=finish;
      results=null;
      intro=practice||resume||reduced()?0:1450;
      marked=resume?.marked??(session.phase==='target'?session.targets()[0]?.id:null);
      lastTick=undefined;
      paused=false;
      root.dataset.region=region;
      root.hidden=false;
      if(exitPreview){
        previewExit=node('button','panel','End preview');
        previewExit.type='button';
        previewExit.onclick=()=>{
          closeBattle();
          resultsAudio.stop();
          exitPreview();
        };
        toolbar.querySelector('.tools').prepend(previewExit);
      }
      labelButtons();
      updateLayout();
      root.tabIndex=-1;
      render(!restoreLocked);
      if(intro>0)root.focus({preventScroll:true});
    },
    activateRestored(){
      restoreLocked=false;
      root.inert=false;
      focusCommands();
    },
    cancelRestore:closeBattle,
    update(now) {
      if(!session)return;
      const dt=lastTick===undefined?0:Math.min(80,now-lastTick);
      lastTick=now;
      const wait=dialog.open||document.hidden;
      const speed=preferences().battleSpeed;
      if(paused!==wait) {
        paused=wait;
        sounds.cancelAction();
        if(!paused)sounds.resumeBed(session.frame,playbackRate(speed));
      }
      root.toggleAttribute('data-reduced',reduced());
      if(!wait&&intro>0){
        intro-=dt*speed;
        if(intro<=0)render(true);
      } else if(!wait&&session.dialogue){
        if(shownScene!==session.dialogue){
          shownScene=session.dialogue;
          if(shownScene==='learned')preloadDialoguePortraits(finaleScenes.purification,{purified:true});
          const pages=(readable&&readableBattleScenes[shownScene])||(edition&&chapterOneBattleScenes[shownScene])||finaleScenes[shownScene];
          script.show(pages,{lyra:'Lyra',halo:'Halo',gaunt:'Gaunt',angel:'Angel',notification:''});
        }
      } else if(!wait&&session.announcement){
        showAnnouncement(dt,speed);
      } else if(!wait&&session.phase==='playback'){
        if(session.advance(dt,playbackRate(speed),sounds.cue)){
          if(session.phase==='result'){
            // Keep the last action on-screen until the animation clock settles.
            sounds.cancelAction();
            const {state}=session;
            if(!practice&&['victory','defeat'].includes(state.outcome))resultsAudio.play(state.outcome);
            if(state.bossStory&&state.outcome==='victory'&&state.radiantUnlocked)onPurified?.();
            stopBattleMusic();
            commandBox.replaceChildren();
            syncNarration();
            syncTools();
            fighters();
            results=showBattleResults(resultsBox,{start:initial,state,data,finish,audio:resultsAudio,reduced,edition,practice,
              manualDetails:()=>readable||reduced()||preferences().textSize!=='standard'});
          } else if(session.phase==='playback'){fighters();syncNarration();}
          else render(true);
        }
      } else if(!wait&&results)results.update(dt);
      const prefs=preferences();
      if(session){
        if(session.phase!=='result')playBattleMusic(encounterPhaseTrack(soundtrack,script.visibleCue,session.frame));
        renderer.draw(session.visible,layout,session.frame,now,reduced(),false,
          {detailed:readable&&prefs.combatNotifications==='detailed',shake:prefs.screenShake,brightEffects:prefs.brightEffects,textScale:textScale(prefs.textSize),sceneCue:script.cue,storyBoss:session.state.bossStory});
      }
      audio.update();
    },
    key(event) {
      if(suspensionBusy||restoreLocked){event.preventDefault();return;}
      if(event.ctrlKey||event.metaKey||event.altKey)return;
      const key=event.key.toLowerCase();
      if(event.repeat&&['enter','z',' '].includes(key)){event.preventDefault();return;}
      if(session?.phase==='playback'){
        if(['enter','z',' '].includes(key)&&!event.target.closest('#toolbar')){
          event.preventDefault();
          if(script.active)script.advance();
          else if(session.announcement&&(readable||preferences().enemyAnnouncements==='manual'))acknowledge.click();
        }
        return;
      }
      if(key==='escape'||key==='x'){event.preventDefault();back();return;}
      if(key==='tab'&&dialog.open&&dialog.classList.contains('touch-dialog')){
        const choices=options(), index=choices.indexOf(document.activeElement);
        event.preventDefault();
        (index<0?choices[0]:choices[(index+(event.shiftKey?-1:1)+choices.length)%choices.length])?.focus();
        return;
      }
      if(event.target.matches('input,select')&&!['z'].includes(key))return;
      if(directions[key]){event.preventDefault();move(directions[key]);}
      else if(key==='z'){event.preventDefault();document.activeElement.click();}
      else if(key==='l'&&!event.repeat){event.preventDefault();log();}
      else if(key==='i'&&!event.repeat){event.preventDefault();inspect();}
    },
    get inputContext(){return script.page??session?.announcement??(dialog.open?dialog:root.dataset.phase);},
    input(action) {
      if(suspensionBusy||restoreLocked)return;
      if(session?.phase==='playback'){
        if(action==='confirm'){
          if(script.active)script.advance();
          else if(session.announcement&&(readable||preferences().enemyAnnouncements==='manual'))acknowledge.click();
        } else if(script.active&&['up','down'].includes(action))script.scroll(action);
        return;
      }
      if(action==='cancel')back();
      else if(action==='confirm'){
        const choices=options(), current=document.activeElement;
        const control=choices.includes(current)?current:choices[0];
        if(!adjustPadControl(control,action))control?.click();
      } else if(action==='menu') {
        if(dialog.hasAttribute('data-confirm-suspension'))back();
        else settings();
      }
      else if(action==='log')log();
      else if(action==='inspect')inspect();
      else move(action,true);
    },
    back,
    suspend(){sounds.cancelAction();},
  };
}
