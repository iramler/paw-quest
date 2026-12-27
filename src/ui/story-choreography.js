import {animations} from './battle-animation.js';
import {abilityAudio} from './battle-audio-cues.js';

const cutaways = {
  'deep-turn': 920,
  'deep-approach': 980,
  'shrine-look': 1150,
  'gaunt-descent': 6200,
  'rescue-approach': 3100,
  'angel-heal': animations.halo_heal.duration,
  'angel-recover': 1490,
  'rescue-regroup': 2150,
};
const beats = {
  'deep-close': 790,
  'angel-joins': 1120,
  'halo-celebrates': 980,
  'hollow-rest': 1020,
  'hollow-rise': 840,
  'gaunt-uneasy': 780,
  'gaunt-protect': 950,
  'wibble-circle': 2600,
  'shrine-stop': 910,
  'shrine-retreat': 1220,
  'cave-cry-listen': 880,
  'cave-cry-check': 980,
  'cave-cry-forward': 920,
};

export const storyCutawayDuration=cue=>cutaways[cue]??0;
export const storyBeatDuration=cue=>cutaways[cue]??beats[cue]??0;
const ease=t=>t*t*(3-2*t);
const between=(t,start,end)=>ease(Math.max(0,Math.min(1,(t-start)/(end-start))));
const mix=(a,b,t)=>a+(b-a)*t;
const toward=(dx,dy)=>Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up';

export function stageEarlierStory(state,cast,effect,beat,elapsed) {
  const {lines,page}=state.dialogue??{};
  const lyra=cast.find(actor=>actor.id==='lyra'),halo=cast.find(actor=>actor.id==='halo');
  if(!lines||!lyra||!halo)return;
  const seen=cue=>lines.slice(0,page+1).some(line=>line[2]===cue);
  const progress=cue=>effect===cue?ease(beat):Number(seen(cue));
  const angel=cast.find(actor=>actor.id==='angel');
  if(angel&&effect==='wibble-circle')stageWibbleCircle(halo,angel,beat);
  if(angel&&lines[0][2]==='gaunt-uneasy'){
    if(effect==='gaunt-uneasy'){
      angel.x+=.09*Math.sin(beat*6*Math.PI)*Math.sin(beat*Math.PI);
      angel.altitude=.13*Math.sin(beat*Math.PI);
    }
    if(seen('gaunt-protect')){
      const gaunt=cast.find(actor=>actor.id==='gaunt');
      const close=progress('gaunt-protect');
      const side=gaunt&&gaunt.x<angel.x?-1:1;
      halo.x=mix(halo.x,angel.x+.36*side,close);
      halo.y=mix(halo.y,angel.y-.32,close);
      halo.facing='up';
    }
  }
  if(lines[0][2]==='deep-turn'){
    const dx=halo.x-lyra.x,dy=halo.y-lyra.y;
    if(effect!=='deep-turn'||beat>.28)lyra.facing=toward(dx,dy);
    halo.facing=toward(-dx,-dy);
    const approach=.31*progress('deep-approach'),close=.18*progress('deep-close');
    lyra.x+=dx*approach;
    lyra.y+=dy*approach;
    halo.x-=dx*close;
    halo.y-=dy*close;
    if(effect==='deep-approach'&&beat<1)lyra.walkElapsed=elapsed;
  }
  if(lines[0][2]==='shrine-stop'){
    halo.y-=.22*progress('shrine-stop');
    halo.x-=.86*progress('shrine-retreat');
    halo.y+=.30*progress('shrine-retreat');
    halo.facing=effect==='shrine-retreat'||seen('shrine-look')&&(effect!=='shrine-look'||beat>.36)?
      'left':'up';
    lyra.facing=seen('shrine-look')&&(effect!=='shrine-look'||beat>.62)?'left':'right';
  }
  if(seen('hollow-rest')){
    const resting=progress('hollow-rest')-progress('hollow-rise');
    halo.x+=(lyra.x-halo.x)*.28*resting;
    halo.y+=(lyra.y-halo.y)*.28*resting;
    halo.facing=toward(lyra.x-halo.x,lyra.y-halo.y);
    lyra.crouching=resting>.62;
  }
}

export function stageWibbleCircle(halo,angel,beat){
  if(beat<=0||beat>=1)return;
  const x=(halo.x+angel.x)/2,y=(halo.y+angel.y)/2;
  const angle=Math.atan2(halo.y-angel.y,halo.x-angel.x);
  const spin=between(beat,.13,.84)*4*Math.PI;
  const blend=between(beat,0,.15)*(1-between(beat,.84,1));
  for(const [actor,offset] of [[halo,0],[angel,Math.PI]]){
    const phase=angle+offset+spin;
    actor.x=mix(actor.x,x+Math.cos(phase)*.72,blend);
    actor.y=mix(actor.y,y+Math.sin(phase)*.40,blend);
    actor.altitude=(.22+.11*Math.cos(phase*2))*blend;
    actor.facing=toward(-Math.sin(phase),Math.cos(phase));
    actor.moving=true;
  }
}

