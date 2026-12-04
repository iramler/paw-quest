import {heal} from './calculations.js';

// Combat permits a heal on a conscious ally at full HP. Field casts need at
// least one applicable recipient before the party spends any MP.
export function restorationReason(actor, skill, field=false) {
  if (!actor.hp) return skill.revive===undefined ? 'Knocked out' : '';
  if (skill.heal===undefined) return 'Not knocked out';
  if (field && actor.hp>=actor.stats.hp) return 'HP already full';
  return '';
}

export function restoreHealth(actor, skill) {
  if (!actor.hp) return skill.revive===undefined ? 0 : Math.min(actor.stats.hp, Math.max(1, Math.ceil(actor.stats.hp*skill.revive)));
  return skill.heal===undefined ? actor.hp : heal(actor.hp,actor.stats.hp,skill.heal);
}

export function fieldSkills(actor,data) {
  return data.characters[actor.id].skills.filter(id=>{
    const skill=data.skills[id];
    return skill.field===true && ['ally','allies','self'].includes(skill.target) &&
      skill.multiplier===undefined && (skill.heal!==undefined || skill.revive!==undefined) &&
      actor.level>=(skill.level??1);
  });
}

export function fieldRestoration(party,casterId,id,data) {
  const caster=party.find(actor=>actor.id===casterId), skill=data.skills[id];
  if (!caster || !fieldSkills(caster,data).includes(id)) return {reason:'This Special is unavailable in the field.'};
  const targets=(skill.target==='self'?[caster]:party).map(actor=>({actor,reason:restorationReason(actor,skill,true)}));
  const reason=!caster.hp ? 'Caster is knocked out' : caster.mp<skill.mp ? 'Insufficient MP' :
    !targets.some(target=>!target.reason) ? 'No eligible recipients' : '';
  return {reason,skill,targets};
}

export function castFieldSpecial(party,casterId,id,targetId,data) {
  const plan=fieldRestoration(party,casterId,id,data);
  if (plan.reason) return plan;
  const multi=plan.skill.target==='allies';
  const targets=plan.targets.filter(({actor,reason})=>!reason&&(multi||actor.id===targetId));
  if (!targets.length) return {reason:'Choose an eligible recipient'};
  const changes=targets.map(({actor})=>({id:actor.id,name:actor.name,revived:!actor.hp,hp:restoreHealth(actor,plan.skill)-actor.hp}));
  const gains=new Map(changes.map(change=>[change.id,change.hp]));
  const mp=plan.skill.mp;
  return {party:party.map(actor=>({...actor,hp:actor.hp+(gains.get(actor.id)??0),mp:actor.mp-(actor.id===casterId?mp:0)})),changes,mp};
}
