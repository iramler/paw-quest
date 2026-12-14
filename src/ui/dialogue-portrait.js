import {resolveDialoguePortrait} from '../data/dialogue-portraits.js';

const decoded=new Map();

function prepare(url) {
  if(!decoded.has(url)){
    const image=new Image();
    image.src=url;
    decoded.set(url,image.decode().then(()=>image,()=>undefined));
  }
  return decoded.get(url);
}

export function preloadDialoguePortraits(pages,context) {
  for(const page of pages){
    const portrait=resolveDialoguePortrait(page,context);
    if(portrait){
      prepare(portrait.url);
      prepare(portrait.fallbackURL);
    }
  }
}

async function decodePortrait(portrait,budget){
  const artwork=async()=>await prepare(portrait.url)??await prepare(portrait.fallbackURL);
  if(!budget)return artwork();
  let timer;
  const deadline=new Promise(resolve=>{timer=setTimeout(()=>resolve(undefined),budget);});
  try {return await Promise.race([artwork(),deadline]);}
  finally {clearTimeout(timer);}
}

export function createDialoguePortrait(slot,{decodeBudget=0}={}) {
  let request=0;
  let displayed;
  return async function showPortrait(page,context) {
    const current=++request;
    const portrait=resolveDialoguePortrait(page,context);
    slot.hidden=!portrait;
    if(!portrait){
      displayed=undefined;
      slot.replaceChildren();
      delete slot.dataset.character;
      delete slot.dataset.expression;
      return;
    }

    if(portrait.character!==slot.dataset.character){
      displayed=undefined;
      slot.replaceChildren();
    }
    slot.dataset.character=portrait.character;
    slot.dataset.expression=portrait.expression;
    if(portrait.url===displayed)return;

    const image=await decodePortrait(portrait,decodeBudget);
    if(current!==request)return;
    if(!image){
      displayed=undefined;
      slot.hidden=true;
      slot.replaceChildren();
      return;
    }

    // Keep the decoded original detached so the battle and field boxes can share the cache.
    const artwork=image.cloneNode();
    artwork.alt='';
    artwork.draggable=false;
    slot.replaceChildren(artwork);
    displayed=image.src;
  };
}
