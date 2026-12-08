import {heal} from './calculations.js';
export function gauntAction(actor,state,data,rng,cue){
 const angel=state.foes.find(a=>a.definition==='angel'),b=data.balance.gaunt;
 const weakened=actor.hp<=actor.stats.hp*b.threshold;
 if(state.bossStory&&!state.frantic&&(state.franticPending||weakened&&angel.mp<b.angelMpCost)){
  state.frantic=true;
  delete state.franticPending;
  cue?.({type:'dialogue',scene:'frantic'});
  return {skill:'wing_buffet',free:actor.mp<data.skills.wing_buffet.mp};
 }
 if(weakened&&angel.hp>0&&angel.mp>=b.angelMpCost&&!state.frantic){
  if(state.bossStory&&!state.healingShown){
   state.healingShown=true;
   cue?.({type:'dialogue',scene:'forcedHealing'});
  }
  angel.mp-=b.angelMpCost;
  const action='Gaunt squeezes '+(state.bossStory?'the captive Wibble':angel.name)+'!';
  cue?.({type:'action',actor:actor.id,skill:'heal',assistedBy:angel.id,targets:[actor.id],narration:action});
  const before=actor.hp;actor.hp=heal(actor.hp,actor.stats.hp,b.heal);
  state.log.push(action+' Gaunt recovers '+(actor.hp-before)+' HP.');
  cue?.({type:'impact'});return null;
 }
 const weights=actor.hp>actor.stats.hp*b.threshold?b.healthyWeights:b.lowWeights;
 const skill=actor.mp>=data.skills.wing_buffet.mp&&rng()*100>=weights.attack?'wing_buffet':'attack';
 const targets=state.party.filter(a=>a.hp>0);
 return {skill,target:skill==='attack'?targets[Math.floor(rng()*targets.length)].id:undefined};
}
export function angelWibble(actor,state,cue){
 const fraction=actor.mp/actor.stats.mp;
 const name=state.bossStory?'The captive Wibble':actor.name;
 const narration=fraction>.5?name+' wibbles nervously.':fraction>0?name+' gives a weary wibble.':name+' barely manages an exhausted wibble.';
 state.log.push(narration);
 if(state.bossStory)cue?.({type:'action',actor:actor.id,skill:'wibble',narration});
}
export function gauntOutcome(state,cue){
 const angel=state.foes.find(a=>a.definition==='angel'),gaunt=state.foes.find(a=>a.definition==='gaunt');
 if(!angel.hp){
  state.failure='captive';
  const narration=(state.bossStory?'The captive Wibble':'Angel')+' collapses. Gaunt unleashes an enraged Wing Buffet!';
  cue?.({type:'action',actor:gaunt.id,skill:'wing_buffet',targets:state.party.filter(hero=>hero.hp>0).map(hero=>hero.id),narration});
  state.log.push(narration);for(const a of state.party){if(a.hp>0)state.log.push(a.name+' is knocked out!');a.hp=0;}
  cue?.({type:'impact'});
  return 'defeat';
 }
 if(!gaunt.hp)return 'victory';
 return null;
}
