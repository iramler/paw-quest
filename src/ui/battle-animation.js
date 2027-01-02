import {actionBeats,expiredEffects} from './battle-presentation.js';
import {enemyAbilityAnnouncement} from './encounter-settings.js';
import {abilityAudio,battleEvents} from './battle-audio-cues.js';

// Presentation timing in milliseconds. Impact times are the only points at
// which the view adopts the corresponding engine results.
const pose=(until,key)=>({until,key});
export const assistedCastEnd=plan=>plan.impact+350;
const move=(kind,duration,impact,arrive,hold,home,poses,extra={})=>
  ({kind,duration,impact,arrive,hold,home,poses,...extra});

const lyraAttack=move('sword',1750,1000,420,1240,1650,
  [pose(545,'idle'),pose(765,'slash'),pose(900,'idle'),pose(1205,'slash')],{strikes:[650,1000]});
const chapter1LyraAttack=move('sword',2090,1230,650,1470,1990,
  [pose(775,'idle'),pose(995,'slash'),pose(1130,'idle'),pose(1435,'slash')],{strikes:[880,1230]});
const haloAttack=move('lunge',1900,1050,1050,1110,1780,[pose(1460,'attack')]);
const restorative=(kind='restore',strength=1)=>{
  const revive=kind==='revive'||kind==='miracle';
  return {kind,duration:revive?3700:3050,impact:revive?2250:1650,strength,
    poses:[pose(230,'idle'),pose(1470,'cast')]};
};

export const animations={
  sweeping_slash:move('sweep',2170,1200,450,1440,2050,
    [pose(920,'idle'),pose(1390,'slash')],{strikes:[1200]}),
  power_slash:move('power',1980,950,620,1200,1850,
    [pose(950,'powerReady'),pose(1200,'powerStrike')],{shake:2}),
  whirlwind:move('spin',3020,2050,420,2260,2900,
    [pose(420,'idle'),pose(2320,'slash')]),
  blade_storm:move('storm',4480,3550,420,3820,4380,
    [pose(420,'idle'),pose(3550,'slash'),pose(3810,'slash')],
    {strikes:[850,1400,1950,2500,3050,3550],shake:3}),
  holy_light:{kind:'projectile',duration:2510,impact:1500,release:1090,poses:[pose(1550,'cast')]},
  radiant_burst:{kind:'burst',duration:2800,impact:1700,release:1240,strength:2,poses:[pose(1760,'cast')]},
  lyra_heal:restorative(), halo_heal:restorative(), heal:restorative(),
  greater_heal:restorative('restore',2),
  healing_wave:restorative('wave'),
  greater_healing_wave:restorative('wave',2),
  revive:restorative('revive'),
  greater_revive:restorative('revive',2),
  miracle:restorative('miracle',2),
  radiant_blade:move('radiant',4030,1680,1550,2120,2700,
    [pose(1000,'raise'),pose(1680,'powerReady'),pose(2120,'powerStrike')],
    {depart:1000,restore:3050,shake:3}),
};
const ordinary={kind:'ordinary',impact:330,duration:720,poses:[]};
const captiveWibble={kind:'captive-wibble',impact:480,duration:1200,poses:[]};
const stance={kind:'stance',impact:240,duration:470,poses:[pose(470,'defend')]};
const wait={kind:'wait',impact:325,duration:545,poses:[]};
const breakFree={kind:'wait',impact:510,duration:1050,poses:[]};
const enemyStrike=move('enemy-strike',980,440,420,540,950,[],{depart:150});
const enemyCharge=move('enemy-charge',1190,560,540,650,1150,[],{depart:215});
const enemyBuffet={kind:'enemy-buffet',duration:1160,impact:530,poses:[]};
const enemyWhip={kind:'enemy-whip',duration:1160,impact:570,poses:[]};
const enemyVines={kind:'enemy-vines',duration:1030,impact:510,poses:[]};
const chapter1EnemyVines={...enemyVines,duration:1420};
export function animationFor(action,{chapter1=false}={}) {
  if(action.skill==='attack')return action.actor==='lyra'?(chapter1?chapter1LyraAttack:lyraAttack):['halo','angel'].includes(action.actor)?haloAttack:
    action.actor.startsWith('enemy_')?enemyStrike:ordinary;
  if(chapter1&&action.skill==='wibble')return captiveWibble;
  if(action.skill==='wing_buffet')return enemyBuffet;
  if(action.skill==='reckless_charge')return enemyCharge;
  if(action.skill==='thorn_whip')return enemyWhip;
  if(action.skill==='tangled_vines')return chapter1?chapter1EnemyVines:enemyVines;
  if(action.skill==='defend')return stance;
  if(action.skill==='wait')return chapter1?breakFree:wait;
  return animations[action.skill]??ordinary;
}

