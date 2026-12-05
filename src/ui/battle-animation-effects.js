const tau=Math.PI*2;
const gold='255,224,143', mint='137,255,175', steel='246,239,217';
const clamp=x=>Math.max(0,Math.min(1,x));
const portion=(t,start,end)=>clamp((t-start)/(end-start));
const avg=points=>points.reduce((p,o)=>({x:p.x+o.x/points.length,y:p.y+o.y/points.length}),{x:0,y:0});
const color=(rgb,a)=>'rgba('+rgb+','+clamp(a)+')';

function oval(ctx,x,y,rx,ry,rgb,alpha) {
  ctx.fillStyle=color(rgb,alpha);
  ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,tau);ctx.fill();
}
function glow(ctx,p,r,rgb,alpha) {
  const grad=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
  grad.addColorStop(0,color(rgb,alpha));grad.addColorStop(1,color(rgb,0));
  ctx.fillStyle=grad;ctx.fillRect(p.x-r,p.y-r,r*2,r*2);
}
function ring(ctx,p,rx,ry,rgb,alpha,width,start=0,end=tau,tilt=0) {
  ctx.strokeStyle=color(rgb,alpha);ctx.lineWidth=width;
  ctx.beginPath();ctx.ellipse(p.x,p.y,rx,ry,tilt,start,end);ctx.stroke();
}
function rising(ctx,p,r,t,alpha,rgb,count) {
  for(let i=0;i<count;i++){
    const cycle=(t*.0008+i*.137)%1;
    const size=1.1+(i%3)*.55;
    oval(ctx,p.x+Math.sin(i*7+t*.002)*r*.47,p.y+r*.44-cycle*r*1.36,
      size,size,rgb,Math.sin(cycle*Math.PI)*alpha);
  }
}
function burst(ctx,point,r,t,rgb,strength) {
  const u=clamp(t/640);
  glow(ctx,point,r*(.52+u)*strength,rgb,.84*(1-u));
  ring(ctx,point,(.25+u)*r*strength,(.2+u*.69)*r*strength,rgb,1-u,2.5);
  for(let i=0;i<13;i++){
    const a=i*2.399, d=r*u*(1+i%3*.23);
    oval(ctx,point.x+Math.cos(a)*d,point.y+Math.sin(a)*d*.78,2,2,rgb,1-u);
  }
}
function projectile(ctx,from,to,p,size,arc) {
  for(let i=6;i>=0;i--){
    const u=clamp(p-i*.045);
    const position={x:from.x+(to.x-from.x)*u,y:from.y+(to.y-from.y)*u-arc*Math.sin(Math.PI*u)};
    glow(ctx,position,size*(1-i*.075),gold,.8-i*.09);
    if(i===0)oval(ctx,position.x,position.y,size*.20,size*.20,'255,251,218',.98);
  }
}
function restoration(ctx,spots,frame,scene,size,reduced) {
  const {plan,t,action,revived}=frame;
  const combo=plan.kind==='radiant';
  const start=combo?2700:980, hit=plan.restore??plan.impact;
  if(t<start||t>hit+1100)return;
  const affected=combo?spots.filter(s=>frame.healTargets.includes(s.id)):scene.targets;
  if(!affected.length)return;
  const pulse=portion(t,start,hit), fade=1-portion(t,hit,hit+1100);
  if(['wave','miracle','radiant'].includes(plan.kind)){
    const from=combo?avg(affected):scene.origin;
    const radius=Math.max(size,...affected.map(s=>Math.hypot(s.x-from.x,(s.y-from.y)*1.5)));
    if(pulse<1)ring(ctx,from,10+radius*pulse*1.15,8+radius*pulse*.47,mint,.9*fade,3.4);
  }
  for(const s of affected){
    const goldLight=plan.kind==='revive'||plan.kind==='miracle'&&revived.includes(s.id);
    const rgb=goldLight?gold:mint, strong=(plan.strength??1)>1;
    const center={x:s.x,y:s.y-s.offset*(goldLight&&!frame.restored?0:1)-s.h*.43};
    const radius=Math.max(24,s.size*(strong?.7:.52));
    const a=fade*Math.min(1,pulse*2.1);
    glow(ctx,center,radius,rgb,a*(strong?.64:.45));
    if(goldLight){
      const beam=ctx.createLinearGradient(center.x-radius*.42,0,center.x+radius*.42,0);
      beam.addColorStop(0,color(rgb,0));beam.addColorStop(.5,color(rgb,a*(strong?.54:.36)));beam.addColorStop(1,color(rgb,0));
      ctx.fillStyle=beam;
      ctx.fillRect(center.x-radius*.42,s.y-radius*(strong?2:1.58),radius*.84,radius*(strong?2:1.58));
    }
    for(let i=0;i<(strong?3:1);i++){
      const u=(pulse+i*.25)%1;
      ring(ctx,{x:s.x,y:s.y-s.offset*(goldLight&&!frame.restored?0:1)-s.h*(.04+i*.13)},
        radius*(.38+u*.57),radius*(.14+u*.21),rgb,a*(1-u*.68),strong?2.5:1.8);
    }
    rising(ctx,center,radius,reduced?500:t,a,rgb,strong?26:13);
  }
}

