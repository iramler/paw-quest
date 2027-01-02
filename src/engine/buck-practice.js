import {buckSparring} from '../data/buck-sparring.js';
import {beginEncounter} from './woodland.js';

export function beginBuckPractice(state,data,tier='standard',seed=state.encounter.seed) {
  if(!Object.hasOwn(buckSparring,tier)||tier==='master'&&!state.radiantUnlocked){
    throw new Error('That sparring match is not available.');
  }
  const party=state.party.map(member=>({...member,hp:member.stats.hp,mp:member.stats.mp}));
  const {battle,rng}=beginEncounter({...state,party,encounter:{...state.encounter,seed}},{enemies:[buckSparring[tier].enemy],scripted:true,xpEligible:false},data);
  // Only the isolated battle state is returned. The exploration seed and
  // resources remain at their pre-practice values.
  return {battle,rng};
}