export function actingCombatants(frame) {
  const action=frame?.action;
  return action?.skill==='radiant_blade'?['lyra','halo']:action?[action.actor]:[];
}

const actors=state=>[...state.party,...state.foes];
const changes=(before,after,key,predicate,type)=>{
  const prior=new Map(actors(before).map(actor=>[actor.id,actor]));
  return actors(after).filter(actor=>prior.has(actor.id)).flatMap(actor=>{
    const old=prior.get(actor.id), amount=actor[key]-old[key];
    return predicate(amount,old,actor)?[{actor:actor.id,type,amount}]:[];
  });
};

export function createChoreographedPlayback(before,events,options) {
  const actions=[], audioCues=[], dialogues=[], notices=[];
  const message=(at,frame,beat)=>notices.push({at,frame,action:beat});
  // Story pauses live only on the playback timeline, never in saves or the resolver.
  let haloReacted=false;
  let elapsed=0,state=before,logLength=before.log?.length??0;
  for(let i=0;i<events.length;i++){
    const action=events[i];
    if(action.type==='dialogue'){
      dialogues.push({at:elapsed,scene:action.scene,frame:{state:action.state,feedback:[],logLength:action.logLength}});
      continue;
    }
    if(options?.readable&&action.type==='state'&&action.reason){
      message(elapsed,{state:action.state,feedback:[],logLength:action.logLength},
        {message:action.reason,critical:true});
    }
    if(action.type==='state'){
      for(const event of battleEvents(state,action.state))audioCues.push({
        event,time:elapsed,end:elapsed+300,
      });
      state=action.state;
      logLength=action.logLength??logLength;
      continue;
    }
    if(action.type!=='action')continue;
    // The resolver already queued the forced retaliation. Do not grant a
    // turn or change the boss trigger; pause before its launch/audio boundary.
    const retaliation=options?.readable&&before.bossStory&&action.skill==='wing_buffet'&&
      action.state.foes.some(foe=>foe.definition==='gaunt'&&foe.id===action.actor)&&
      action.state.foes.some(foe=>foe.definition==='angel'&&!foe.hp);
    if(retaliation){
      dialogues.push({at:elapsed,scene:before.frantic||dialogues.some(d=>d.scene==='frantic')?'captiveLoss':'captiveReaction',frame:{state,feedback:[],logLength}});
    }
    const plan=animationFor(action,options);
    const impact=events[i+1]?.type==='impact'?events[++i]:null;
    const launch=action.state, result=impact?.state??launch;
    if(options?.chapter1&&before.bossStory&&action.skill==='heal'&&action.assistedBy&&
       !(dialogues.at(-1)?.at===elapsed&&dialogues.at(-1)?.scene==='forcedHealing')){
      const captive=launch.foes.find(actor=>actor.id===action.assistedBy);
      if(captive?.definition==='angel'){
        const fraction=captive.mp/captive.stats.mp;
        const scene=fraction>.25?'forcedHealingWeary':fraction>0?'forcedHealingExhausted':'forcedHealingFaint';
        // Pause before the existing action plays. The round has already resolved,
        // and the previous snapshot keeps the displayed MP in sync with launch.
        dialogues.push({at:elapsed,scene,frame:{state,feedback:[],logLength}});
      }
    }
    const damage=impact?.damage??[];
    const heals=changes(launch,result,'hp',n=>n>0,'heal');
    const revived=heals.filter(hit=>actors(launch).find(actor=>actor.id===hit.actor).hp===0).map(hit=>hit.actor);
    const mp=changes(state,launch,'mp',n=>n!==0,'mp');
    const fallen=changes(launch,result,'hp',(_,old,actor)=>old.hp>0&&!actor.hp,'ko').map(hit=>hit.actor);
    // The combo pays both costs at launch. Its single engine impact contains
    // damage and healing together. Hold only party HP for the restorative beat.
    const strike=plan.restore?{...result,party:launch.party}:result;
    const cues=[{at:0,kind:'action'}];
    if(impact)cues.push({at:plan.impact,kind:'impact'});
    if(plan.restore)cues.push({at:plan.restore,kind:'restore'});
    const contactEvents=impact?battleEvents(launch,result,damage):[];
    const launchEvents=battleEvents(state,launch);
    if(plan.kind==='stance')launchEvents.push('defend');
    const cuesForAudio=[
      {at:0,kind:'action',action},...launchEvents.map(event=>({at:0,event})),
      ...abilityAudio(plan,impact).filter(c=>!(contactEvents.includes('miss')&&
        !damage.some(hit=>hit.amount>0)&&c.at===plan.impact)),
      ...contactEvents.map(event=>({at:plan.impact,event})),
    ];
    for(const c of cuesForAudio)audioCues.push({...c,time:elapsed+c.at,end:elapsed+plan.duration});
    actions.push({start:elapsed,action,before:state,priorLog:logLength,plan,launch,result,strike,damage,heals,revived,fallen,mp,cues,
      launchLog:action.logLength??logLength,impactLog:impact?.logLength??action.logLength??logLength});
    logLength=impact?.logLength??action.logLength??logLength;
    elapsed+=plan.duration;
    const entry=actions.at(-1);
    if(options?.readable){
      const frame={state:result,feedback:[],logLength};
      const captive=before.bossStory&&result.foes.find(foe=>foe.definition==='angel');
      if(captive&&action.skill==='wibble'){
        const fraction=captive.mp/captive.stats.mp;
        dialogues.push({at:elapsed-1,frame,scene:fraction>.5?'wibble':fraction>0?'wibbleWeary':'wibbleFaint'});
      }
      // One plea per round, after actual damage, never on a miss or on top
      // of Gaunt's existing collapse sequence. No target or outcome changes.
      if(captive?.hp&&!haloReacted&&launch.party.some(a=>a.id===action.actor)&&
         damage.some(hit=>hit.actor===captive.id&&hit.amount>0)){
        haloReacted=true;
        const fresh=launch.foes.find(a=>a.id===captive.id).hp===captive.stats.hp;
        const scene=captive.hp<=captive.stats.hp/4?'haloUrgent':fresh?'haloAlarm':'haloPlea';
        dialogues.push({at:elapsed-1,frame,scene});
      }
      // Finish the movement first. Stop just short of the next launch, so
      // no new audio, MP cost or health change can leak through a message.
      for(const beat of actionBeats(entry)){
        // Compact results are already in the action strip and on the fighters.
        if(beat.routine&&options.notifications!=='detailed')continue;
        message(elapsed-1,frame,beat);
      }
      entry.retaliation=retaliation;
    }
    state=result;
  }
  if(options?.readable&&options.resolved){
    const final=options.resolved;
    for(const beat of expiredEffects(state,final)){
      message(elapsed,{state:final,feedback:[],logLength:final.log.length},beat);
    }
  }
  return {
    duration:Math.max(350,elapsed),
    dialogues,
    notices,
    announcements:actions.flatMap(entry=>{
      const {action,start,launch,result,plan}=entry;
      if(entry.retaliation||(options?.readable&&action.assistedBy&&action.skill==='heal'&&before.bossStory)||(options?.readable&&dialogues.some(d=>d.at===start&&d.scene==='frantic')))return [];
      if(enemyAbilityAnnouncement(action))return [{
        at:start,action,frame:{state:entry.before,feedback:[],logLength:entry.priorLog},
      }];
      if(!options?.readable&&options?.chapter1&&action.skill==='wait'&&
          launch.party.some(actor=>actor.id===action.actor&&actor.entangled)&&
          result.party.some(actor=>actor.id===action.actor&&!actor.entangled)){
        return [{at:start+plan.impact,action:{...action,breakFree:true}}];
      }
      return [];
    }),
    audioCues:audioCues.sort((a,b)=>a.time-b.time || Number(b.kind==='action')-Number(a.kind==='action')),
    // Relative timestamps also give future audio code an ordered cue stream.
    cues:actions.flatMap(a=>a.cues.map(cue=>({...cue,time:a.start+cue.at,action:a.action}))),
    frame(time){
      const entry=actions.find(a=>time<a.start+a.plan.duration);
      if(!entry)return {state,feedback:[],logLength};
      const {start,action,plan,launch,result,strike,damage,heals,revived,fallen,mp,launchLog,impactLog}=entry;
      const t=Math.max(0,time-start), contact=t>=plan.impact, restored=t>=(plan.restore??plan.impact);
      const feedback=[
        ...(contact&&t-plan.impact<830?damage.map(hit=>({...hit,age:t-plan.impact})):[]),
        ...(restored&&t-(plan.restore??plan.impact)<940?heals.map(hit=>({
          ...hit,type:revived.includes(hit.actor)?'revive':'heal',age:t-(plan.restore??plan.impact),
        })):[]),
        ...(t<600?mp.map(hit=>({...hit,age:t})):[]),
      ];
      return {state:restored?result:contact?strike:launch,action,plan,t,feedback,contact,restored,
        logLength:contact?impactLog:launchLog, damage:contact?damage:[],fallen:contact?fallen:[],revived,healTargets:heals.map(hit=>hit.actor)};
    },
  };
}

