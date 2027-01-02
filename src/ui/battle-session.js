import {letGo,awakenRadiantBlade,canFlee,canWait, attemptFlee, fleeChance, radiantRestrictions, resolvePartyRound} from '../engine/party-battle.js';
import {restorationReason} from '../engine/restoration.js';
import {createChoreographedPlayback, animationClock} from './battle-animation.js';

export const titleCase = id => id.replace(/^(lyra|halo)_/,'').split('_')
  .map(word=>word.charAt(0).toUpperCase()+word.slice(1)).join(' ');

const descriptions={
  sweeping_slash:'Strike all enemies',power_slash:'Deliver a powerful overhead strike',
  holy_light:'Strike one enemy with light',healing_wave:'Restore 30% max HP to all conscious allies',
  radiant_blade:'Strike one enemy together and restore 10% max HP to the party',
};
export function specialDescription(id,skill) {
  return skill?.description??descriptions[id]??(skill?.revive!==undefined ? 'Revive a fallen ally' :
    skill?.heal!==undefined ? 'Restore '+Math.round(skill.heal*100)+'% max HP' :
    skill?.target==='enemies' ? 'Strike all enemies' : 'Strike one enemy');
}

const commandPhases=new Set(['command','special','target','group','decision','warning','review','awakening','awakeningChoice']);

