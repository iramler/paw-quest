export const finaleSpriteUrl=id=>new URL('../../assets/experimental/battle-visual/'+id+'.webp',import.meta.url).href;
export const finaleActors=['gaunt','angel'];

export function stageFinale(map,state,cast,effect,beat) {
  if (!map.staging) return;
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
      {captive:!joining,wince:effect==='captive-wibble'}));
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
