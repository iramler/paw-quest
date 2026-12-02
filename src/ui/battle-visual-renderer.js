import {loadCharacterSheet} from './sprite-sheet.js';
import {lyraBattlePoses} from './lyra-art.js';
import {drawHealing} from './healing-art.js';
import {battleFormation,enemyLabelSize} from './battle-formation.js';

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
  const shapes={
    lyra:{width:.70,height:.68,float:0},
    halo:{width:.54,height:.39,float:.27},
  };
  for (const [id,image] of Object.entries(art)) {
    const width=sprites[id][1]*.77;
    shapes[id]={width,height:width*image.height/image.width,
      float:id==='gaunt'?.10:id==='angel'?.16:0,boss:id==='gaunt'};
  }
  const ctx=canvas.getContext('2d');
  let width=0,height=0,dpr=1;
  new ResizeObserver(([entry])=>{
    ({width,height}=entry.contentRect);
    dpr=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
  }).observe(canvas);
  function drawHero(actor,x,y,size,offset,event,phase,now,victory) {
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
      if(!actor.hp)offset=0;
      ctx.drawImage(image,col*128,manifest.rows.indexOf(pose)*128,128,128,x-size*.5,y-size*100/128-offset,size,size);
    }
  }
  function draw(state,layout,frame,feedback,now,reduced,debug) {
    if(!width||!height)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    const {ground,spots}=layout;
    const actors=new Map([...state.foes,...state.party].map(actor=>[actor.id,actor]));
    const anchors={};
    const action=frame?.action;
    const phase=frame?.progress??0;
    const victory=state.outcome==='victory';
    for(const spot of spots) {
      const a=actors.get(spot.id), hero=spot.side==='party';
      const {x,y:base,size,w,h,offset}=spot;
      anchors[a.id]={x,y:spot.spriteTop+h*.38};
      if(!a.hp&&!hero)continue;
      let event=feedback.find(hit=>hit.actor===a.id&&hit.type==='damage')??(action?.actor===a.id?action:null);
      if(event?.skill==='wait')event=null;
      if(a.id==='halo'&&action?.skill==='radiant_blade')event=action;
      const eventPhase=event?.type==='damage'?phase:frame?.actionProgress??0;
      const hop=!reduced&&event?.type==='action'&&event.skill==='attack'
        ? Math.sin(eventPhase*Math.PI)*Math.min(12,size*.13)*(hero?-1:1):0;
      ctx.fillStyle='#161c2477';
      ctx.beginPath();
      ctx.ellipse(x,base+1,Math.max(6,w*.34),Math.max(2,w*.06),0,0,2*Math.PI);
      ctx.fill();
      if(a.id==='lyra'||a.id==='halo') {
        drawHero(a,x+hop,base,size,offset,event,eventPhase,reduced?0:now,victory&&!frame);
      } else {
        const image=art[a.definition];
        const flip=sprites[a.definition][2];
        const y=base-offset;
        ctx.save();
        ctx.globalAlpha=a.hp?1:.48;
        ctx.translate(x+hop,y);
        if(flip)ctx.scale(-1,1);
        if(!a.hp)ctx.rotate(-.30);
        ctx.drawImage(image,-w/2,-h,w,h);
        ctx.restore();
      }
    }
    if(debug) {
      ctx.fillStyle='#80fbd027';
      ctx.strokeStyle='#80fbd0';
      ctx.lineWidth=1;
      ctx.fillRect(ground.left,ground.top,ground.right-ground.left,ground.bottom-ground.top);
      ctx.strokeRect(ground.left,ground.top,ground.right-ground.left,ground.bottom-ground.top);
      ctx.font='11px system-ui';
      ctx.fillStyle='#b8ffe6';
      ctx.fillText('Ground zone',ground.left+4,ground.top-4);
      for (const spot of spots) {
        ctx.strokeStyle='#fdd786';
        ctx.strokeRect(spot.x-spot.w/2,spot.spriteTop,spot.w,spot.h);
        ctx.beginPath();
        ctx.moveTo(spot.x-5,spot.y);ctx.lineTo(spot.x+5,spot.y);
        ctx.moveTo(spot.x,spot.y-5);ctx.lineTo(spot.x,spot.y+5);
        ctx.stroke();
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
  return {
    draw,
    layout(battle,field) {
      ctx.save();
      ctx.font='750 '+enemyLabelSize(field.width,field.height)+'px system-ui';
      const layout=battleFormation(battle,shapes,{...field,measureLabel:text=>ctx.measureText(text).width});
      ctx.restore();
      return layout;
    },
  };
}
