import {enhancementCue} from '../data/stat-enhancements.js';

const dissolveMs=1350;
export function enhancementDuration(phase,reducedMotion) {
  if (phase==='dissolve') return reducedMotion?400:dissolveMs;
  if (phase==='celebrate') return 620;
  return 0;
}

export function enhancementFrame(dialogue,elapsed,reducedMotion) {
  if (!dialogue) return null;
  for (let i=dialogue.page;i>=0;i--) {
    const cue=enhancementCue(dialogue.lines[i][2]);
    if (!cue) continue;
    if (cue.phase==='dissolve' && i===dialogue.page) return {...cue,reducedMotion,
      progress:Math.max(0,Math.min(1,elapsed/enhancementDuration(cue.phase,reducedMotion)))};
    if (['retrieve','present','receive'].includes(cue.phase)) return {...cue,progress:0};
    return null;
  }
  return null;
}

export function drawEnhancement(ctx,frame,cast,tile) {
  if (!frame) return;
  const active=cast.find(actor=>actor.id===(
    frame.phase==='receive'||frame.phase==='dissolve'?frame.recipient:frame.giver));
  if (!active) return;
  const recipient=cast.find(actor=>actor.id===frame.recipient);
  const hand=frame.phase==='present'&&recipient?Math.sign(recipient.x-active.x)*.24:0;
  const x=(active.x+.5+hand)*tile,y=(active.y+.24-(active.altitude??0)-(active.lift??0))*tile;
  const p=frame.progress;
  ctx.save();
  if (p<.3) {
    const glow=p/.3;
    ctx.globalAlpha=.28+glow*.55;
    ctx.fillStyle=frame.color;
    ctx.beginPath();
    ctx.arc(x,y,5+glow*11,0,Math.PI*2);
    ctx.fill();
    ctx.globalAlpha=1;
    if(frame.shape==='diamond'){
      ctx.beginPath();ctx.moveTo(x,y-5);ctx.lineTo(x+4,y);ctx.lineTo(x,y+5);ctx.lineTo(x-4,y);
      ctx.closePath();ctx.fill();
    }else ctx.fillRect(x-2,y-3,4,6);
    ctx.fillStyle='#fff4ca';
    ctx.fillRect(x-1,y-2,2,2);
  } else if (p<1) {
    const spread=(p-.3)/.7;
    ctx.globalAlpha=Math.min(1,(1-spread)*2.8);
    for (let i=0;i<18;i++) {
      const angle=i*2.399+(frame.reducedMotion?0:spread*1.45);
      const radius=frame.reducedMotion?15:4+Math.sin(spread*Math.PI*.8)*(12+i%4*3);
      const px=x+Math.cos(angle)*radius, py=y+Math.sin(angle)*radius*.8;
      ctx.fillStyle=i%3===0?'#fff4ca':frame.color;
      ctx.fillRect(Math.round(px),Math.round(py),i%3===0?2:1,i%3===0?2:1);
    }
  }
  ctx.restore();
}
