import {deriveStats} from './calculations.js';
import {recruit} from './exploration.js';

export function temporaryActor(id, progress, data) {
  const definition=data.characters[id];
  if(!definition?.temporary)throw new Error('Unknown temporary companion');
  const {level,xp}=data.balance.individualXp?{level:1,xp:0}:progress;
  const stats=deriveStats(definition,level,data.balance,{},data.characters);
  return {id,definition:id,name:definition.name,level,xp,stats,bonuses:{},hp:stats.hp,mp:stats.mp};
}

export function recruitTemporary(state,id,data,fractions) {
  if(state.party.some(actor=>actor.id===id)||state.party.length>=5)return state;
  const actor=temporaryActor(id,state.party[0],data);
  if(fractions) {
    actor.hp=Math.max(1,Math.round(actor.stats.hp*fractions.hp));
    actor.mp=Math.round(actor.stats.mp*fractions.mp);
  }
  return recruit({...state,party:[...state.party,actor],
    temporaryCompanions:[...(state.temporaryCompanions??[]),id]},id);
}

export function dismissTemporary(state,id) {
  if(!state.temporaryCompanions?.includes(id))return state;
  return {...state,party:state.party.filter(actor=>actor.id!==id),
    followers:state.followers.filter(actor=>actor.id!==id),
    temporaryCompanions:state.temporaryCompanions.filter(companion=>companion!==id)};
}
