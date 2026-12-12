import {encounterIntros} from '../data/encounter-intros.js';
import {sameElevation} from '../engine/elevation.js';
import {directions,walkable} from '../engine/exploration.js';

const cover=new Set(['oak','amber-tree','shrub','crag','fallen-log','cave-mouth','spring','chest','crystals']);
const mix=(a,b,t)=>a+(b-a)*t;
const clamp=t=>Math.max(0,Math.min(1,t));

export function planEncounterIntro(encounter,map,party,view,available) {
  if(encounter.scripted)return null;
  const enemy=encounter.enemies.find(id=>Object.hasOwn(encounterIntros,id)&&available(id));
  if(!enemy)return null;

  const profile=encounterIntros[enemy];
  const solids=map.art.filter(prop=>cover.has(prop.art));
  const friends=(party.followers??[]).filter(f=>f.x!==party.x||f.y!==party.y);
  const [fx,fy]=directions[party.facing]??directions.down;
  let best=null;
  const clear=(x,y)=>{
    const tx=Math.round(x), ty=Math.round(y);
    return sameElevation(map,tx,ty,party.x,party.y)&&walkable(map,tx,ty)&&!map.safe?.(tx,ty)&&map.tiles[ty][tx]!=='d'&&
      !friends.some(f=>Math.hypot(f.x-x,f.y-y)<.73)&&
      !solids.some(p=>x+.5>p.x+.15*p.w&&x+.5<p.x+.85*p.w&&
        y+.8>p.y+p.h*.63&&y+.8<p.y+p.h+.06);
  };

  // Search only this small area. Ranking is deterministic and never rolls RNG.
  for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
    const distance=Math.hypot(dx,dy);
    if(distance<1.9||distance>4.1)continue;
    const x=party.x+dx,y=party.y+dy;
    if(x<view.x+.25||x+1.15>view.x+view.width||y<view.y+1.25||y+1.1>view.y+view.height)continue;
    const steps=Math.ceil(distance*5);
    const approach=Array.from({length:steps},(_,i)=>i/steps);
    if(!approach.every(t=>clear(mix(x,party.x,t),mix(y,party.y,t))))continue;
    const edge=Object.values(directions).some(([nx,ny])=>!walkable(map,x+nx,y+ny));
    const score=(edge?1.65:0)+(dx*fx+dy*fy)/distance-Math.abs(distance-3.45)*.55;
    if(!best||score>best.score)best={x,y,score};
  }
  return best&&{enemy,...profile,from:{x:best.x,y:best.y},to:{x:party.x,y:party.y}};
}

export function encounterPose(plan,elapsed) {
  const t=clamp(elapsed/plan.duration);
  let travel=t, lift=0, stretch=1, pitch=0, dust=0;
  if(plan.motion==='hop'){
    const hop=(t*3)%1;
    travel=(Math.floor(t*3)+1-(1-hop)**2)/3;
    lift=Math.sin(hop*Math.PI)*.49;
    stretch=.92+Math.sin(hop*Math.PI)*.22;
  } else if(plan.motion==='swoop'){
    travel=1-(1-t)**1.35;
    lift=(1-t)*.86+Math.sin(t*Math.PI)*.45;
    stretch=1+Math.sin(t*9*Math.PI)*.075;
    pitch=Math.sin(t*Math.PI)*.22;
  } else if(plan.motion==='creep'){
    travel=t*t*(3-2*t);
    stretch=.96+Math.sin(t*5*Math.PI)*.12;
    pitch=Math.sin(t*5*Math.PI)*.07;
    dust=Math.sin(t*Math.PI)*.42;
  } else if(plan.motion==='dart'){
    travel=1-(1-t)**1.5;
    lift=Math.abs(Math.sin(t*3*Math.PI))*.24;
    stretch=1-Math.sin(t*6*Math.PI)*.095;
  } else if(plan.motion==='scuttle'){
    travel=t;
    lift=Math.abs(Math.sin(t*9*Math.PI))*.065;
    stretch=1+Math.sin(t*12*Math.PI)*.075;
    pitch=Math.sin(t*9*Math.PI)*.065;
  } else {
    const rush=clamp((t-.24)/.76);
    travel=rush**1.34;
    lift=Math.abs(Math.sin(rush*7*Math.PI))*.094;
    stretch=t<.24?1-Math.sin(t/.24*Math.PI)*.22:1+Math.sin(rush*7*Math.PI)*.06;
    dust=Math.sin(rush*Math.PI);
    pitch=t<.24?-Math.sin(t/.24*Math.PI)*.13:.085*(1-rush);
  }
  const dx=plan.to.x-plan.from.x,dy=plan.to.y-plan.from.y,length=Math.hypot(dx,dy);
  const contact=travel*(1-.26/length);
  return {x:plan.from.x+dx*contact,y:plan.from.y+dy*contact,height:plan.height,
    dx:dx/length,dy:dy/length,lift,stretch,pitch,dust,alpha:clamp(t*13)};
}

export function paintEncounterApproach(ctx,pose,image,tile,facesLeft=false) {
  const {x,y,dx,dy,height,alpha,lift,stretch,pitch,dust}=pose;
  const cx=(x+.5)*tile, ground=(y+.84)*tile;
  const width=height*tile*image.width/image.height;
  ctx.save();
  ctx.globalAlpha=alpha;
  ctx.fillStyle='rgba(26,23,23,.27)';
  ctx.beginPath();
  ctx.ellipse(cx,ground,width*(.37-lift*.13),tile*.10,0,0,2*Math.PI);
  ctx.fill();
  if(dust>0){
    ctx.fillStyle='rgba(227,208,161,.55)';
    for(let i=1;i<=3;i++){
      ctx.beginPath();
      ctx.ellipse(cx-dx*tile*i*.28,ground-dy*tile*i*.28,tile*.09*i*dust,tile*.07*i*dust,0,0,2*Math.PI);
      ctx.fill();
    }
  }
  ctx.translate(cx,ground-lift*tile);
  ctx.scale((dx<0)!==facesLeft?-1:1,1);
  ctx.rotate(pitch);
  ctx.scale(1/Math.sqrt(stretch),stretch);
  ctx.drawImage(image,-width/2,-height*tile,width,height*tile);
  ctx.restore();
}
