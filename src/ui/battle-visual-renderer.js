import {loadCharacterSheet} from './sprite-sheet.js';
import {lyraBattlePoses} from './lyra-art.js';
import {drawHealing} from './healing-art.js';

const provisional = id => '../../assets/experimental/battle-visual/'+id+'.webp';
const sprites = {
  green_slime:['../../assets/trail/green_slime.webp',.70],
  amber_slime:['../../assets/trail/amber_slime.webp',.82],
  green_bramble:['../../assets/trail/green_bramble.webp',.95],
  autumn_bramble:['../../assets/trail/autumn_bramble.webp',.95],
  shadow_touched_squirrel:['../../assets/trail/shadow_touched_squirrel.webp',.90],
  shadow_touched_songbird:['../../assets/trail/shadow_touched_songbird.webp',.84],
  shadow_touched_boar:['../../assets/trail/shadow_touched_boar.webp',1.15],
  cave_beetle:[provisional('beetle'),.96],
  iron_beetle:[provisional('beetle'),1.12],
  gaunt:[provisional('gaunt'),1.85],
  angel:[provisional('angel'),.58],
  tibbons:['../../assets/willowbrook-pixel/raccoon.webp',.78,true],
  silkena:[provisional('silkena'),1],
  spruce:[provisional('spruce'),1.22],
};

const loadImage = async path => {
  const image = new Image();
  image.src=new URL(path,import.meta.url);
  await image.decode();
  return image;
};

export async function createBattleRenderer(canvas) {
  const [lyra,halo,...images]=await Promise.all([
    loadCharacterSheet('lyra','battle','battle.png'),loadCharacterSheet('halo','battle','battle.png'),
    ...Object.values(sprites).map(([path])=>loadImage(path)),
  ]);
  const art=Object.fromEntries(Object.keys(sprites).map((id,index)=>[id,images[index]]));
  const ctx=canvas.getContext('2d');
  let width=0,height=0,dpr=1;
  new ResizeObserver(([entry])=>{
    ({width,height}=entry.contentRect);
    dpr=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
  }).observe(canvas);
  function drawHero(actor,x,y,size,event,phase,now,victory) {
    if (actor.id==='lyra') {
      const {manifest,image}=lyra;
      const poses=event?lyraBattlePoses([event]):[];
      const resting=actor.defendMultiplier?'defend':victory?'raise':'idle';
      const pose=!actor.hp?'defeated':poses[Math.min(poses.length-1,Math.floor(phase*poses.length))]??resting;
      const [col,row]=manifest.poses[pose];
      ctx.drawImage(image,col*128,row*128,128,128,x-size*.5,y-size*116/128,size,size);
    } else {
      const {manifest,image}=halo;
      const pose=!actor.hp?'defeated':event?.type==='damage'?'hurt':event?.skill==='attack'?'attack':
        event?.skill==='defend'||actor.defendMultiplier?'guard':event?'cast':victory?'victory':'idle';
      const col=!actor.hp?3:event?Math.min(3,Math.floor(phase*4)):[0,1,2,1][Math.floor(now/manifest.frameMs)%4];
      const offset=actor.hp?size*.38:size*.04;
      ctx.drawImage(image,col*128,manifest.rows.indexOf(pose)*128,128,128,x-size*.5,y-size*100/128-offset,size,size);
    }
  }
  return function draw(state,spots,frame,feedback,now,reduced) {
    if(!width||!height)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    const actors=new Map([...state.foes,...state.party].map(actor=>[actor.id,actor]));
    const anchors={};
    const action=frame?.action;
    const phase=frame?.progress??0;
    const victory=state.outcome==='victory';
    for(const spot of spots) {
      const a=actors.get(spot.id), hero=spot.side==='party';
      const cellHeight=height/spot.rows;
      const x=width*spot.x/100, center=height*spot.y/100;
      const base=center+cellHeight*(hero ? (spot.rows===1?.18:.28) : .13);
      const size=Math.min(cellHeight*(hero?1.08:.93),width*(hero?.21:.19),hero?192:155);
      anchors[a.id]={x,y:base-size*(a.id==='halo'?.64:.40)};
      if(!a.hp&&!hero)continue;
      let event=feedback.find(hit=>hit.actor===a.id&&hit.type==='damage')??(action?.actor===a.id?action:null);
      if(a.id==='halo'&&action?.skill==='radiant_blade')event=action;
      const eventPhase=event?.type==='damage'?phase:frame?.actionProgress??0;
      const hop=!reduced&&event?.type==='action'&&event.skill==='attack'
        ? Math.sin(eventPhase*Math.PI)*Math.min(12,size*.13)*(hero?-1:1):0;
      ctx.fillStyle='#161c2477';
      ctx.beginPath();
      ctx.ellipse(x,base+1,Math.max(8,size*(spot.boss?.34:.28)),Math.max(2,size*.055),0,0,2*Math.PI);
      ctx.fill();
      if(a.id==='lyra'||a.id==='halo') {
        drawHero(a,x+hop,base,size,event,eventPhase,reduced?0:now,victory&&!frame);
      } else {
        const image=art[a.definition];
        const [,factor,flip]=sprites[a.definition];
        const w=Math.min(size*.80*factor,width*(spot.boss?.235:.132));
        const h=w*image.height/image.width;
        const y=base-(spot.boss?h*.13:a.definition==='angel'?size*.21:0);
        ctx.save();
        ctx.globalAlpha=a.hp?1:.48;
        ctx.translate(x+hop,y);
        if(flip)ctx.scale(-1,1);
        if(!a.hp)ctx.rotate(-.30);
        ctx.drawImage(image,-w/2,-h,w,h);
        ctx.restore();
      }
    }
    if(frame?.healing) drawHealing(ctx,action.targets.map(id=>anchors[id]),reduced?.25:phase,action.skill==='healing_wave');
    for(const hit of feedback) {
      const {x,y}=anchors[hit.actor],rise=y-(reduced?0:phase*17);
      ctx.font='bold '+(hit.critical?24:19)+'px system-ui';
      ctx.textAlign='center';
      ctx.strokeStyle='#161423';ctx.lineWidth=4;ctx.lineJoin='round';
      ctx.fillStyle=hit.type==='heal'?'#b5ffb4':hit.critical?'#ffd66f':'#fff9eb';
      const label=(hit.type==='heal'?'+':'')+hit.amount;
      ctx.strokeText(label,x,rise);ctx.fillText(label,x,rise);
    }
  };
}