export function animationClock(timeline, announce=false) {
  const boundaries=[...(timeline.notices??[]),...(timeline.dialogues??[]),...(announce?timeline.announcements??[]:[])]
    .sort((a,b)=>a.at-b.at);
  let elapsed=0,cursor=0,noticeIndex=0,pending;
  return {
    advance(ms,speed,paused=false,onCue){
      if(!paused&&!pending){
        const target=Math.min(timeline.duration,elapsed+Math.max(0,ms)*speed);
        const notice=boundaries[noticeIndex];
        if(notice&&notice.at<=target){
          pending=notice;
          noticeIndex++;
        }
        elapsed=pending?.at??target;
        const cues=timeline.audioCues??[];
        while(cursor<cues.length&&(pending?cues[cursor].time<elapsed:cues[cursor].time<=elapsed)){
          const next=cues[cursor++];
          onCue?.(next,speed);
        }
      }
      return pending?.frame??timeline.frame(elapsed);
    },
    get announcement(){return pending?.action;},
    get dialogue(){return pending?.scene;},
    acknowledge(){pending=undefined;},
    get done(){return !pending&&elapsed>=timeline.duration;},
    get elapsed(){return elapsed;},
  };
}

const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
const center=spots=>spots.reduce((sum,s)=>({x:sum.x+s.x/spots.length,y:sum.y+s.y/spots.length}),{x:0,y:0});
const aim=s=>({x:s.x,y:s.y-s.offset-s.h*.52});
const sword=(p,s,raised)=>({x:p.x+s.size*(s.side==='enemy'?-1:1)*(raised?.18:-.26),y:p.y-s.size*(raised?.67:.41)});

