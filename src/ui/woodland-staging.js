import {fallenTreePushPlan} from '../data/woodland-phase1.js';
import {walkable} from '../engine/exploration.js';

const movement={
  'oak-look':{lyra:{facing:'up'}},
  'oak-rise':{halo:{x:'oakBough',y:'objectY',altitude:2.62,facing:'up',fly:true}},
  'oak-return':{halo:'formation',lyra:'formation'},
  'rock-tilt':{halo:{tilt:.20}},
  'rock-return':{halo:'formation'},
  'reflection-float':{halo:{dx:-1.15,dy:.05,altitude:.18,facing:'down',fly:true,reflection:true}},
  'reflection-approach':{lyra:{dx:-.16,facing:'left',reflection:true}},
  'reflection-tilt':{halo:{tilt:0,sway:.22}},
  'reflection-lean':{lyra:{dx:-.27,facing:'left',crouching:true}},
  'reflection-downstream':{halo:{facing:'down',tilt:0}},
  'reflection-droop':{halo:{altitude:.02}},
  'reflection-return':{halo:'formation',lyra:'formation'},
  'tree-cross':{halo:{x:'objectX',y:'farSide',altitude:.36,facing:'farSide',fly:true}},
  'tree-return':{halo:'formation'},
  'stone-inspect':{halo:{dx:'towardX',dy:'towardY',altitude:.25,facing:'object',fly:true}},
  'upgrade:spiritstone:dissolve':{halo:{x:'objectX',y:'objectY',altitude:.1,facing:'down',fly:true}},
};

const stepMs=480;
const cinematicTimes={
  'oak-rise':2700,'oak-return':2050,
  'tree-cross':3200,'tree-return':2450,'tree-slide':3400,
  'rock-climb':1600,'rock-return':850,'stone-hop':1450,
};
export const woodlandCinematicDuration=effect=>cinematicTimes[effect]??0;
export const woodlandSceneHold=(effect,reduced)=>reduced?0:woodlandCinematicDuration(effect)||(movement[effect]?stepMs:0);
const fraction=(value,start,end)=>Math.max(0,Math.min(1,(value-start)/(end-start)));
const ease=value=>value*value*(3-2*value);

export function fallenTreeSlide(elapsed,reduced) {
  return reduced?1:ease(fraction(elapsed,1250,2975));
}

function treeFlight(from,to,elapsed,cue,reduced) {
  if(reduced)return {...to,roll:0,moving:false,walkElapsed:null};
  const t=fraction(elapsed,0,cinematicTimes[cue]);
  const crossing=cue==='tree-cross';
  const travel=ease(fraction(t,crossing ? .23 : .17,crossing ? .84 : .79));
  const lift=2.46;
  const ascent=ease(fraction(t,.08,crossing ? .34 : .32));
  const settle=ease(fraction(t,crossing ? .69 : .63,.89));
  return {...to,
    x:lerp(from.x,to.x,travel)-(crossing?Math.sin(Math.PI*travel)*.8:0),
    y:lerp(from.y,to.y,travel),
    altitude:lerp(lerp(from.altitude??0,lift,ascent),to.altitude??0,settle),
    roll:crossing?Math.PI*2*ease(fraction(t,.45,.81)):0,
    moving:t<1,walkElapsed:t<1?elapsed:null,
  };
}
const lerp=(a,b,t)=>a+(b-a)*t;

function oakFlight(from,to,elapsed,cue,reduced){
  const duration=cinematicTimes[cue];
  const progress=reduced?1:ease(fraction(elapsed,250,duration-350));
  const arc=Math.sin(Math.PI*progress);
  const spin=cue==='oak-rise'?progress*Math.PI*2:progress*Math.PI;
  return {...to,x:lerp(from.x,to.x,progress)+.35*arc*Math.cos(spin),
    y:lerp(from.y,to.y,progress)+.20*arc*Math.sin(spin),
    altitude:lerp(from.altitude??0,to.altitude??0,progress)+arc*.26,
    moving:progress>0&&progress<1};
}

function pushTree(formation,scene,elapsed,reduced){
  const {brace,finish}=fallenTreePushPlan(scene,formation.y);
  const approach=reduced?1:ease(fraction(elapsed,300,1080));
  const push=fallenTreeSlide(elapsed,reduced);
  return {...formation,x:lerp(lerp(formation.x,brace.x,approach),finish.x,push),
    y:lerp(lerp(formation.y,brace.y,approach),finish.y,push),
    facing:approach<1?(formation.x<brace.x?'right':'left'):'left',
    crouching:!reduced&&elapsed>=1080&&elapsed<1250,
    walkElapsed:((approach>0&&approach<1)||(push>0&&push<1))?elapsed:null};
}

