import {renderDialogueText} from './dialogue.js';
import {createDialoguePortrait,preloadDialoguePortraits} from './dialogue-portrait.js';

export function createScriptedBattleDialogue(container,onFinish){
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
  const showPortrait=createDialoguePortrait(portrait);
  button.type='button';
  button.textContent='Continue';
  copy.append(speaker,line);
  box.append(portrait,copy,button);
  container.append(box);
  box.hidden=true;
  let entry, index=0;
  function render(){
    const page=entry.pages[index], actor=page[0];
    speaker.textContent=entry.names[actor]??actor??'';
    speaker.hidden=!speaker.textContent;
    showPortrait(page);
    box.dataset.cue=page[2]??'';
    renderDialogueText(line,page);
    copy.scrollTop=0;
    button.focus({preventScroll:true});
  }
  function advance(){
    if(!entry||box.hidden)return;
    index++;
    if(index<entry.pages.length)render();
    else {hide();onFinish();}
  }
  button.onclick=advance;
  function hide(){entry=undefined;box.hidden=true;}
  return {
    show(pages,names){entry={pages,names};index=0;box.hidden=false;render();preloadDialoguePortraits(pages);},
    hide,advance,
    scroll(direction){copy.scrollBy(0,direction==='up'?-42:42);},
    get active(){return !box.hidden;},
    get page(){return entry?.pages[index];},
    get cue(){return entry?.pages[index][2];},
  };
}