const chamber={
  perch:{x:17.35,y:2.66},
  shelter:{x:18.94,y:3.45},
  landing:{x:17.88,y:4.68},
};

export function stageChamberIntroduction(state,cast,effect,beat) {
  if(state.radiantUnlocked||state.dialogue?.next==='purification')return false;
  // The portrait camera can already see the chamber during the cry.
  // Keep the captive on the same mark through staging, retries and descent.
  const {perch,shelter,landing}=chamber;
  cast.push({id:'angel',...shelter,facing:'down',narrative:{key:'captive'},hoverDrop:1});
  if(state.startGaunt){
    cast.push({id:'gaunt',...landing,facing:'down'});
    return true;
  }
  if(state.dialogue?.lines[0][2]!=='gaunt-descent')return true;
  const t=effect==='gaunt-descent'?beat:1;
  const lyra=cast.find(actor=>actor.id==='lyra'),halo=cast.find(actor=>actor.id==='halo');
  const haloAdvance=effect==='halo-approach'?between(beat,0,.8):
    Number(state.dialogue.lines.slice(0,state.dialogue.page).some(line=>line[2]==='halo-approach'));
  if(lyra)lyra.facing=t>.30&&t<.41?'left':'up';
  if(halo)Object.assign(halo,{x:17+.38*haloAdvance,y:6-.39*haloAdvance,
    facing:t>.27&&t<.38?'right':'up'});
  if(t>=.40){
    const descent=between(t,.65,.90);
    cast.push({
      id:'gaunt',x:mix(perch.x,landing.x,descent),y:mix(perch.y,landing.y,descent),
      facing:'down',scale:mix(.81,1,descent),opacity:between(t,.40,.52),wingsOpen:t>=.54&&t<.93,
    });
  }
  return true;
}

const healSounds=abilityAudio(animations.halo_heal,true);

export function rescueHealAudio(previous,elapsed,reduced) {
  if(reduced)return previous===0?healSounds.slice(-1):[];
  return healSounds.filter(cue=>previous<cue.at&&elapsed>=cue.at);
}

export function stageChamberRescue(map,state,cast,effect,beat,elapsed) {
  const dialogue=state.dialogue;
  if(dialogue?.next!=='purification'||!dialogue.lines.some(line=>line[2]==='angel-heal'))return false;
  const seen=cue=>dialogue.lines.slice(0,dialogue.page+1).some(line=>line[2]===cue);
  const progress=(cue,start=0,end=1)=>effect===cue?between(beat,start,end):Number(seen(cue));
  const lyra=cast.find(actor=>actor.id==='lyra'),halo=cast.find(actor=>actor.id==='halo');
  const retreat=progress('rescue-regroup',.12,.89), joined=progress('angel-joins',.18,.81);
  const rose=progress('angel-recover',.18,.87);
  if(lyra){
    const approach=progress('rescue-approach',.23,.72);
    Object.assign(lyra,{x:mix(lyra.x,19.57,approach*(1-retreat)),y:mix(lyra.y,5.11,approach*(1-retreat)),
      facing:seen('rescue-regroup')?'down':effect==='rescue-approach'&&beat<.23?'right':'up'});
    if(effect==='rescue-approach'&&approach>0&&approach<1||effect==='rescue-regroup'&&retreat>0&&retreat<1)
      lyra.walkElapsed=elapsed;
  }
  if(halo){
    const approach=progress('rescue-approach',.40,.87);
    Object.assign(halo,{x:mix(halo.x,18.61,approach*(1-retreat)),y:mix(halo.y,4.68,approach*(1-retreat)),
      facing:seen('rescue-regroup')?'down':seen('rescue-approach')?'up':'right',
      casting:effect==='angel-heal'&&beat>.12&&beat<.56,
      castElapsed:Math.max(0,elapsed-animations.halo_heal.duration*.12),
      altitude:effect==='halo-celebrates'?.59*Math.sin(beat*Math.PI):0});
  }
  const x=mix(mix(chamber.shelter.x,19.02,joined),state.x,retreat);
  const y=mix(mix(chamber.shelter.y,4.50,joined),state.y,retreat);
  const narrative=effect==='angel-recover'?{key:'recovering',elapsed:beat*cutaways['angel-recover']}:
    seen('angel-recover')?{key:'restored'}:{key:'exhausted',elapsed:Infinity};
  if(!seen('rescue-regroup')){
    cast.push({id:'angel',x,y,facing:joined>.3?'left':'down',narrative,hoverDrop:1-rose});
  }else{
    // Use directional art when Angel flies back to the party.
    cast.push({id:'angel',x,y,facing:'down'});
  }
  const [gx,gy]=map.staging.cleansedGaunt;
  cast.push({id:'gaunt',x:gx,y:gy,facing:'down',cleared:true});
  return true;
}
