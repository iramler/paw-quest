// Workshop v5 cue recipes. Contact, projectile release and restoration point
// to animation-plan beats so a future timing adjustment moves both channels.
const cue=(at,sound,...args)=>({at,sound,args});
const contact=(sound,...args)=>cue('impact',sound,...args);

export const abilitySounds={
  sword:[cue(80,'step'),cue(260,'step'),cue(530,'sweep',.65,.19),cue(880,'sweep',.85,.19),contact('smash',.72)],
  sweep:[cue(100,'step'),cue(300,'step'),cue(860,'sweep',1.15,.48),contact('smash',.95)],
  power:[cue(25,'momentum',.89),...([180,390,640].map(t=>cue(t,'step'))),cue(780,'sweep',1.35,.24),
    contact('smash',1.55),cue(1500,'step')],
  spin:[cue(100,'step'),...([420,930,1430,1920].map((t,i)=>cue(t,'sweep',.8+i*.13,.42))),contact('smash',1.2)],
  storm:[cue(100,'step'),cue(420,'stormBed'),cue(2420,'texture',1.13,500,2100,.38,1.02,.55),
    ...[850,1400,1950,2500,3050].flatMap((t,i)=>[cue(t-130,'sweep',.75+i*.06,.2),cue(t,'smash',.43+i*.04)]),
    cue(3120,'momentum',.43,1.25),cue(3300,'sweep',1.55,.45),cue(3300,'texture',.35,900,5600,.28,.22),
    contact('smash',1.7),contact('texture',.09,4600,900,.42,.002),contact('texture',.65,450,75,.38,.008),
    contact('tone',105,33,.48,.22),contact('texture',.85,1700,90,.48,.005,.55),
    contact('texture',.12,6500,1100,.34,.002)],
  lunge:[cue(350,'texture',.45,350,1400,.13,.15,.7),contact('bounce')],
  projectile:[cue(220,'swell',.86,1),cue(720,'texture',.35,180,900,.16,.29),
    cue('release','magicLaunch',.9),contact('magicImpact',.9)],
  burst:[cue(220,'swell',1.05,1.35),cue(700,'momentum',.58,.7),
    cue('release','magicLaunch',1.25),contact('magicImpact',1.35)],
  radiant:[cue(30,'swell',.91,1.35),cue(720,'magicLaunch',.7),cue(1010,'momentum',.66,1.25),
    cue(1120,'step'),cue(1370,'step'),cue(1480,'sweep',1.5,.28),contact('smash',1.75),
    contact('explosion'),cue('restore','waters',.85,.95)],
};

export const eventLabels={
  nav:'Navigation',confirm:'Confirm',invalid:'Unavailable',back:'Cancel',round:'Begin round',
  defend:'Defend stance',guard:'Blocked hit',critical:'Critical hit',miss:'Miss',
  enemyKO:'Enemy defeated',allyKO:'Party member KO',entangle:'Entangle',sleep:'Sleep',
  mute:'Mute',paralyze:'Paralyze',atkUp:'Attack increase',defUp:'Defense increase',
  debuff:'Stat reduction',clear:'Status removal',
};
export const representativeEvents=['nav','nav','confirm','round','defend','guard','critical','entangle','enemyKO'];

function restorativeCues(plan) {
  const {kind,strength}=plan;
  const w=strength===2?1.3:1, wave=kind==='wave';
  if(kind==='restore'||wave){
    return [cue(350,'swell',wave?1.15:1.25,w*.75),contact('waters',w*(wave?1.12:1),wave?1.25:1.05)];
  }
  const miracle=kind==='miracle', d=miracle?1.65:1.4;
  return [{...cue(320,'swell',1.85,w),prepareChoir:d},cue(1650,'texture',.58,180,1200,.22*w,.49),contact('angelChoir',w,d),
    ...(miracle?[contact('waters',w*.65,d)]:[])];
}

// The same choir and water layer used at Miracle's impact, without combat charge-up.
export const miracleImpact=restorativeCues({kind:'miracle',strength:2}).filter(cue=>cue.at==='impact');

export function abilityAudio(plan,impact) {
  const list=abilitySounds[plan.kind]??(['restore','wave','revive','miracle'].includes(plan.kind)?restorativeCues(plan):[]);
  return list.filter(c=>impact||c.at!=='impact'&&c.at!=='restore')
    .map(c=>({...c,at:typeof c.at==='string'?plan[c.at]:c.at}))
    .filter(c=>Number.isFinite(c.at));
}

const actors=s=>[...s.party,...s.foes];
export function battleEvents(before,after,damage=[]) {
  const events=new Set();
  const prior=new Map(actors(before).map(a=>[a.id,a]));
  for(const actor of actors(after)){
    const old=prior.get(actor.id);
    if(!old)continue;
    if(old.hp>0&&actor.hp===0)events.add(after.party.includes(actor)?'allyKO':'enemyKO');
    if(!actor.hp)continue;
    for(const [status,event] of [['entangled','entangle'],['sleep','sleep'],['mute','mute'],['paralyze','paralyze']]){
      if(actor[status]&&!old[status])events.add(event);
      if(!actor[status]&&old[status])events.add('clear');
    }
    for(const name of Object.keys({...old.modifiers,...actor.modifiers})){
      const a=old.modifiers?.[name],b=actor.modifiers?.[name];
      if(a&&!b)events.add('clear');
      if(b && b.fraction!==(a?.fraction??0)){
        if(b.fraction<0)events.add('debuff');
        else if(name==='atk')events.add('atkUp');
        else if(name==='def')events.add('defUp');
      }
    }
  }
  if(damage.some(hit=>hit.critical))events.add('critical');
  if(damage.some(hit=>hit.type==='miss'))events.add('miss');
  if(damage.some(hit=>hit.amount>0&&prior.get(hit.actor)?.defendMultiplier>1))events.add('guard');
  return [...events];
}

// Cue dispatch is owned by playback progression. Sound never looks at the
// resolver's final state or schedules future ability-level callbacks.
export function createBattleSound(synth) {
  const last=new Map();
  return {
    cue(c,speed){
      if(c.kind==='action'){synth.stop('action');synth.stop('bed');}
      if(!c.sound&&!c.event)return;
      const channel=c.sound==='stormBed'?'bed':'action';
      const seconds=Math.max(.12,(c.end-c.time)/1000/speed);
      synth.play(c,{channel,seconds,gain:c.event==='critical'?.55:1});
    },
    menu(event,now=performance.now()){
      if(now-(last.get(event)??-Infinity)<85)return;
      last.set(event,now);
      synth.play({event},{channel:'menu'});
    },
    audition(event){return synth.play({event},{channel:'audition'});},
    cancelAction(){synth.stop('action');synth.stop('bed');},
    stop(){synth.stop();},
    resumeBed(frame,speed){
      if(frame?.plan?.kind!=='storm'||frame.t<420||frame.t>=3520)return;
      synth.play({sound:'stormBed',args:[(frame.t-420)/1000]},
        {channel:'bed',seconds:(3520-frame.t)/1000/speed});
    },
  };
}
