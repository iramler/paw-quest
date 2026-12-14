import {buckSparring} from '../data/buck-sparring.js';
import {woodlandEdition} from '../data/woodland-phase1.js';
import {buckBattlePose,buckPoseSheet} from './buck-battle-art.js';
import {approvedMonster,loadEnemySprite} from './enemy-art.js';
import {characterAsset,loadCharacterSheet} from './sprite-sheet.js';
import {actingCombatants,animationScene,assistedCastEnd,lyraPose} from './battle-animation.js';
import {drawAnimationEffects,drawPersistentEffects} from './battle-animation-effects.js';
import {gauntArtUrl,gauntBattlePose,gauntBattlePoses} from './gaunt-art.js';
import {battleFormation,enemyLabelSize} from './battle-formation.js';
import {captiveExhaustionTime,drawWibbleNarrative,wibblePose} from './wibble-art.js';

// The idle cell is 128px high, with visible alpha from rows 30 through 115.
const lyraVisibleBattleHeight=86/128;
const provisional = id => '../../assets/experimental/battle-visual/'+id+'.webp';
const buckEnemies=new Set(Object.values(buckSparring).map(tier=>tier.enemy));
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

export async function createBattleRenderer(canvas,{production=false,edition}={}) {
  const assets=Object.entries(sprites).filter(([id])=>!production||!['tibbons','silkena','spruce'].includes(id));
  const extraNames={powerReady:'power_slash_ready',powerStrike:'power_slash_strike',raise:'raise'};
  const [lyra,halo,angel,angelNarrative,gauntImages,optional,buck,...images]=await Promise.all([
    loadCharacterSheet('lyra','battle','battle.png'),
    loadCharacterSheet('halo','battle','battle.png'),
    loadCharacterSheet('angel','battle','battle.png'),
    loadCharacterSheet('angel','narrative','narrative.png'),
    Promise.all(gauntBattlePoses.map(pose=>loadImage(gauntArtUrl('battle',pose)))),
    Promise.allSettled(Object.values(extraNames).map(name=>loadImage(characterAsset('lyra','battle/'+name+'.png')))),
    edition===woodlandEdition?loadImage('../../assets/combat/buck/poses.webp'):null,
    ...assets.map(([id,[path]])=>approvedMonster(id,edition)?loadEnemySprite(id,edition):loadImage(path)),
  ]);
  const standalone=Object.fromEntries(Object.keys(extraNames).map((key,i)=>[key,optional[i].value]));
  const art=Object.fromEntries(assets.map(([id],index)=>[id,images[index]]));
  const gaunt=Object.fromEntries(gauntBattlePoses.map((pose,index)=>[pose,gauntImages[index]]));
  const shapes={
    lyra:{width:.70,height:.68,float:0},
    halo:{width:.54,height:.39,float:.27},
    angel:{width:.54,height:.39,float:.20},
    gaunt:{width:1.42,height:1.21,float:.11,boss:true},
  };
  for (const [id,image] of Object.entries(art)) {
    const approved=approvedMonster(id,edition);
    const legacyWidth=sprites[id][1]*.77;
    const height=approved?lyraVisibleBattleHeight*approved.visible_height_percent_of_lyra/100:
      legacyWidth*image.height/image.width;
    const hover=approved?.id==='buzzbloom';
    const hop=['green_blob','amber_blob','sporeling'].includes(approved?.id);
    shapes[id]={width:approved?height*image.width/image.height:legacyWidth,
      height,float:hover?.20:0,headroom:hover?.17:hop?.13:0};
  }
  if(buck)for(const id of buckEnemies)shapes[id]={width:.89,height:.93,float:0,headroom:.08};
  const ctx=canvas.getContext('2d');
  let width=0,height=0,dpr=1;
  new ResizeObserver(([entry])=>{
    ({width,height}=entry.contentRect);
    dpr=Math.min(devicePixelRatio,2);
    canvas.width=Math.round(width*dpr);
    canvas.height=Math.round(height*dpr);
  }).observe(canvas);
  function drawHero(actor,spot,view,event,t,now,victory,{captive=false,exhausted=false,settleElapsed,reduced=false}={}) {
    const {size,offset}=spot, {x,y,key,flip,squash=1}=view;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(flip?-squash:squash,1);
    if(actor.id==='lyra'){
      const resting=actor.defendMultiplier?'defend':victory?'raise':'idle';
      const selected=lyraPose(!actor.hp?'defeated':event==='hurt'?'hurt':key??resting,standalone);
      const [col,row]=lyra.manifest.poses[selected.key]??[0,0];
      const top=-size*116/128;
      if(selected.image)ctx.drawImage(selected.image,-size/2,top,size,size);
      else ctx.drawImage(lyra.image,col*128,row*128,128,128,-size/2,top,size,size);
    } else {
      const {manifest,image}=actor.definition==='angel'?angel:halo;
      const pose=wibblePose(actor,{key,hurt:event==='hurt',victory,captive,exhausted});
      if(captive&&pose!=='defeated'){
        const elapsed=pose==='exhausted'?settleElapsed??captiveExhaustionTime(actor,angelNarrative.manifest,exhausted):
          pose==='forced_healing'?t:now;
        const reserve=exhausted?0:actor.mp/actor.stats.mp;
        const hover=offset*(.18+.52*reserve);
        drawWibbleNarrative(ctx,angelNarrative,pose,elapsed,0,-hover,size,reduced);
      }else{
        const {frameWidth:w,frameHeight:h,frameMs,rows,columns}=manifest;
        const resting=pose==='idle'||pose==='victory';
        const column=pose==='defeated'?columns-1:reduced?(pose==='attack'?2:0):
          Math.floor(resting?now/frameMs:t/110)%columns;
        const float=actor.hp?offset:0;
        ctx.drawImage(image,column*w,rows.indexOf(pose)*h,w,h,-size/2,-size*100/h-float,size,size);
      }
    }
    ctx.restore();
  }
  function drawBuck(spot,view,{key,flip=false,squash=1}){
    const {cell,footX,footY,poses}=buckPoseSheet;
    const index=poses[key], spriteSize=spot.size*1.19, scale=spriteSize/cell;
    ctx.save();
    ctx.translate(view.x,view.y-spot.offset);
    ctx.scale(flip?-squash:squash,1);
    ctx.drawImage(buck,index%3*cell,Math.floor(index/3)*cell,cell,cell,
      -footX*scale,-footY*scale,spriteSize,spriteSize);
    ctx.restore();
  }
  function draw(state,layout,frame,now,reduced,debug,{shake=true,brightEffects=true,textScale=1,sceneCue,storyBoss=state.bossStory}={}) {
    if(!width||!height)return;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    ctx.clearRect(0,0,width,height);
    const {ground,spots}=layout;
    const unpurified=state.foes.some(actor=>actor.definition==='gaunt'&&!actor.purified);
    const actors=new Map([...state.foes,...state.party].map(actor=>[actor.id,actor]));
    const actingBuck=buckEnemies.has(actors.get(frame?.action?.actor)?.definition);
    const staged=animationScene(frame,spots,reduced,ground,{stationary:reduced&&actingBuck});
    ctx.save();
    if(shake)ctx.translate(staged.cameraX??0,0);
    const acting=new Set(actingCombatants(frame));
    const t=frame?.t??0, phase=frame?.plan;
    const since=phase?t-phase.impact:Infinity;
    const contact=frame?.contact&&since<300;
    const hitIds=new Set([...(frame?.damage??[]).map(hit=>hit.actor),...(frame?.fallen??[])]);
    const entries=spots.map(spot=>{
      const actor=actors.get(spot.id), view=staged.moves.get(spot.id)??spot;
      const hurt=contact&&hitIds.has(spot.id);
      const emphatic=['power','storm','radiant'].includes(phase?.kind);
      const recoil=hurt&&!reduced?Math.sin(since/300*Math.PI)*Math.min(emphatic?22:12,spot.size*.22):0;
      const monster=approvedMonster(actor.definition,edition);
      const react=!reduced&&(actor.definition==='gaunt'&&sceneCue==='gaunt-stirs' || actor.id==='halo'&&sceneCue==='purify-charge');
      const hovering=!reduced&&(actor.definition==='gaunt'||monster?.id==='buzzbloom')&&actor.hp&&!acting.has(actor.id);
      const bob=react?Math.sin(now/95)*Math.min(4,spot.size*.06):
        hovering?Math.sin(now/390)*Math.min(3,spot.size*.04):0;
      const hop=phase?.kind==='ordinary'&&frame.action.actor===spot.id&&!reduced
        ?Math.sin(Math.min(1,t/660)*Math.PI)*Math.min(13,spot.size*.19):0;
      const striking=monster&&phase?.kind==='enemy-strike'&&acting.has(actor.id)&&!reduced;
      const jump=striking?Math.sin(Math.PI*Math.min(1,t/phase.duration))*
        spot.size*shapes[actor.definition].headroom:0;
      return {spot,actor,jump,view:{...view,y:view.y+bob,x:view.x+(spot.side==='party'?1:-1)*(recoil-hop)},
        hurt,fade:!actor.hp&&!actor.collapsed&&spot.side==='enemy'?Math.max(0,1-since/440):1};
    }).sort((a,b)=>a.view.y-b.view.y);
    if(staged.ghosts?.length){
      const attacker=entries.find(entry=>entry.actor.id===frame.action.actor);
      staged.ghosts.forEach((point,i)=>{
        ctx.save();ctx.globalAlpha=.09+i*.09;
        if(attacker.actor.id==='lyra'){
          drawHero(attacker.actor,attacker.spot,{...point,key:'slash',flip:attacker.view.flip},null,t,now,false);
        }else if(buckEnemies.has(attacker.actor.definition)){
          const pose=buckBattlePose(attacker.actor,frame,attacker.view);
          drawBuck(attacker.spot,point,pose);
        }
        ctx.restore();
      });
    }
    for(const {spot,actor,view,hurt,fade,jump} of entries){
      const onCaptiveSide=spot.side==='enemy'&&actor.definition==='angel';
      const scriptedResponse=actor.definition==='gaunt'&&frame?.action?.actor===actor.id&&frame.action.narration?.includes('enraged');
      if(!actor.hp&&spot.side==='enemy'&&!actor.collapsed&&!scriptedResponse&&!onCaptiveSide&&(!frame?.fallen?.includes(actor.id)||fade<=0))continue;
      ctx.save();
      ctx.globalAlpha=scriptedResponse||onCaptiveSide?1:fade;
      ctx.fillStyle='#161c2477';
      ctx.beginPath();ctx.ellipse(view.x,view.y+1,Math.max(6,spot.w*.34),Math.max(2,spot.w*.06),0,0,2*Math.PI);ctx.fill();
      if(acting.has(actor.id)){
        ctx.beginPath();
        ctx.ellipse(view.x,view.y+1,Math.max(10,spot.w*.42),Math.max(3,spot.w*.09),0,0,Math.PI*2);
        ctx.strokeStyle='#171823';ctx.lineWidth=5;ctx.stroke();
        ctx.strokeStyle='#fff2c4';ctx.lineWidth=2;ctx.stroke();
      }
      if(actor.id==='lyra'||actor.id==='halo'||actor.definition==='angel'){
        const storyCaptive=storyBoss&&onCaptiveSide;
        const exhausted=storyCaptive&&(state.outcome==='victory'||
          state.radiantUnlocked||!unpurified||sceneCue==='gaunt-cleansed');

        const settleElapsed=!reduced&&storyCaptive&&actor.mp===0&&phase&&frame.action.assistedBy===actor.id?
          Math.max(0,t-assistedCastEnd(phase)):undefined;
        // Captive Angel is on the opposing side and looks toward the party.
        const oriented=onCaptiveSide?{...view,flip:true}:view;
        drawHero(actor,spot,oriented,hurt?'hurt':null,t,now,
          state.outcome==='victory'&&!frame&&spot.side==='party',
          {captive:storyCaptive||unpurified&&onCaptiveSide,exhausted,settleElapsed,reduced});
      } else if(actor.definition==='gaunt'){
        const pose=gauntBattlePose(actor,frame?.action,{hurt,sceneCue});
        const image=gaunt[pose];
        const scale=pose==='purified'?Math.min(spot.w/image.width,spot.h/image.height):
          Math.min(spot.w/324,spot.h/300);
        ctx.translate(view.x,view.y-spot.offset);
        ctx.drawImage(image,-image.width*scale/2,-image.height*scale,image.width*scale,image.height*scale);
      } else if(buckEnemies.has(actor.definition)){
        const pose=buckBattlePose(actor,frame,view,{hurt,won:state.outcome==='defeat'&&!frame,reduced});
        drawBuck(spot,view,pose);
      } else {
        const image=art[actor.definition];
        const flip=approvedMonster(actor.definition,edition)?.facesLeft??sprites[actor.definition][2];
        ctx.globalAlpha*=actor.hp||actor.collapsed?1:.54;
        ctx.translate(view.x,view.y-spot.offset-jump);
        if(flip)ctx.scale(-1,1);
        if(!actor.hp&&(spot.side==='party'||actor.collapsed))ctx.rotate(-.30);
        if(production&&actor.definition==='iron_beetle'&&!approvedMonster(actor.definition,edition))ctx.filter='saturate(.5) brightness(.8)';
        ctx.drawImage(image,-spot.w/2,-spot.h,spot.w,spot.h);
      }
      ctx.restore();
      ctx.save();
      drawPersistentEffects(ctx,actor,spot,view,now,reduced);
      ctx.restore();
    }
    if(!brightEffects)ctx.globalAlpha=.44;
    drawAnimationEffects(ctx,spots,frame,staged,reduced);
    if(frame?.action?.cinematic&&brightEffects&&!reduced){
      const pulse=Math.max(0,1-Math.abs(t-1730)/220,1-Math.abs(t-2710)/280);
      if(pulse){
        ctx.globalAlpha=pulse*.34;
        ctx.fillStyle='#ffecc4';
        ctx.fillRect(0,0,width,height);
      }
    }
    ctx.restore();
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
    for(const hit of frame?.feedback??[]){
      const spot=spots.find(s=>s.id===hit.actor);
      if(!spot)continue;
      const point=entries.find(e=>e.spot===spot).view;
      const top=Math.max(47,point.y-spot.h-spot.offset-(reduced?2:hit.age*.036));
      const font=Math.max(14,Math.min(hit.critical?26:21,spot.size*.30))*textScale;
      const criticalFont=Math.min(19,Math.max(13,spot.size*.26))*textScale;
      // Stack the callout above damage. Keep both below the battle toolbar.
      const rise=hit.critical?Math.max(top,49+font*.85+criticalFont*.8):top;
      const mp=hit.type==='mp', restore=hit.type==='heal'||hit.type==='revive';
      const label=mp?hit.amount+' MP':hit.type==='revive'?'Revived +'+hit.amount:restore?'+'+hit.amount:String(hit.amount);
      ctx.save();
      ctx.globalAlpha=Math.min(1,(960-hit.age)/240);
      ctx.font='bold '+font+'px system-ui';ctx.textAlign='center';
      ctx.strokeStyle='#161423';ctx.lineWidth=3;ctx.lineJoin='round';
      ctx.fillStyle=mp?'#9ad8ff':restore?'#b5ffb4':hit.critical?'#ffd66f':'#fff9eb';
      ctx.strokeText(label,point.x,rise);ctx.fillText(label,point.x,rise);
      if(hit.critical){
        ctx.font='900 '+criticalFont+'px system-ui';
        const half=ctx.measureText('CRITICAL!').width/2+5;
        const x=Math.max(half,Math.min(width-half,point.x));
        const y=rise-font*.85-5;
        ctx.strokeText('CRITICAL!',x,y);ctx.fillText('CRITICAL!',x,y);
        if(hit.age<180&&brightEffects&&!reduced){
          const progress=hit.age/180;
          const radius=Math.min(28,spot.w*.37)*(1+progress*.35);
          const center=point.y-spot.offset-spot.h*.56;
          ctx.globalAlpha=.8*(1-progress);
          ctx.strokeStyle='#ffdf8e';ctx.lineWidth=2;
          ctx.beginPath();
          for(let i=0;i<8;i++){
            const angle=(i+.5)*Math.PI/4;
            const dx=Math.cos(angle)*radius,dy=Math.sin(angle)*radius;
            ctx.moveTo(point.x+dx*.6,center+dy*.6);
            ctx.lineTo(point.x+dx,center+dy);
          }
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  };
  return {
    draw,
    layout(battle,field) {
      ctx.save();
      ctx.font='750 '+(enemyLabelSize(field.width,field.height)*(field.textScale??1))+'px system-ui';
      const layout=battleFormation(battle,shapes,{...field,sharedScale:!battle.boss&&
        battle.foes.some(actor=>approvedMonster(actor.definition,edition)),measureLabel:text=>ctx.measureText(text).width});
      ctx.restore();
      return layout;
    },
  };
}
