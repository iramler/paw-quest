import {weakEncounter} from './weak-encounters.js';
import {deriveStats,damage,heal,awardXp,cumulativeXp,levelUpResources} from './calculations.js';
import {restorationReason,restoreHealth} from './restoration.js';
import {gauntAction,angelWibble,gauntOutcome} from './gaunt.js';
import {createXpParticipation,countConsciousRound,battleXpForActor} from './individual-xp.js';
const alive=xs=>xs.filter(x=>x.hp>0);
const restorativeTargets=(actors,skill)=>skill.revive===undefined?alive(actors):actors.filter(actor=>!restorationReason(actor,skill));
export const effectiveStat=(actor,stat)=>actor.stats[stat]*(1+(actor.modifiers?.[stat]?.fraction??0))*(stat==='def'?(actor.defendMultiplier??1):1);
export function applyModifier(actor,stat,fraction,round,duration){
 actor.modifiers??={};
 const old=actor.modifiers[stat];
 if(!old||Math.abs(fraction)>=Math.abs(old.fraction))actor.modifiers[stat]={fraction,expires:round+duration-1};
 else if(old.fraction===fraction)old.expires=round+duration-1;
}
export function chooseEnemyAction(actor,opponents,data,rng){
 const eligible=Object.entries(data.enemies[actor.definition].ai).filter(([id,w])=>{
  const s=data.skills[id];return w>0&&actor.mp>=s.mp&&(!actor.entangled||!s.physical)&&(!s.status||alive(opponents).some(t=>!t.entangled));
 });
 if(!eligible.length)return null;
 let roll=eligible.length===1?0:rng()*eligible.reduce((sum,[,w])=>sum+w,0);
 let id=eligible.at(-1)[0];for(const [key,w] of eligible){if(roll<w){id=key;break;}roll-=w;}
 const s=data.skills[id],targets=alive(opponents).filter(t=>!s.status||!t.entangled);
 return {skill:id,target:s.target==='enemy'?targets[Math.floor(rng()*targets.length)].id:undefined};
}
function clearEffects(a){delete a.entangled;delete a.modifiers;delete a.defendMultiplier;}

export function startPartyBattle(data,heroes,enemies,{difficulty='normal',scripted=false,allowFlee=false,radiantUnlocked=false,bossStory=false,encounterKind='regular',xpEligible=true,xpParticipation='rounds'}={}){
 if(!Object.hasOwn(data.balance.flee,difficulty))throw new RangeError('Invalid difficulty');
 if(!heroes.length||heroes.length>5||!enemies.length||enemies.length>6||new Set(heroes.map(h=>h.id)).size!==heroes.length) throw new RangeError('Invalid group');
 const party=heroes.map(({id,level=1,xp=cumulativeXp(level,data.balance),bonuses={},hp,mp})=>{
  const def=data.characters[id];if(!def)throw new Error('Unknown hero');
  const stats=deriveStats(def,level,data.balance,bonuses,data.characters);
  return {id,definition:id,name:def.name,level,xp,bonuses,stats,hp:hp??stats.hp,mp:mp??stats.mp};
 });
 const boss=enemies.includes('gaunt')||enemies.includes('angel');
 if(boss&&(enemies.length!==2||!enemies.includes('gaunt')||!enemies.includes('angel')||!party.some(a=>a.id==='lyra')||!party.some(a=>a.id==='halo')))throw new Error('Gaunt requires Lyra, Halo and Angel');
 const counts=new Map(),seen=new Map();
 for(const id of enemies)counts.set(id,(counts.get(id)??0)+1);
 const foes=enemies.map((id,i)=>{
  const def=data.enemies[id];if(!def)throw new Error('Unsupported enemy');
  const ordinal=seen.get(id)??0;seen.set(id,ordinal+1);
  const name=(bossStory&&id==='angel'?'Captive Wibble':def.name)+(counts.get(id)>1?' '+String.fromCharCode(65+ordinal):'');
  return {id:'enemy_'+i,definition:id,name,stats:{...def.stats},hp:def.stats.hp,mp:def.stats.mp,criticalImmune:def.criticalImmune??false};
 });
 const individualXp=data.balance.individualXp===true?createXpParticipation(party,{
  boss,encounterKind,xpEligible:xpEligible&&!enemies.some(id=>data.enemies[id].xpEligible===false),
  xpParticipation,
 }):null;
 const letGo=data.balance.xmas05&&individualXp?.eligible&&!scripted&&!boss&&encounterKind==='regular'&&weakEncounter(party,enemies,data).letGo;
 return {...(letGo?{letGo:true}:{}),...(individualXp?{individualXp}:{}),party,foes,round:0,outcome:'active',log:boss?(bossStory?['Free the captive Wibble.']:['Protect Angel! Defeat Gaunt without knocking Angel out.']):[],difficulty,scripted:scripted||boss,...(allowFlee&&!boss?{allowFlee:true}:{}),fleeAttempts:0,boss,...(bossStory?{bossStory:true}:{}),radiantUnlocked:!boss&&radiantUnlocked};
}
export function availableSkills(actor,data){
 return ['attack','defend',...data.characters[actor.definition].skills].filter(id=>{const s=data.skills[id];return actor.level>=(s.level??1)&&actor.mp>=s.mp;});
}
export const canWait = actor => actor?.hp>0 && !!actor.entangled;