function positionOnPath(map,from,to){
  const distance=Math.hypot(to.x-from.x,to.y-from.y);
  const samples=Math.max(1,Math.ceil(distance*8));
  for(let i=1;i<=samples;i++){
    const x=Math.round(lerp(from.x,to.x,i/samples));
    const y=Math.round(lerp(from.y,to.y,i/samples));
    if(!walkable(map,x,y))return false;
  }
  return true;
}

function resolvePose(map,state,scene,actor,from,patch,formation) {
  if(patch==='formation')return {...formation,altitude:0,tilt:0,reflection:false};
  const deltaX=scene.x-state.x, deltaY=scene.y-state.y;
  const toward=Math.abs(deltaX)>Math.abs(deltaY)?deltaX<0?'left':'right':deltaY<0?'up':'down';
  const far=state.y<=scene.y?1:-1;
  const x=patch.x==='oakBough'?scene.x-.91:patch.x==='objectX'?scene.x:
    patch.dx!==undefined?state.x+(patch.dx==='towardX'?deltaX*.56:patch.dx):from.x;
  const y=patch.y==='objectY'?scene.y:patch.y==='farSide'?scene.y+far:
    patch.dy!==undefined?state.y+(patch.dy==='towardY'?deltaY*.56:patch.dy):from.y;
  const facing=patch.facing==='object'?toward:patch.facing==='farSide'?far>0?'down':'up':patch.facing??from.facing;
  const allowed=actor==='halo'&&patch.fly||positionOnPath(map,from,{x,y});
  return {...from,...patch,facing,x:allowed?x:from.x,y:allowed?y:from.y};
}

// Stage only presentation poses. The authoritative tile and follower history
// stay put during dialogue, including when a flight crosses a collision tile.
export function stageWoodlandDialogue(map,state,cast,elapsed,reduced) {
  const dialogue=state.dialogue;
  if(!dialogue?.woodlandScene)return;
  for(const [index,original] of cast.entries()){
    const actor=original.id;
    const position=actor==='lyra'?state:state.followers.find(follower=>follower.id===actor);
    if(!position)continue;
    const formation={...original,x:position.x,y:position.y,altitude:0,crouching:false};
    let from=formation,to=formation;
    for(let page=0;page<=dialogue.page;page++){
      from=to;
      const patch=movement[dialogue.lines[page][2]]?.[actor];
      if(patch)to=resolvePose(map,state,dialogue.woodlandScene,actor,from,patch,formation);
    }
    const cue=dialogue.lines[dialogue.page][2];
    const scene=dialogue.woodlandScene;
    if(cue==='stone-hop'){
      const t=reduced?1:fraction(elapsed,0,cinematicTimes[cue]);
      const delta=scene.targetX-state.x;
      const progress=actor==='lyra'?t:fraction(t,.14,1);
      const phase=(Math.abs(delta)*progress)%1;
      cast[index]={...formation,x:state.x+delta*progress,y:state.y,
        facing:delta>0?'right':'left',altitude:reduced?0:
          actor==='lyra'?.42*Math.sin(Math.PI*phase):.36*Math.sin(Math.PI*progress),
        moving:!reduced&&progress<1,walkElapsed:!reduced&&progress<1?elapsed:null};
      continue;
    }
    if(scene.id==='rock'&&actor==='lyra'){
      const lift=cue==='rock-climb'?(reduced?1:ease(fraction(elapsed,120,770))):
        cue==='rock-return'?(reduced?0:1-ease(fraction(elapsed,0,cinematicTimes[cue]))):
        dialogue.lines.slice(0,dialogue.page).some(line=>line[2]==='rock-return')?0:1;
      cast[index]={...formation,x:lerp(state.x,scene.x+.15,lift),y:lerp(state.y,scene.y+.10,lift),
        altitude:.65*lift,crouching:lift>0,facing:lift>.7?'down':formation.facing};
      continue;
    }
    if(actor==='lyra'&&cue==='tree-slide'){
      cast[index]=pushTree(formation,dialogue.woodlandScene,elapsed,reduced);
      continue;
    }
    if(actor==='halo'&&(cue==='oak-rise'||cue==='oak-return')){
      cast[index]=oakFlight(from,to,elapsed,cue,reduced);
      continue;
    }
    if(actor==='halo'&&(cue==='tree-cross'||cue==='tree-return')){
      cast[index]=treeFlight(from,to,elapsed,cue,reduced);
      continue;
    }
    const t=reduced?1:Math.min(1,Math.max(0,elapsed/stepMs));
    const progress=t*t*(3-2*t);
    const moving=t<1&&(from.x!==to.x||from.y!==to.y);
    const sway=movement[cue]?.[actor]?.sway??0;
    cast[index]={...to,x:lerp(from.x,to.x,progress),y:lerp(from.y,to.y,progress),
      altitude:lerp(from.altitude??0,to.altitude??0,progress),
      tilt:lerp(from.tilt??0,to.tilt??0,progress)+Math.sin(2*Math.PI*t)*sway,moving,
      walkElapsed:moving?elapsed:null};
  }
}
