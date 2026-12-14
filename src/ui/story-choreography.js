const cutaways = {
  'deep-turn': 920,
  'deep-approach': 980,
  'shrine-look': 1150,
  'gaunt-descent': 6200,
};
const beats = {
  'deep-close': 790,
  'hollow-rest': 1020,
  'hollow-rise': 840,
  'shrine-stop': 910,
  'shrine-retreat': 1220,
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
  if(lines[0][2]==='deep-turn'){
    const direction=Math.sign(halo.y-lyra.y);
    if(effect!=='deep-turn'||beat>.28)lyra.facing=toward(0,direction);
    halo.facing=toward(0,-direction);
    lyra.y+=direction*.34*progress('deep-approach');
    halo.y-=direction*.24*progress('deep-close');
    if(effect==='deep-approach'&&beat<1)lyra.walkElapsed=elapsed;
  }
  if(lines[0][2]==='shrine-stop'){
    halo.y-=.22*progress('shrine-stop');
    halo.x+=1.12*progress('shrine-retreat');
    halo.y+=.30*progress('shrine-retreat');
    halo.facing=seen('shrine-look')&&(effect!=='shrine-look'||beat>.36)?'left':seen('shrine-retreat')?'down':'up';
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

const chamber={
  perch:{x:17.35,y:2.66},
  shelter:{x:18.94,y:3.45},
  landing:{x:17.88,y:4.68},
};

export function stageChamberIntroduction(state,cast,effect,beat) {
  if(state.scriptedEvent?.id==='cave-confrontation')return true;
  if(state.dialogue?.lines[0][2]!=='gaunt-descent')return false;
  const t=effect==='gaunt-descent'?beat:1;
  const {perch,shelter,landing}=chamber;
  const lyra=cast.find(actor=>actor.id==='lyra'),halo=cast.find(actor=>actor.id==='halo');
  const haloAdvance=effect==='halo-approach'?between(beat,0,.8):
    Number(state.dialogue.lines.slice(0,state.dialogue.page).some(line=>line[2]==='halo-approach'));
  if(lyra)lyra.facing=t>.30&&t<.41?'left':'up';
  if(halo)Object.assign(halo,{x:17+.38*haloAdvance,y:6-.39*haloAdvance,
    facing:t>.27&&t<.38?'right':'up'});
  if(t>=.14)cast.push({id:'angel',...shelter,facing:'down',captive:true,lowHover:true,wince:effect==='captive-wibble'});
  if(t>=.40){
    const descent=between(t,.65,.90);
    cast.push({
      id:'gaunt',x:mix(perch.x,landing.x,descent),y:mix(perch.y,landing.y,descent),
      facing:'down',scale:mix(.81,1,descent),wingsOpen:t>=.54&&t<.93,
    });
  }
  return true;
}