export function drawAnimationEffects(ctx,spots,frame,scene,reduced) {
  if(!scene.source)return;
  const {plan,t}=frame, {kind,impact}=plan;
  const source=scene.source, current=scene.moves.get(source.id);
  const size=Math.max(23,source.size*.68);
  if(['restore','wave','revive','miracle','radiant'].includes(kind))restoration(ctx,spots,frame,scene,size,reduced);
  if(['restore','wave','revive','miracle'].includes(kind)&&t>=230&&t<1470){
    glow(ctx,scene.origin,size*.6,mint,Math.sin(portion(t,230,1470)*Math.PI)*.47);
  }
  if(kind==='radiant'&&t<1000&&scene.transfer){
    const {from,to}=scene.transfer;
    for(let i=0;i<3;i++)projectile(ctx,from,to,portion(t,i*170,500+i*195),size*.18,size*.52);
    glow(ctx,to,size*.48,gold,portion(t,120,900)*.78);
  }
  if(kind==='radiant'&&t>=1000&&t<impact)glow(ctx,scene.blade,size*.61,gold,.77);
  if(['projectile','burst'].includes(kind)&&scene.aim.length){
    const {release}=plan, target=avg(scene.aim);
    if(t<release){
      const charge=portion(t,130,release);
      glow(ctx,scene.origin,size*(kind==='burst'?.94:.71)*(.6+charge*.55),gold,charge*.78);
      ring(ctx,scene.origin,size*.74,size*.35,gold,charge*.76,2);
      rising(ctx,scene.origin,size,t,charge,gold,kind==='burst'?20:11);
    } else if(t<impact){
      const u=portion(t,release,impact);
      if(kind==='projectile')projectile(ctx,scene.origin,target,u,size*.44,size*.32);
      else {
        const edge=scene.aim.reduce((d,p)=>Math.max(d,Math.hypot(p.x-scene.origin.x,p.y-scene.origin.y)),size);
        ring(ctx,scene.origin,8+edge*u,6+edge*u*.65,gold,.86,4);
        ring(ctx,scene.origin,6+edge*u*.9,4+edge*u*.56,gold,.54,2);
      }
    }
  }
  if(scene.angle!==null){
    ring(ctx,{x:current.x,y:current.y-size*.65},size*1.22,size*.29,steel,.86,4,scene.angle-1.7,scene.angle+.32);
  }
  for(const hit of plan.strikes??[]){
    const u=(t-hit+125)/380;
    if(u<0||u>=1)continue;
    const p=scene.position(hit);
    const sweep=kind==='sweep'||kind==='storm', finish=kind==='storm'&&hit===impact;
    const direction=scene.position(hit+26).x>p.x?1:-1;
    const end=finish?avg(scene.aim):{x:p.x+direction*size*.32,y:p.y-size*.61};
    ring(ctx,end,size*(finish?2.35:sweep?1.25:.66)*(1+u*.38),size*(finish?.61:sweep?.36:.71),
      steel,.94*(1-u),finish?6:4,sweep?.10:1.35,sweep?6.1:4.9,sweep?0:direction*.3);
  }
  if(kind==='enemy-whip'&&t>=205&&t<impact+290){
    const reach=portion(t,205,impact);
    for(const point of scene.aim){
      const end={x:scene.origin.x+(point.x-scene.origin.x)*reach,y:scene.origin.y+(point.y-scene.origin.y)*reach};
      ctx.beginPath();ctx.moveTo(scene.origin.x,scene.origin.y);
      ctx.bezierCurveTo(scene.origin.x+size*.9,scene.origin.y-size*1.2,end.x-size*.35,end.y+size*.45,end.x,end.y);
      ctx.strokeStyle=color('183,223,120',1-portion(t,impact,impact+290));ctx.lineWidth=3;ctx.stroke();
    }
  }
  if(kind==='enemy-charge'&&t>=220&&t<impact){
    const p=scene.position(t);
    for(let i=1;i<=4;i++)oval(ctx,p.x-i*size*.17,p.y+2,size*.09,size*.03,'230,190,131',.64-i*.10);
  }
  if(kind==='enemy-vines'&&t<impact&&scene.aim.length) {
    const progress=portion(t,155,impact);
    for(const target of scene.aim){
      const front={x:scene.origin.x+(target.x-scene.origin.x)*progress,
        y:scene.origin.y+(target.y-scene.origin.y)*progress};
      ring(ctx,front,size*.38,size*.14,'166,215,113',.88,2,0,Math.PI,-.23);
    }
  }
  if(kind==='enemy-buffet'&&t>=230&&t<impact+325&&scene.aim.length) {
    const progress=portion(t,230,impact+325);
    for(const target of scene.aim){
      const front={x:scene.origin.x+(target.x-scene.origin.x)*progress,
        y:scene.origin.y+(target.y-scene.origin.y)*progress};
      ring(ctx,front,size*.41,size*(.32+progress*.3),steel,.85*(1-progress*.68),3,-.9,1.1,.25);
    }
  }
  if(!frame.contact||t-impact>=670)return;
  for(const point of scene.aim){
    if(kind.startsWith('enemy-')) {
      const u=portion(t,impact,impact+430);
      ring(ctx,point,size*(.22+u*.6),size*(.15+u*.32),kind==='enemy-vines'?mint:steel,.85*(1-u),2.5);
    }
    if(['radiant','projectile','burst'].includes(kind))burst(ctx,point,size,t-impact,gold,kind==='radiant'?1.43:kind==='burst'?1.25:1);
    if(['power','sweep','spin','storm','sword','lunge'].includes(kind)){
      const u=portion(t,impact,impact+390);
      for(let i=0;i<(kind==='storm'?12:8);i++){
        const angle=i*2.399;
        const r=size*(kind==='storm'?.96:.58)*u;
        oval(ctx,point.x+Math.cos(angle)*r,point.y-Math.abs(Math.sin(angle))*r*.76,2,2,'218,198,151',.9*(1-u));
      }
    }
  }
}

