import {buckPracticeId} from '../data/willowbrook-remediation.js';
import {beginEncounter} from './woodland.js';

export function beginBuckPractice(state,data) {
  const party=state.party.map(member=>({...member,hp:member.stats.hp,mp:member.stats.mp}));
  const {battle,rng}=beginEncounter({...state,party},{enemies:[buckPracticeId],scripted:true},data);
  // Only the isolated battle state is returned. The exploration seed and
  // resources remain at their pre-practice values.
  return {battle,rng};
}
