import {heal} from './calculations.js';
export function gauntAction(actor,state,data,rng,cue){
 const angel=state.foes.find(a=>a.definition==='angel'),b=data.balance.gaunt;
 if(actor.hp<=actor.stats.hp*b.threshold&&angel.hp>0&&angel.mp>=b.angelMpCost){
  angel.mp-=b.angelMpCost;
  cue?.({type:'action',actor:actor.id,skill:'heal',targets:[actor.id]});
  const before=actor.hp;actor.hp=heal(actor.hp,actor.stats.hp,b.heal);
  cue?.({type:'impact'});
  state.log.push('Gaunt squeezes Angel! Gaunt recovers '+(actor.hp-before)+' HP.');return null;
 }
 const weights=actor.hp>actor.stats.hp*b.threshold?b.healthyWeights:b.lowWeights;
 const skill=actor.mp>=data.skills.wing_buffet.mp&&rng()*100>=weights.attack?'wing_buffet':'attack';
 const targets=state.party.filter(a=>a.hp>0);
 return {skill,target:skill==='attack'?targets[Math.floor(rng()*targets.length)].id:undefined};
}
export function angelWibble(actor,state){
 const fraction=actor.mp/actor.stats.mp;
 state.log.push(fraction>.5?'Angel wibbles nervously.':fraction>0?'Angel gives a weary wibble.':'Angel barely manages an exhausted wibble.');
}
export function gauntOutcome(state,cue){
 const angel=state.foes.find(a=>a.definition==='angel'),gaunt=state.foes.find(a=>a.definition==='gaunt');
 if(!angel.hp){
  cue?.({type:'action',actor:gaunt.id,skill:'wing_buffet'});
  state.log.push('Angel collapses! Gaunt unleashes an enraged Wing Buffet!');for(const a of state.party){if(a.hp>0)state.log.push(a.name+' is knocked out!');a.hp=0;}
  cue?.({type:'impact'});
  return 'defeat';
 }
 if(!gaunt.hp)return 'victory';
 return null;
}