export function animationScene(frame,spots,reduced=false,ground,{stationary=false}={}) {
  if(!frame?.plan)return {moves:new Map(),targets:[]};
  const {action,plan,t}=frame;
  const lookup=new Map(spots.map(spot=>[spot.id,spot]));
  const source=lookup.get(action.actor);
  const targets=(action.targets??[]).map(id=>lookup.get(id)).filter(Boolean);
  const halo=lookup.get('halo');
  const moves=new Map();
  if(!source)return {moves,targets};
  const {kind,arrive,depart=0,hold,home,impact}=plan;
  const targetCenter=targets.length?center(targets):source;
  const sign=source.side==='party'?1:-1;
  const front=targets.reduce((nearest,s)=>Math.max(nearest,sign*s.x+s.w*.45),sign*targetCenter.x);
  const reach=source.size*(kind==='lunge'?.12:kind==='spin'?.21:.27);
  let destination={x:sign*front+sign*reach,y:targetCenter.y};
  if(kind==='enemy-charge'){
    destination={x:source.x+(destination.x-source.x)*.82,y:source.y+(targetCenter.y-source.y)*.6};
  }
  if(reduced&&kind.startsWith('enemy-')){
    destination={x:source.x+(destination.x-source.x)*.28,y:source.y};
  }
  if(ground)destination={x:Math.max(ground.left,Math.min(ground.right,destination.x)),
    y:Math.max(ground.top,Math.min(ground.bottom,destination.y))};
  // Visit distinct target-relative waypoints for the physical ultimate.
  const tour=kind==='storm'?targets.map((s,i)=>({
    x:s.x+(i%2===0?1:-1)*(s.w*.38+source.size*.12),
    y:s.y+(i%2===0?1:-1)*source.size*.09,
  })):[];

  function position(at) {
    if(stationary||!arrive||at>=home||!targets.length)return {x:source.x,y:source.y};
    if(at<=depart) {
      const anticipation=!reduced&&kind.startsWith('enemy-')?Math.sin(at/depart*Math.PI)*(-sign)*source.size*.10:0;
      return {x:source.x-anticipation,y:source.y};
    }
    if(at<arrive)return mix(source,destination,clamp((at-depart)/(arrive-depart)));
    if(at<impact&&tour.length){
      const route=[destination,...tour,destination];
      const q=clamp((at-arrive)/(impact-arrive))*(route.length-1), i=Math.floor(q);
      return mix(route[i],route[Math.min(i+1,route.length-1)],q-i);
    }
    if(at<=hold)return destination;
    return mix(destination,source,clamp((at-hold)/(home-hold)));
  }

  const p=position(t);
  let key=plan.poses.find(pose=>t<pose.until)?.key;
  let flip=false, squash=1;
  const angle=kind==='spin'&&t>=arrive&&t<impact?(t-arrive)/(impact-arrive)*Math.PI*6:null;
  if(angle!==null&&!reduced){flip=Math.cos(angle)<0;squash=.15+.85*Math.abs(Math.cos(angle));}
  if(t>=arrive&&t<impact&&tour.length){
    flip=position(t+25).x>p.x;
    key=flip?'heavy':'slash';
  }
  moves.set(source.id,{...p,key,flip,squash});
  // The cost is already reflected in the launch snapshot. Keep the
  // assisting caster in the cast pose through the heal's impact.
  const assistant=lookup.get(action.assistedBy);
  if(assistant&&t<assistedCastEnd(plan))moves.set(assistant.id,{x:assistant.x,y:assistant.y,key:'cast'});
  if(kind==='radiant'&&halo&&t<depart)moves.set('halo',{x:halo.x,y:halo.y,key:'cast'});
  return {
    moves,source,targets,position,angle,
    origin:aim(source),aim:targets.map(aim),
    transfer:halo?{from:aim(halo),to:sword(source,source,true)}:null,
    blade:sword(p,source,key==='powerReady'||key==='raise'),
    cameraX:!reduced&&frame.contact&&t-impact<210 ? (plan.shake??0)*Math.sin((t-impact)*.083)*(1-(t-impact)/210):0,
    ghosts:kind==='storm'&&t>arrive&&t<impact&&!reduced?[165,105,55].map(age=>position(t-age)):[],
  };
}

// All movement and result placement use the same slot IDs. A source art
// fallback replaces only the pose, keeping its timing and foot anchor.
export function lyraPose(key,standalone) {
  if(standalone[key])return {image:standalone[key],key};
  return {key:{powerReady:'heavy',powerStrike:'slash'}[key]??key};
}
