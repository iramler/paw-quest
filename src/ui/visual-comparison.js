import {maps} from '../data/willowbrook.js';
import {newGame,interactVillage,dialogueChoices} from '../engine/willowbrook.js';
import {createPainter,spriteUrl} from './willowbrook-art.js';
import {canvasResolution,decodeImage,logicalWidth,logicalHeight} from './canvas-resolution.js';

const legacyAbsent=new Set(['bank-rocks','mirror','garden-flower','hedgehog','fox','badger','otter','raccoon','deer']);
const legacyUrl=name=>new URL('../../assets/willowbrook/'+name+'.webp',import.meta.url).href;
const storybookUrl=name=>new URL('../../assets/experimental/willowbrook-storybook/'+name+'.webp',import.meta.url).href;
const storybookAssets=new Set(['lyra-house','elder-house','rose-house','blue-house','oak','amber-tree','flowers',
  'fountain','grass','path','water','shrub','reeds','bank-rocks','sign','garden-flower']);
function illustratedAsset(name) {
  const baseline=spriteUrl(name);
  return legacyAbsent.has(name)||baseline.includes('/assets/trail/') ? baseline : legacyUrl(name);
}
function villageAsset(name) {
  return storybookAssets.has(name)?storybookUrl(name):illustratedAsset(name);
}

export function buildComparisonVisit(data) {
  let visit=newGame(data);
  const advance=()=>{
    while(visit.dialogue)visit=interactVillage(visit,data,maps,dialogueChoices(visit.dialogue)?1:undefined);
  };
  advance();
  visit={...visit,opening:{...visit.opening,titleSeen:true}};
  // Stage the same existing interactions at their map anchors for the short visit.
  for (const [mapId,x,y,facing] of [
    ['elder',6,3,'up'],['village',41,14,'up'],['village',44,14,'up'],['elder',6,3,'up'],
  ]) {
    visit=interactVillage({...visit,mapId,x,y,facing},data);
    advance();
  }
  return {...visit,mapId:'village',x:25,y:15,facing:'down',
    followers:visit.followers.map(follower=>({...follower,x:24,y:15}))};
}

export function setupComparison({canvas,baseline,audio,getSettings,changeSettings,onOpen}) {
  const ui=id=>document.getElementById(id);
  const toggle=ui('compare'), controls=ui('comparison-controls'), status=ui('comparison-status');
  const mute=ui('compare-mute'),volume=ui('compare-volume'),modes=[...controls.querySelectorAll('[data-mode]')];
  let viewportWidth=canvas.getBoundingClientRect().width;
  new ResizeObserver(([entry])=>{viewportWidth=entry.contentRect.width;}).observe(canvas);
  let selected='a', request=0, painter=baseline;
  const images=new Map(),painters=new Map([['a',Promise.resolve(baseline)]]);
  const load=url=>{
    if (!images.has(url)) images.set(url,decodeImage(url).catch(error=>{images.delete(url);throw error;}));
    return images.get(url);
  };
  function loadMode(mode) {
    if (!painters.has(mode)) {
      const storybook=mode==='c';
      const skin=createPainter(canvas,{asset:storybook?villageAsset:illustratedAsset,smooth:true,storybook,load});
      const ready=storybook ? Promise.all([skin,loadMode('b')]).then(([village,interior])=>
        (map,state,...args)=>(state.mapId==='village'?village:interior)(map,state,...args)) : skin;
      painters.set(mode,ready.catch(error=>{painters.delete(mode);throw error;}));
    }
    return painters.get(mode);
  }
  async function select(mode) {
    const token=++request;
    status.textContent='';
    if (mode===selected) return;
    status.textContent='Loading artwork…';
    try {
      const next=await loadMode(mode);
      if (token!==request) return;
      painter=next;
      selected=mode;
      canvas.dataset.mode=mode;
      canvas.dataset.smooth=String(mode!=='a');
      for (const option of modes) option.setAttribute('aria-pressed',String(option.dataset.mode===mode));
      status.textContent='';
    } catch {
      if (token===request) status.textContent='This artwork could not load. Try again.';
    }
  }
  for (const button of modes) button.onclick=()=>select(button.dataset.mode);
  function refreshAudio() {
    const settings=getSettings();
    volume.value=settings.musicVolume;
    ui('compare-percent').textContent=settings.musicVolume+'%';
    mute.textContent=settings.musicMuted?'Music off':'Music on';
    mute.setAttribute('aria-pressed',String(!settings.musicMuted));
  }
  function setOpen(open) {
    controls.hidden=!open;
    toggle.setAttribute('aria-expanded',String(open));
    if (open) {
      onOpen();
      refreshAudio();
      modes.find(button=>button.dataset.mode===selected).focus({preventScroll:true});
    } else {
      // Leaving the overlay returns keyboard arrows and gamepad input to the game.
      if (controls.contains(document.activeElement)) document.activeElement.blur();
    }
  }
  toggle.onclick=()=>setOpen(controls.hidden);
  ui('compare-hide').onclick=()=>setOpen(false);
  mute.onclick=()=>{changeSettings({musicMuted:!getSettings().musicMuted});refreshAudio();};
  volume.oninput=()=>{changeSettings({musicVolume:volume.valueAsNumber});refreshAudio();};
  ui('compare-restart').onclick=()=>audio.restartMusic();
  ui('compare-fullscreen').onclick=()=>ui('fullscreen').click();

  return {
    get open(){return !controls.hidden;},
    setOpen,
    resize() {
      const size=selected==='a'?{width:logicalWidth,height:logicalHeight}
        : canvasResolution(viewportWidth,globalThis.devicePixelRatio);
      if (canvas.width!==size.width||canvas.height!==size.height) {
        canvas.width=size.width;canvas.height=size.height;
      }
    },
    draw(...args){painter(...args);},
    contains(target){return controls.contains(target);},
    input(direction) {
      const options=[...controls.querySelectorAll('button,input')];
      const focus=document.activeElement;
      if (direction==='confirm') {
        if (options.includes(focus)&&focus!==volume) focus.click();
      } else if (focus===volume&&['left','right'].includes(direction)) {
        if (direction==='left') volume.stepDown();else volume.stepUp();
        volume.dispatchEvent(new Event('input',{bubbles:true}));
      } else {
        const index=options.indexOf(focus);
        const step=['up','left'].includes(direction)?-1:1;
        options[index<0?0:(index+step+options.length)%options.length].focus({preventScroll:true});
      }
    },
  };
}
