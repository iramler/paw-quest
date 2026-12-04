import {finaleActors,finaleSpriteUrl} from './chapter-finale-art.js';
import {lyraBattlePoses} from './lyra-art.js';
import {loadCharacterSheet} from './sprite-sheet.js';
import {createBattlePlayback} from './battle-playback.js';
import {drawHealing} from './healing-art.js';
import {availableSkills,attemptFlee,canRadiant,fleeChance,resolvePartyRound} from '../engine/party-battle.js';

const asset=path=>new URL('../../assets/'+path,import.meta.url).href;
export const enemySprite=id=>finaleActors.includes(id)?finaleSpriteUrl(id):asset(['cave_beetle','iron_beetle'].includes(id)
  ? 'experimental/battle-visual/beetle.webp' : 'trail/'+id+'.webp');
async function imageAt(url) {
  const image=new Image();
  image.src=url;
  await image.decode();
  return image;
}
const forest='#476b55';
const skillName=id=>id.replace(/^(lyra|halo)_/,'').split('_').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ');
export const trailSkills={
  ...Object.fromEntries(['attack','defend','lyra_heal','halo_heal','sweeping_slash','power_slash','holy_light','healing_wave',
    'tangled_vines','wing_buffet','reckless_charge','thorn_whip','guard','harden_shell'].map(id=>[id,skillName(id)])),
};

export async function createTrailBattle(canvas,enemyIds,{modeD=false}={}) {
  const [lyra,halo,monsters,backdrop,caveBackdrop]=await Promise.all([
    loadCharacterSheet('lyra','battle','battle.png'),
    loadCharacterSheet('halo','battle','battle.png'),
    Promise.all(enemyIds.map(async id=>[id,await imageAt(enemySprite(id))])),
    imageAt(asset(modeD?'experimental/battle-visual/woodland-d.webp':'trail/battle-woodland.webp')),
    imageAt(asset('experimental/battle-visual/cave-d.webp')),
  ]);
  const ctx=canvas.getContext('2d'),sprites=Object.fromEntries(monsters);
  const starts={lyra:{x:520,y:229},halo:{x:660,y:244}};
  return function draw(battle,frame,now,settings,inCave=false){
    const scale=canvas.width/768;
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.imageSmoothingEnabled=false;
    ctx.fillStyle=forest;
    ctx.fillRect(0,0,768,432);
    ctx.imageSmoothingEnabled=modeD;
    ctx.drawImage(inCave?caveBackdrop:backdrop,0,0,768,432);
    ctx.imageSmoothingEnabled=false;
    const event=frame?.action;
    const damage=frame?.damage??[];
    const phase=frame?.progress??0;
    const hpBar=(x,y,ratio,color)=>{
      ctx.fillStyle='#272c26';ctx.fillRect(x-27,y,54,6);
      ctx.fillStyle=color;ctx.fillRect(x-26,y+1,52*ratio,4);
    };
    const groundShadow=(x,y,w)=>{
      ctx.fillStyle='#26382e66';ctx.beginPath();ctx.ellipse(x,y,w,7,0,0,Math.PI*2);ctx.fill();
    };
    const positions={...starts};
    battle.foes.forEach((foe,i)=>{
      const x=115+(i%2)*154,y=217+Math.floor(i/2)*58;
      positions[foe.id]={x,y};
      if (!foe.hp&&event?.actor!==foe.id) ctx.globalAlpha=.38;
      groundShadow(x,y,29);
      const image=sprites[foe.definition],size=foe.definition==='gaunt'?143:foe.definition==='angel'?65:foe.definition==='shadow_touched_boar'?104:76;
      const width=size,height=size*image.height/image.width;
      const acting=event?.actor===foe.id&&event.type==='action';
      const hop=acting&&event.skill!=='wibble'?Math.sin(phase*Math.PI)*16:0;
      const bob=acting&&event.skill==='wibble'?Math.sin(phase*Math.PI)*-7:0;
      if (foe.definition==='iron_beetle') ctx.filter='saturate(.5) brightness(.8)';
      ctx.drawImage(image,x-width/2+hop,y-height+bob,width,height);
      ctx.filter='none';
      ctx.globalAlpha=1;
      ctx.fillStyle='#fff4d9';ctx.font='bold 13px system-ui';ctx.textAlign='center';
      ctx.fillText(foe.name,x,y+20,145);
      if (settings.enemyBars&&foe.hp>0) hpBar(x,y+25,foe.hp/foe.stats.hp,'#df996c');
    });
    for(const hero of battle.party){
      const {x,y}=starts[hero.id];
      groundShadow(x,y,30);
      const comboCast=hero.id==='halo'&&event?.skill==='radiant_blade'&&phase<.5;
      const action=hero.hp>0 && (damage.find(hit=>hit.actor===hero.id)??(event?.actor===hero.id||comboCast?event:null));
      const posePhase=action?.type==='action'?frame.actionProgress:phase;
      if (hero.id==='lyra'){
        const {image,manifest}=lyra,poses=action?lyraBattlePoses([action]):[];
        const pose=poses[Math.min(poses.length-1,Math.floor(posePhase*poses.length))]
          ??(!hero.hp?'defeated':battle.outcome==='victory'&&!event?'raise':'idle');
        const [col,row]=manifest.poses[pose];
        ctx.drawImage(image,col*128,row*128,128,128,x-65,y-116,128,128);
      } else {
        const {image,manifest}=halo;
        const pose=action?.type==='damage'?'hurt':action?.skill==='defend'?'guard':
          action?.skill==='attack'?'attack':action?'cast':!hero.hp?'defeated':battle.outcome==='victory'&&!event?'victory':'idle';
        const col=pose==='defeated'?3:action?Math.min(3,Math.floor(posePhase*4)):
          [0,1,2,1][Math.floor(now/manifest.frameMs)%4];
        ctx.drawImage(image,col*128,manifest.rows.indexOf(pose)*128,128,128,x-63,y-100,128,128);
      }
      hpBar(x,y+12,hero.hp/hero.stats.hp,'#a9d98b');
      ctx.fillStyle='#fff4d9';ctx.font='bold 14px system-ui';ctx.textAlign='center';
      ctx.fillText(hero.name,x,y+33);
    }
    for (const hit of damage) {
      const {x,y}=positions[hit.actor];
      ctx.fillStyle=hit.critical?'#ffd978':'#fff5df';
      ctx.strokeStyle='#322a27';ctx.lineWidth=3;ctx.font='bold 20px system-ui';ctx.textAlign='center';
      const label=String(hit.amount),rise=y-54-phase*20;
      ctx.strokeText(label,x,rise);ctx.fillText(label,x,rise);
    }
    if (frame?.healing) {
      const combo=event.skill==='radiant_blade';
      const targets=combo?battle.party.filter(hero=>hero.hp>0).map(hero=>hero.id):event.targets;
      drawHealing(ctx,targets.map(id=>({x:positions[id].x,y:positions[id].y-40})),phase,combo||event.skill==='healing_wave');
    }
  };
}

