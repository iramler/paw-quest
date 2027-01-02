import {renderDialogueText} from './dialogue.js';
import {createDialoguePortrait,preloadDialoguePortraits} from './dialogue-portrait.js';

export function createScriptedBattleDialogue(container,onFinish,{synchronize=false,tapToAdvance=false}={}){
  const box=document.createElement('section'), portrait=document.createElement('span');
  const copy=document.createElement('div'), speaker=document.createElement('strong'), line=document.createElement('p');
  const button=document.createElement('button');
  box.className='scripted-battle-dialogue';
  box.setAttribute('aria-label','Battle dialogue');
  copy.className='dialogue-copy';
  copy.setAttribute('aria-live','polite');
  portrait.className='dialogue-portrait';
  portrait.setAttribute('aria-hidden','true');
  portrait.hidden=true;
  const showPortrait=createDialoguePortrait(portrait,{decodeBudget:synchronize?800:0});
  button.type='button';
  button.textContent='Continue';
  copy.append(speaker,line);
  box.append(portrait,copy);
  if(tapToAdvance){
    button.className='battle-continue';
    button.hidden=true;
    copy.id='battle-script-copy';
    button.setAttribute('aria-describedby',copy.id);
    container.append(button);
  }else box.append(button);
  container.append(box);
  box.hidden=true;
  let entry, index=0;
  function render(){
    const current=entry, pageIndex=index;
    const page=current.pages[pageIndex], actor=page[0];
    if(synchronize)box.hidden=button.hidden=true;
    const who=tapToAdvance&&page[3]?.character==='halo'?'halo':actor;
    speaker.textContent=current.names[who]??who??'';
    speaker.hidden=!speaker.textContent;
    const image=showPortrait(page);
    box.dataset.cue=page[2]??'';
    box.toggleAttribute('data-phase-notice',tapToAdvance&&actor==='notification');
    renderDialogueText(line,page);
    copy.scrollTop=0;
    const reveal=()=>{
      if(entry!==current||index!==pageIndex)return;
      box.hidden=button.hidden=false;
      button.focus({preventScroll:true});
    };
    if(synchronize)image.then(reveal);
    else reveal();
  }
  function advance(){
    if(!entry||box.hidden)return;
    index++;
    if(index<entry.pages.length)render();
    else {hide();onFinish();}
  }
  button.onclick=advance;
  // Read a visible page at a time, even if the next portrait is not ready.
  if(tapToAdvance)box.onclick=event=>{
    if(!event.target.closest('button')&&copy.scrollHeight<=copy.clientHeight)advance();
  };
  function hide(){entry=undefined;box.hidden=button.hidden=true;}
  return {
    show(pages,names){entry={pages,names};index=0;preloadDialoguePortraits(pages);render();},
    hide,advance,
    scroll(direction){copy.scrollBy(0,direction==='up'?-42:42);},
    get active(){return !!entry;},
    get page(){return entry?.pages[index];},
    // A page can be selected but still hidden while its portrait decodes.
    get visibleCue(){return box.hidden?undefined:this.cue;},
    get cue(){return entry?.pages[index][2];},
  };
}
