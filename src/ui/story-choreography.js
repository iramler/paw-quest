const cutaways = {
  'deep-turn': 920,
  'deep-approach': 980,
  'shrine-look': 1150,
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