export function createBattleSession({battle,rng,data,render,finish,speed}) {
  let current=battle,selection=[],playback=null,frame=null,started=0,phase='command',choice=null,recent=battle.log.slice(-4),logStart=0;
  const targetType=skill=>skill==='radiant_blade'?'enemy':data.skills[skill].target;
  const living=()=>current.party.filter(hero=>hero.hp>0);
  const actor=()=>living()[selection.length];
  const targets=skill=>(targetType(skill)==='enemy'?current.foes:current.party).filter(f=>f.hp>0);
  const perform=action=>{
    const before=current,events=[];
    logStart=before.log.length;
    current=action(events);
    playback=createBattlePlayback(before,events);
    frame=playback.frame(0);
    started=performance.now();
    selection=[];choice=null;phase='animation';
    render();
  };
  const queue=(skill,target)=>{
    if (skill==='radiant_blade') {
      perform(events=>resolvePartyRound(current,[{skill,target}],data,rng,events));
      return;
    }
    selection.push({actor:actor().id,skill,target});
    if(selection.length===living().length)perform(events=>resolvePartyRound(current,selection,data,rng,events));
    else {phase='command';choice=null;render();}
  };
  const select=skill=>{
    if (['enemy','ally'].includes(targetType(skill))) {phase='target';choice=skill;render();}
    else queue(skill);
  };
  return {
    get displayed(){return frame?.state??current;},get frame(){return frame;},
    update(now){
      if(!playback)return false;
      const elapsed=(now-started)*speed;
      if(elapsed>=playback.duration){
        recent=current.log.slice(logStart).slice(-4);
        playback=frame=null;
        phase=current.outcome==='active'?'command':'result';render();
        return false;
      }
      const before=frame.state;
      frame=playback.frame(elapsed);
      return before!==frame.state;
    },
    back(){
      if(phase==='target'||phase==='special'||phase==='combo-warning'){phase='command';choice=null;render();}
      else if(phase==='command'&&selection.length){selection.pop();render();}
    },
    view(){
      const hero=actor();
      const view={title:'Woodland Encounter',recent,choices:[]};
      if(phase==='animation') return {...view,title:'Battle in progress'};
      if(phase==='result')return {...view,title:{victory:'Victory!',defeat:'The party fell',fled:'Escaped!'}[current.outcome],
        choices:[['Continue',()=>finish(current)]]};
      const back=['Back',()=>this.back()];
      if(phase==='target')return {...view,title:(trailSkills[choice]??skillName(choice))+' · Choose target',
        choices:[...targets(choice).map(target=>[target.name,()=>queue(choice,target.id)]),back]};
      if(phase==='combo-warning')return {...view,title:'Replace the queued action with Radiant Blade?',
        choices:[['Choose target',()=>select('radiant_blade')],back]};
      const comboBlocked=!current.radiantUnlocked?[]:current.party.flatMap(member=>{
        if(!member.hp) return [member.name+' is knocked out'];
        return [...(member.mp<data.combos.radiant_blade.mpEach?[member.name+' needs MP']:[]),
          ...(member.id==='lyra'&&member.entangled?['Lyra is entangled']:[])];
      });
      const comboChoice=current.radiantUnlocked ? [[
        'Radiant Blade · 3 MP each'+(comboBlocked.length?' · '+comboBlocked.join(', '):''),
        ()=>{if(selection.length){phase='combo-warning';render();}else select('radiant_blade');},
        !canRadiant(current,data),
      ]] : [];
      const specials=availableSkills(hero,data).filter(id=>id!=='attack'&&id!=='defend');
      if(phase==='special')return {...view,title:hero.name+' · Special',
        choices:[...specials.map(id=>[(trailSkills[id]??skillName(id))+' · '+data.skills[id].mp+' MP',()=>select(id)]),...comboChoice,back]};
      return {...view,title:hero.name+' · Choose action',choices:[
        ['Attack',()=>select('attack')],
        ['Special',()=>{phase='special';render();},specials.length===0&&!comboChoice.length],
        ['Defend',()=>select('defend')],
        [current.scripted?'Flee unavailable':'Flee · '+Math.round(fleeChance(current,data)*100)+'%',()=>perform(events=>attemptFlee(current,data,rng,events)),current.scripted],
        ...(selection.length?[back]:[]),
      ]};
    },
  };
}