export function createBattleSession({data,battle,rng,remembered={},remember=()=>{},historyOffset=0,announce=false,resume,chapter1=false,quickQueue=false,readable=false,notifications=()=>'standard'}) {
  let state=battle, clock, frame, active, phase, choice, origin, pending, revising=false;
  let error='', logLength=state.log.length;
  const observed=new Map();
  const queue=new Map();
  const living=()=>state.party.filter(actor=>actor.hp>0);
  const current=()=>living().find(actor=>actor.id===active);
  const actions=()=>[...new Set(living().map(actor=>queue.get(actor.id)).filter(Boolean))];
  const skill=id=>data.skills[id]??data.combos?.[id];
  const groupTarget=id=>['allies','enemies'].includes(skill(id)?.target);
  const participants=(id,actor)=>data.combos?.[id]?.participants??[actor];

  function next() {
    active=living().find(actor=>!queue.has(actor.id))?.id;
    phase=active?'command':'review';
    choice=pending=null;
    revising=false;
    error='';
  }
  function targets(id=choice) {
    const selected=skill(id), kind=selected?.target;
    if (kind==='self') return [current()];
    const group=kind?.startsWith('enem')?state.foes:state.party;
    return group.filter(actor=>selected?.revive!==undefined ? !restorationReason(actor,selected) : actor.hp>0);
  }
  function blocked(id) {
    const actor=current();
    if (!actor) return 'This hero cannot act';
    if (id==='wait') return canWait(actor)?'':'Wait is available while Entangled';
    if (id==='let_go') return state.letGo?'':'Not eligible';
    if (id==='flee') return canFlee(state)?'':'Scripted encounters cannot be fled';
    if (id==='radiant_blade') return radiantRestrictions(state,data).join(' · ');
    if (actor.entangled && skill(id).physical) return 'Entangled';
    if (actor.mp<skill(id).mp) return 'Insufficient MP';
    if (skill(id).revive!==undefined && !targets(id).length) return 'No eligible recipients';
    return '';
  }
  function specials() {
    const actor=current();
    if (!actor) return [];
    const ids=data.characters[actor.definition].skills.filter(id=>actor.level>=(skill(id).level??1));
    if (state.radiantUnlocked && participants('radiant_blade').includes(actor.id)) ids.push('radiant_blade');
    return ids;
  }
  function replace(action) {
    const ids=participants(action.skill,action.actor);
    const replaced=new Set(ids.map(id=>queue.get(id)).filter(Boolean));
    for (const [id,old] of queue) if (replaced.has(old)) queue.delete(id);
    for (const id of ids) queue.set(id,action);
    if (origin==='special') {
      remembered={...remembered,[action.actor]:action.skill};
      remember(action.actor,action.skill);
    }
    next();
  }
  function beginSelection() {
    phase=groupTarget(choice)?'group':'target';
    if(!quickQueue)return;
    const eligible=targets();
    if(phase==='group'&&eligible.length)replace({actor:active,skill:choice});
    else if(eligible.length===1)target(eligible[0].id);
  }
  function select(id,from='command') {
    if (phase!==from||from==='special'&&!specials().includes(id)||blocked(id)) return;
    error='';
    origin=from;
    choice=id;
    if (id==='flee'||id==='let_go') {
      pending={actor:active,skill:id};
      phase='decision';
    } else if (id==='defend'||id==='wait') replace({actor:active,skill:id});
    else if (data.combos?.[id]&&participants(id,active).some(member=>queue.has(member)&&member!==active&&queue.get(member)!==queue.get(active))) {
      pending={actor:active,skill:id};
      phase='warning';
    } else beginSelection();
  }
  function target(id) {
    if (phase!=='target'||!targets().some(actor=>actor.id===id)) return;
    replace({actor:active,skill:choice,target:id});
  }
  function perform(commands,flee,awakening=false) {
    const before=state, events=[];
    try {
      const resolved=awakening?awakenRadiantBlade(before,data,events):
        flee&&commands[0].skill==='let_go'?letGo(before,data):
        flee?attemptFlee(before,data,rng,events):resolvePartyRound(before,commands,data,rng,events);
      if(resolved.outcome==='released')events.push({type:'state',state:resolved,logLength:resolved.log.length});
      // A failed escape can itself end in defeat. Hold the explanation
      // before any hostile actions, regardless of the round's outcome.
      if(readable&&flee&&resolved.fleeAttempts>(before.fleeAttempts??0)&&resolved.outcome!=='fled'){
        events.unshift({type:'state',state:before,reason:resolved.log[before.log.length],logLength:before.log.length+1});
      }
      const playback=createChoreographedPlayback(before,events,{chapter1,readable,resolved,notifications:notifications()});
      clock=animationClock(playback,announce);
      if(resolved.log[before.log.length]==='Round '+resolved.round)logLength=before.log.length+1;
      frame=announce?{state:before,feedback:[],logLength}:clock.advance(0,1,true);
      state=resolved;
      error='';
      phase='playback';
    } catch (cause) {
      error='Round could not resolve. '+cause.message+'. Revise a command.';
    }
  }
  const primaryCommand=actor=>canWait(actor)?'wait':'attack';
  function autoAttack(){
    if(phase!=='command'||queue.size||state.bossStory)return;
    const target=state.foes.find(foe=>foe.hp>0)?.id;
    if(!target)return;
    const commands=living().map(actor=>{
      const skill=primaryCommand(actor);
      return {actor:actor.id,skill,...(skill==='attack'?{target}:{})};
    });
    if(!quickQueue)return perform(commands,false);
    for(const action of commands)queue.set(action.actor,action);
    next();
  }
  function observe(action) {
    const enemy=action&&state.foes.find(foe=>foe.id===action.actor);
    if (enemy) {
      const skills=observed.get(enemy.definition)??new Set();
      skills.add(action.skill);
      observed.set(enemy.definition,skills);
    }
  }
  next();
  if(resume){
    ({active,phase,choice,origin,pending,revising}=resume);
    for(const action of resume.actions){
      for(const id of participants(action.skill,action.actor))queue.set(id,action);
    }
    for(const [id,skills] of resume.observed)observed.set(id,new Set(skills));
  }
  return {
    get state(){return state;},
    get quickQueue(){return quickQueue;},
    get visible(){return frame?.state??state;},
    get frame(){return frame;},
    get active(){return active;},
    get error(){return error;},
    get primaryCommand(){return quickQueue?primaryCommand(current()):'attack';},
    get defenseCommand(){return !quickQueue&&canWait(current())?'wait':'defend';},
    get phase(){return phase;},
    get canSuspend(){return commandPhases.has(phase);},
    snapshot(){
      if(!this.canSuspend)throw new Error('Wait for the next command before suspending.');
      return {battle:state,rngState:rng.snapshot(),selection:{
        active,phase,choice,origin,pending,revising,actions:actions(),observed:[...observed].map(([id,skills])=>[id,[...skills]]),
      }};
    },
    get announcement(){return clock?.announcement;},
    get dialogue(){return clock?.dialogue;},
    get autoAvailable(){return phase==='command'&&!queue.size&&!state.bossStory;},
    autoAttack,
    openAwakening(){if(phase==='awakening')phase='awakeningChoice';},
    acknowledge(){clock?.acknowledge();},
    get choice(){return choice;},
    get multiTarget(){return groupTarget(choice);},
    get pending(){return pending;},
    get chanceToFlee(){return fleeChance(state,data);},
    get lastSpecial(){return remembered[active];},
    get history(){return state.log.slice(historyOffset,Math.max(logLength,frame?.logLength??0));},
    observedSkills(actor){return [...(observed.get(actor.definition)??[])];},
    actions, targets, blocked, specials, select, target,
    queued:id=>queue.get(id),
    openSpecial(){if(phase==='command')phase='special';},
    choose(actor) {
      if (!['command','special','review'].includes(phase)||!living().some(hero=>hero.id===actor)) return;
      error='';
      revising=phase==='review'||revising;
      active=actor;
      phase='command';
    },
    back() {
      error='';
      if (phase==='awakeningChoice')phase='awakening';
      else if (phase==='decision') {phase='command';pending=choice=null;}
      else if (phase==='warning'||phase==='target'||phase==='group') phase=origin;
      else if (phase==='special') phase='command';
      else if (phase==='command' && (revising || queue.has(active))) next();
      else if (phase==='review' || phase==='command') {
        const action=actions().at(-1);
        if (action) this.choose(action.actor);
      }
    },
    confirm() {
      if (phase==='awakeningChoice')perform([],false,true);
      else if (phase==='warning') beginSelection();
      else if(phase==='group'&&targets().length)replace({actor:active,skill:choice});
      else if (phase==='decision') perform([pending],true);
      else if (phase==='review') perform(actions(),false);
    },
    advance(ms,speed,onCue) {
      if (!clock) return false;
      const before=frame;
      frame=clock.advance(ms,speed,false,(cue,rate)=>{
        if(cue.action)observe(cue.action);
        onCue?.(cue,rate);
      });
      if (clock.done) {
        clock=frame=null;
        logLength=state.log.length;
        queue.clear();
        if (state.outcome==='active') next();
        else if(state.outcome==='awakening'){phase='awakening';active='lyra';choice=origin=pending=null;revising=false;}
        else {phase='result';active=null;}
        return true;
      }
      return before.state!==frame.state || before.action!==frame.action||before.feedback[0]?.type!==frame.feedback[0]?.type;
    },
  };
}
