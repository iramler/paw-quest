import {stageChamberIntroduction,stageChamberRescue} from './story-choreography.js';
import {drawAnimationEffects} from './battle-animation-effects.js';
import {animations} from './battle-animation.js';

export function stageFinale(map,state,cast,effect,beat,elapsed=0) {
  if (!map.staging) return;
  if(map.caveLayout&&(stageChamberIntroduction(state,cast,effect,beat)||
    stageChamberRescue(map,state,cast,effect,beat,elapsed)))return;
  const {gaunt,angel,lyra,halo}=map.staging;
  const point=(id,[x,y],pose={})=>({id,x,y,facing:'down',...pose});
  const cues=state.dialogue?.lines.slice(0,state.dialogue.page+1).map(line=>line[2])??[];
  const seen=cue=>cues.includes(cue);
  const cleared=state.radiantUnlocked||seen('gaunt-cleansed');
  cast.push(point('gaunt',state.radiantUnlocked?map.staging.cleansedGaunt:gaunt,{cleared,wince:effect==='gaunt-stirs'||effect==='gaunt-fallen'}));
  if (!state.radiantUnlocked) {
    const joining=seen('angel-joins');
    const mix=effect==='angel-joins'?beat:1;
    cast.push(point('angel',joining?[angel[0]+(lyra[0]+1-angel[0])*mix,angel[1]]:angel,
      {narrative:joining?undefined:cleared?{key:'exhausted',elapsed:Infinity}:{key:'captive'},hoverDrop:joining?0:1}));
  }
  if(effect==='halo-celebrates'){
    const happy=cast.find(actor=>actor.id==='halo');
    if(happy)Object.assign(happy,{y:happy.y-Math.sin(beat*Math.PI)*.8,moving:true});
  }
  const staged=state.dialogue?.next==='gaunt-intro'||state.dialogue?.next==='purification';
  if (!staged) return;
  const hero=cast.find(a=>a.id==='lyra'), helper=cast.find(a=>a.id==='halo');
  if (hero) Object.assign(hero,point('lyra',lyra,{facing:'right'}));
  if (helper) Object.assign(helper,point('halo',seen('halo-approach')?[halo[0]+1.65*(effect==='halo-approach'?beat:1),halo[1]]:halo,{facing:'right'}));
}

export function paintPurification(ctx,cast,effect,beat,tile) {
  if (!['purify-charge','purify-strike'].includes(effect)) return;
  const gaunt=cast.find(a=>a.id==='gaunt'),lyra=cast.find(a=>a.id==='lyra'),halo=cast.find(a=>a.id==='halo');
  if (!gaunt||!lyra||!halo) return;
  const charge=effect==='purify-charge';
  const [from,to]=charge?[halo,lyra]:[lyra,gaunt];
  const at=actor=>[(actor.x+.5)*tile,(actor.y+.52)*tile];
  const [x,y]=at(from),[endX,endY]=at(to);
  ctx.save();
  ctx.strokeStyle=charge?'#fff0b4':'#ffe9a7';
  ctx.shadowColor='#fff1af';
  ctx.shadowBlur=8;
  ctx.lineWidth=charge?2:4;
  ctx.globalAlpha=charge?.8:Math.max(.25,1-beat*.65);
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.lineTo(x+(endX-x)*beat,y+(endY-y)*beat);
  ctx.stroke();
  if (!charge) for(let i=0;i<12;i++){
    const angle=i*Math.PI/6,radius=2+beat*(8+i%4*3);
    ctx.fillStyle='#ffe4a0';
    ctx.fillRect(endX+Math.cos(angle)*radius,endY+Math.sin(angle)*radius,2,2);
  }
  ctx.restore();
}

export function stageBedtime(state,cast,beat) {
  if(state.dialogue?.next!=='chapter-finish')return;
  const entering=state.dialogue.page===0;
  const progress=entering?beat:1;
  for(const [id,x,y] of [['lyra',1.65,2.53],['halo',2.27,2.64],['angel',2.88,2.60]]){
    const actor=cast.find(member=>member.id===id);
    if(!actor)continue;
    actor.x+=(x-actor.x)*progress;
    actor.y+=(y-actor.y)*progress;
    actor.facing='down';
    if(id==='lyra')actor.crouching=progress===1;
  }
}

export function paintStoryFade(canvas,effect,beat,brightEffects) {
  const alpha={
    'ending-fade':beat,'recovery-dark':.9*beat,'recovery-darkness':.9,
    'recovery-gold':.9,'recovery-fade':.9+.1*beat,'recovery-wake':1-beat,
  }[effect];
  if(!alpha)return;
  const ctx=canvas.getContext('2d'), {width,height}=canvas;
  ctx.save();
  ctx.resetTransform();
  ctx.fillStyle='rgba(0,0,0,'+alpha+')';
  ctx.fillRect(0,0,width,height);
  if(effect==='recovery-gold'&&brightEffects){
    const x=width*.5,y=height*.43;
    const light=ctx.createRadialGradient(x,y,0,x,y,height*.41);
    light.addColorStop(0,'rgba(240,199,106,'+(.52*beat)+')');
    light.addColorStop(1,'rgba(240,199,106,0)');
    ctx.fillStyle=light;
    ctx.fillRect(0,0,width,height);
  }
  ctx.restore();
}

export function stageCaveCry(state,cast,beat) {
  const {lines,page}=state.dialogue??{};
  if(lines?.[0][2]!=='cave-cry-listen')return;
  const halo=cast.find(actor=>actor.id==='halo');
  if(!halo)return;
  const shift=page===0?.65+.18*(1-beat):page===1?.65:page===2?.65-.5*beat:page<7?.15:page===7?.15*(1-beat):0;
  halo.y+=shift;
  halo.facing=page>=2&&page<7&&(page!==2||beat===1)?'down':'up';
  halo.moving=[2,7].includes(page)&&beat<1;
}

export function paintRescueHeal(ctx,cast,effect,elapsed,tile,reduced) {
  if(effect!=='angel-heal'||reduced)return;
  const spot=id=>{
    const pose=cast.find(actor=>actor.id===id);
    if(!pose)return;
    return {id,x:(pose.x+.5)*tile,y:(pose.y+.86)*tile,h:tile*.66,size:tile*1.14,offset:0};
  };
  const source=spot('halo'),target=spot('angel');
  if(!source||!target)return;
  const origin={x:source.x,y:source.y-source.h*.60};
  ctx.save();
  drawAnimationEffects(ctx,[source,target],{plan:animations.halo_heal,t:elapsed},
    {source,origin,targets:[target],aim:[],moves:new Map([[source.id,source]])},reduced);
  ctx.restore();
}
