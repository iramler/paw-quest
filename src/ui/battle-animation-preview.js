import {laterSwordSkills} from '../data/buck-sparring.js';
import {heal} from '../engine/calculations.js';
import {previewBattle,presets} from './battle-preview-model.js';
import {animationClock,createChoreographedPlayback} from './battle-animation.js';

// These fixtures follow canonical targeting and restorative percentages for
// visual review. They never enter a playable encounter or award progression.
const move=(id,label,kind,level,mp,amount)=>({id,label,kind,level,mp,amount});
const swordPreview=(id,label)=>{
  const {target,level,mp}=laterSwordSkills[id];
  return move(id,label,target,level,mp);
};
export const previewMoves={
  lyra:[
    move('attack','Attack','enemy',0,0),
    move('sweeping_slash','Sweeping Slash','enemies',1,3),
    move('lyra_heal','Heal','ally',3,3,.4),
    move('power_slash','Power Slash','enemy',5,4),
    swordPreview('whirlwind','Whirlwind'),
    move('greater_heal','Greater Heal','ally',14,6,.8),
    move('healing_wave','Healing Wave','allies',20,10,.3),
    swordPreview('blade_storm','Blade Storm'),
  ],
  halo:[
    move('attack','Attack','enemy',0,0),
    move('halo_heal','Heal','ally',1,3,.4),
    move('holy_light','Holy Light','enemy',3,3),
    move('healing_wave','Healing Wave','allies',5,6,.3),
    move('greater_heal','Greater Heal','ally',9,5,.8),
    move('revive','Revive','fallen',12,8,.5),
    move('radiant_burst','Radiant Burst','enemies',16,7),
    move('greater_revive','Greater Revive','fallen',19,12,1),
    move('greater_healing_wave','Greater Healing Wave','allies',22,10,.6),
    move('miracle','Miracle','all',26,18,1),
  ],
  duo:[move('radiant_blade','Radiant Blade','combo',0,3,.1)],
};
const enemyGroups={
  one:['green_slime'],
  mixed:['shadow_touched_boar','green_bramble','green_slime'],
  full:presets.stress.foes,
};

export function animationFixture(data,{who,skill,count,group,condition,haloInner,finish}) {
  const def=previewMoves[who].find(m=>m.id===skill);
  const actor=who==='halo'?'halo':'lyra';
  const revival=def.kind==='fallen';
  const size=Math.max(count,(who==='duo'||revival)?2:1);
  const common={party:Math.max(2,size),level:Math.max(5,def.level)};
  const before=group==='cave'?previewBattle(data,{preset:'gaunt'}):
    previewBattle(data,{preset:'custom',foes:enemyGroups[group],...common});
  if(group==='cave'&&size>2){
    before.party.push(...previewBattle(data,{preset:'custom',foes:enemyGroups.one,...common}).party.slice(2));
  }
  before.party=size===1?before.party.filter(hero=>hero.id===actor):before.party;
  if(haloInner&&before.party.length>1)[before.party[0],before.party[1]]=[before.party[1],before.party[0]];
  const recipients=before.party.filter(hero=>hero.id!==actor&&(who!=='duo'||hero.id!=='halo'));
  const injured=condition!=='full'||revival;
  if(injured)for(const hero of before.party)hero.hp=Math.ceil(hero.stats.hp*.38);
  const fallen=recipients.at(-1);
  if(fallen&&(condition==='ko'||revival))fallen.hp=0;
  const launch=structuredClone(before);
  for(const hero of launch.party)if(hero.id===actor||who==='duo'&&hero.id==='halo')hero.mp-=def.mp;
  const result=structuredClone(launch);
  const eligible=result.party.filter(hero=>hero.hp>0);
  const enemies=result.foes.filter(foe=>foe.definition!=='angel'||def.kind==='enemies');
  const single=eligible.find(hero=>hero.id!==actor)??eligible[0];
  const targets={
    enemy:enemies.slice(0,1),enemies,combo:enemies.slice(0,1),
    ally:[single],allies:eligible,fallen:result.party.filter(hero=>hero.hp===0).slice(0,1),all:result.party,
  }[def.kind];
  const damage=[];
  if(['enemy','enemies','combo'].includes(def.kind)){
    for(const foe of targets){
      const amount=finish?foe.hp:Math.min(foe.hp-1,Math.ceil(foe.stats.hp*.24));
      foe.hp-=amount;
      damage.push({actor:foe.id,amount,type:'damage'});
    }
  } else {
    for(const hero of targets)hero.hp=heal(hero.hp,hero.stats.hp,def.amount);
  }
  if(def.kind==='combo')for(const hero of eligible)hero.hp=heal(hero.hp,hero.stats.hp,def.amount);
  const events=[
    {type:'action',actor,skill,targets:targets.map(t=>t.id),state:launch},
    {type:'impact',damage,state:result},
  ];
  return {before,events,def};
}

export function createAnimationDemo(data,options) {
  const {before,events,def}=animationFixture(data,options);
  const timeline=createChoreographedPlayback(before,events);
  let clock=animationClock(timeline), frame=timeline.frame(0), hold=0;
  const demo={
    before,def,paused:false,loop:false,
    get frame(){return frame;},
    get visible(){return frame.state;},
    get elapsed(){return clock.elapsed;},
    get done(){return clock.done;},
    replay(){
      clock=animationClock(timeline);
      frame=timeline.frame(0);
      demo.paused=false;
      hold=0;
    },
    advance(ms,speed,onCue){
      const previous=frame;
      if(demo.paused)return false;
      if(clock.done&&demo.loop){
        hold+=ms*speed;
        if(hold>=450)demo.replay();
      } else if(!clock.done)frame=clock.advance(ms,speed,false,onCue);
      return previous.state!==frame.state||previous.action!==frame.action||
        previous.feedback[0]?.type!==frame.feedback[0]?.type;
    },
  };
  return demo;
}