export function radiantRestrictions(state,data) {
 const combo=data.combos?.radiant_blade;
 if(!combo||!state.radiantUnlocked||state.outcome!=='active')return ['Radiant Blade is unavailable'];
 return combo.participants.flatMap(id=>{
  const member=state.party.find(actor=>actor.id===id);
  const name=data.characters[id].name;
  if(!member)return [name+' is not in the party'];
  return [...(!member.hp?[name+' is knocked out']:[]),...(member.mp<combo.mpEach?[name+' needs '+combo.mpEach+' MP']:[]),
   ...(id==='lyra'&&member.entangled?['Lyra is Entangled']:[])];
 });
}
export const canRadiant=(state,data)=>radiantRestrictions(state,data).length===0;
export const canFlee=state=>!state.boss&&(!state.scripted||state.allowFlee===true);
export function fleeChance(state,data){
 if(!canFlee(state)||state.outcome!=='active')return 0;
 const rates=data.balance.flee[state.difficulty??'normal'];return rates[Math.min(state.fleeAttempts??0,rates.length-1)];
}
export function attemptFlee(previous,data,rng,events){
 if(previous.outcome!=='active'||!canFlee(previous))throw new Error('Cannot flee');
 const state=structuredClone(previous),chance=fleeChance(state,data);
 state.fleeAttempts=(state.fleeAttempts??0)+1;
 if(chance===1||rng()<chance){
  state.outcome='fled';state.log.push('The party escapes!');
  for(const a of state.party){if(!a.hp)a.hp=1;}
  for(const a of [...state.party,...state.foes])clearEffects(a);
  return state;
 }
 state.log.push('Escape failed! The enemies attack.');
 return resolveRound(state,[],data,rng,true,events);
}
export function resolvePartyRound(previous,commands,data,rng,events){return resolveRound(previous,commands,data,rng,false,events);}
function resolveRound(previous,commands,data,rng,forfeit,events){
 if(previous.outcome!=='active')return previous;
 const {balance,skills}=data;
 const joint=commands.filter(command=>command.skill==='radiant_blade');
 const combo=joint[0];
 if(joint.length>1||combo&&(!canRadiant(previous,data)||!alive(previous.foes).some(a=>a.id===combo.target)||
    (combo.actor!==undefined&&!data.combos.radiant_blade.participants.includes(combo.actor))))throw new Error('Unavailable combo or target');
 const participants=combo?data.combos.radiant_blade.participants:[];
 const individual=commands.filter(command=>command!==combo);
 const active=forfeit?[]:alive(previous.party).filter(actor=>!participants.includes(actor.id));
 if(individual.length!==active.length||new Set(individual.map(c=>c.actor)).size!==active.length)throw new Error('Choose one action per conscious hero');
 for(const c of individual){
  const actor=active.find(a=>a.id===c.actor);
  if(c.skill==='wait'){
   if(!canWait(actor)||c.target!==undefined)throw new Error('Wait requires a conscious, Entangled hero and no target');
   continue;
  }
  if(!actor||!availableSkills(actor,data).includes(c.skill))throw new Error('Unavailable action');
  const skill=skills[c.skill],target=skill.target;
  if(target==='enemy'||target==='ally'){
   const group=target==='enemy'?alive(previous.foes):restorativeTargets(previous.party,skill);
   if(!group.some(a=>a.id===c.target))throw new Error('Invalid target');
  }
 }
 const state=structuredClone(previous);countConsciousRound(state);state.round++;state.log.push('Round '+state.round);
 // Record the state at each cue while it is still available. The resolver
 // remains authoritative and returns the completed round independently.
 const cue=events ? (event)=>events.push({...event,logLength:state.log.length,state:structuredClone({
  party:state.party,foes:state.foes,round:state.round,outcome:state.outcome,
 })}) : undefined;
 const individualActors=active.map(member=>state.party.find(actor=>actor.id===member.id));
 for(const a of individualActors){
  const command=commands.find(c=>c.actor===a.id);
  if(command.skill==='defend'&&!a.entangled){
   a.defendMultiplier=skills.defend.defenseMultiplier;
   delete a.entangled;
   cue?.({type:'action',actor:a.id,skill:'defend'});
   state.log.push(a.name+' defends (double effective DEF).');
  }
 }
 const order=[...individualActors.filter(a=>!a.defendMultiplier).map(a=>({a,hero:true})),...alive(state.foes).map(a=>({a,hero:false}))];
 if(combo){const participants=state.party.filter(a=>data.combos.radiant_blade.participants.includes(a.id));order.push({a:participants.reduce((a,b)=>effectiveStat(a,'spd')<=effectiveStat(b,'spd')?a:b),hero:true,combo:true});}
 // Fisher-Yates before stable speed sort gives uniform tie ordering.
 for(let i=order.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 order.sort((a,b)=>effectiveStat(b.a,'spd')-effectiveStat(a.a,'spd'));
 for(const {a,hero,combo:joint} of order){
  if(!alive(state.party).length||!alive(state.foes).length)break;
  if(state.boss&&state.foes.some(f=>f.definition==='gaunt'&&!f.hp))break;
  if(joint){
   const def=data.combos.radiant_blade,participants=def.participants.map(id=>state.party.find(p=>p.id===id));
   const blocked=participants.some(p=>!p.hp||p.mp<def.mpEach)||participants[0].entangled;
   for(const p of participants)delete p.entangled;
   if(blocked){state.log.push('Radiant Blade is interrupted!');cue?.({type:'action',actor:'lyra',skill:'wait',interrupted:true,narration:'Radiant Blade is interrupted!'});continue;}
   const target=alive(state.foes).find(f=>f.id===combo.target)??alive(state.foes)[0];
   for(const p of participants)p.mp-=def.mpEach;
   const narration='Lyra and Halo unleash Radiant Blade!';
   cue?.({type:'action',actor:'lyra',skill:'radiant_blade',targets:[target.id],narration});
   state.log.push(narration);
   let total=0,crits=0;participants.forEach((p,i)=>{const hit=damage(effectiveStat(p,'atk'),effectiveStat(target,'def'),def.multipliers[i],balance,rng,target.criticalImmune);total+=hit.amount;crits+=Number(hit.critical);});
   target.hp=Math.max(0,target.hp-total);state.log.push(target.name+' takes '+total+' damage'+(crits?' ('+crits+' critical hit'+(crits===1?'':'s')+'!)':'.'));
   if(!target.hp){clearEffects(target);state.log.push(target.name+' is knocked out!');}
   for(const p of alive(state.party)){const before=p.hp;p.hp=heal(p.hp,p.stats.hp,def.heal);state.log.push(p.name+' recovers '+(p.hp-before)+' HP.');}
   cue?.({type:'impact',damage:[{type:'damage',actor:target.id,amount:total,critical:crits>0}]});
   continue;
  }
  if(!a.hp)continue;
  if(state.boss&&a.definition==='angel'){angelWibble(a,state,cue);continue;}
  const allies=hero?state.party:state.foes, opponents=hero?state.foes:state.party;
  const c=hero?commands.find(c=>c.actor===a.id):(state.boss&&a.definition==='gaunt'?gauntAction(a,state,data,rng,cue):chooseEnemyAction(a,opponents,data,rng));
  if(state.boss&&a.definition==='gaunt'&&!c)continue;
  const restrained=!!a.entangled;
  const waiting=c?.skill==='wait';
  if(waiting){
   const narration=a.name+(restrained?' struggles against the entangling vines.':' waits.');
   state.log.push(narration);
   cue?.({type:'action',actor:a.id,skill:'wait',narration});
  }
  // Tangled Vines expires on this action opportunity regardless of command.
  if(restrained)delete a.entangled;
  if(waiting){
   if(restrained){
    state.log.push(a.name+' breaks free from the vines!');
    cue?.({type:'impact'});
   }
   continue;
  }
  if(!c&&!restrained){throw new Error('Missing action for '+a.name);}
  if(!c||(restrained&&skills[c.skill].physical)){
   const action=c?.skill;
   state.log.push(action==='defend'?a.name+' is too tangled to defend!':!action||action==='attack'?a.name+' struggles against the vines and cannot attack!':a.name+' cannot use '+action.split('_').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ')+' while tangled in vines!');
   state.log.push(a.name+' breaks free from the vines!');
   cue?.({type:'state',reason:state.log.at(-2)+' '+state.log.at(-1)});continue;
  }
  if(restrained)state.log.push(a.name+' breaks free from the vines!');
  const s=skills[c.skill];let targets;
  if(s.target==='enemy')targets=[alive(opponents).find(t=>t.id===c.target)??alive(opponents)[0]];
  if(s.target==='enemies')targets=alive(opponents);
  if(s.target==='ally')targets=restorativeTargets(allies,s).filter(t=>t.id===c.target);
  if(s.target==='allies')targets=restorativeTargets(allies,s);
  if(s.target==='self')targets=[a];
  if(!targets?.length){
   state.log.push(a.name+' has no valid target.');
   cue?.({type:'state',reason:state.log.at(-1)});continue;
  }
  a.mp-=c.free?0:s.mp;
  cue?.({type:'action',actor:a.id,skill:c.skill,targets:targets.map(target=>target.id)});
  const hits=cue ? [] : null;
  state.log.push(a.name+' uses '+c.skill.replace(/^(lyra|halo)_/,'').replaceAll('_',' ')+'.');
  for(const t of targets){
   if(s.multiplier!==undefined){const hit=damage(effectiveStat(a,'atk'),effectiveStat(t,'def'),s.multiplier,balance,rng,t.criticalImmune);const prior=t.hp;let shown=hit.amount;t.hp=Math.max(0,t.hp-hit.amount);
   if(state.bossStory&&t.definition==='gaunt'&&!t.hp&&!state.frantic){
    t.hp=1;state.franticPending=true;shown=prior-1;
   }
   if(state.bossStory&&t.definition==='gaunt'&&!t.hp)t.collapsed=true;
   hits?.push({type:'damage',actor:t.id,amount:shown,critical:hit.critical});state.log.push(t.name+' takes '+shown+' damage'+(hit.critical?' (critical!)':'.'));if(!t.hp){clearEffects(t);state.log.push(t.name+' is knocked out!');}}
   if(s.status==='entangled'&&t.hp>0){t.entangled=true;state.log.push(t.name+' becomes tangled in vines!');}
   if(s.heal!==undefined||s.revive!==undefined){const before=t.hp;t.hp=restoreHealth(t,s);state.log.push(t.name+(before?' recovers ':' revives with ')+(t.hp-before)+' HP.');}
  }
  const bossKnockout=state.boss&&state.foes.some(f=>!f.hp);
  if(!bossKnockout)for(const [stat,fraction] of Object.entries(s.selfModifiers??{})){applyModifier(a,stat,fraction,state.round,balance.modifierRounds);state.log.push(a.name+' '+stat.toUpperCase()+' modifier '+(fraction*100)+'%.');}
  if(hits?.length||s.heal!==undefined||s.revive!==undefined||s.status||s.selfModifiers)cue?.({type:'impact',damage:hits});
  if(bossKnockout)break;
 }
 for(const a of state.party)delete a.defendMultiplier;
 for(const a of [...state.party,...state.foes])for(const [stat,m] of Object.entries(a.modifiers??{}))if(m.expires<=state.round)delete a.modifiers[stat];
 const bossResult=state.boss?gauntOutcome(state,cue):null;
 if(bossResult==='defeat'||!alive(state.party).length){state.outcome='defeat';state.log.push('Defeat.');}
 else if(bossResult==='victory'||!alive(state.foes).length){
  if(state.bossStory){
   state.outcome='awakening';
   for(const actor of state.party){
    if(actor.hp)continue;
    actor.hp=1;
    state.log.push(actor.name+' rises with 1 HP.');
   }
   cue?.({type:'dialogue',scene:'awakening'});
  }else awardBattleVictory(state,data);
 }
 if(state.boss&&!state.bossStory&&state.outcome==='victory'){state.radiantUnlocked=true;state.log.push('Halo’s light flows into Lyra’s blade. Gaunt is purified! Radiant Blade unlocked.');}
 if(state.outcome!=='active')for(const a of [...state.party,...state.foes])clearEffects(a);
 return state;
}

export function letGo(previous,data){
 if(previous.outcome!=='active'||!previous.letGo||previous.boss||previous.scripted||
    !previous.individualXp?.eligible||!weakEncounter(previous.party,previous.foes.map(foe=>foe.definition),data).letGo){
   throw new Error('Cannot let this group go');
 }
 const state=structuredClone(previous);
 state.outcome='released';
 state.log.push('The enemies leave peacefully.');
 for(const actor of [...state.party,...state.foes])clearEffects(actor);
 for(const actor of state.party)applyReward(state,actor,1,data);
 return state;
}

function awardBattleVictory(state,data){
 state.outcome='victory';
 const xp=state.individualXp?0:state.foes.reduce((sum,f)=>sum+data.enemies[f.definition].xp,0);
 if(state.individualXp) state.log.push('Victory!');
 else state.log.push('Victory! Each hero earns '+xp+' XP.');
 for(const actor of state.party){
  const reward=state.individualXp?battleXpForActor(state,actor,data):xp;
  applyReward(state,actor,reward,data);
 }
}

function applyReward(state,actor,reward,data){
  const {balance}=data;
  const progress=awardXp(actor,reward,balance);
  if(state.individualXp)state.log.push(actor.name+' earns '+(progress.xp-actor.xp)+' XP.');
  if(progress.leveledUp){
   Object.assign(actor,levelUpResources(actor,data.characters[actor.definition],progress.level,balance,state.difficulty,data.characters));
   state.log.push(actor.name+' reaches level '+progress.level+'.');
  }else if(!actor.hp){
   actor.hp=1;
   state.log.push(actor.name+' recovers to 1 HP.');
  }
  actor.level=progress.level;
  actor.xp=progress.xp;
}

export function awakenRadiantBlade(previous,data,events){
 if(!previous.bossStory||previous.outcome!=='awakening')return previous;
 const state=structuredClone(previous);
 const gaunt=state.foes.find(actor=>actor.definition==='gaunt');
 const cue=event=>events?.push({...event,logLength:state.log.length,state:structuredClone({
  party:state.party,foes:state.foes,round:state.round,outcome:state.outcome,
 })});
 cue({type:'action',actor:'lyra',skill:'radiant_blade',cinematic:true,targets:[gaunt.id]});
 gaunt.purified=true;
 state.log.push('The Radiant Blade purifies Gaunt. Radiant Blade learned!');
 cue({type:'impact'});
 cue({type:'dialogue',scene:'learned'});
 awardBattleVictory(state,data);
 state.radiantUnlocked=true;
 return state;
}