// The same effects follow the displayed actor snapshot through every phase,
// including menus and held frames. The UI also supplies text and status icons.
export function drawPersistentEffects(ctx,actor,spot,view,now,reduced) {
  if(!actor.hp)return;
  const x=view.x,y=view.y-spot.offset,scale=spot.w;
  if(actor.entangled){
    ctx.lineCap='round';
    for(const [height,tilt] of [[.10,-.15],[.20,.12]]){
      const point={x,y:y-spot.h*height};
      ring(ctx,point,scale*.35,scale*.075,'35,72,35',.88,4,0,Math.PI,tilt);
      ring(ctx,point,scale*.35,scale*.075,'151,200,88',.94,2,0,Math.PI,tilt);
    }
  }
  if(actor.defendMultiplier){
    const point={x,y:y-spot.h*.36};
    ring(ctx,point,scale*.42,scale*.37,'250,215,140',.60,2,.20,Math.PI-.20);
  }
  if(Object.keys(actor.modifiers??{}).length){
    const up=Object.values(actor.modifiers).some(modifier=>modifier.fraction>0);
    const down=Object.values(actor.modifiers).some(modifier=>modifier.fraction<0);
    const point={x,y:y-spot.h*.38};
    const t=reduced?380:now;
    if(up)rising(ctx,point,scale*.44,t,.55,'119,206,245',4);
    if(down)rising(ctx,{x:x+scale*.18,y:point.y},scale*.35,t+250,.58,'218,156,240',4);
  }
}
