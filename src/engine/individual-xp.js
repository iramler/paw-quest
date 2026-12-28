// Phase 1: opt-in rules only. Do not enable in a playable edition until
// individual results, recruitment and persistence are ready.
export function xpMultiplierPercent(difference) {
  if (!Number.isInteger(difference)) throw new RangeError('Invalid level difference');
  return difference <= -4 ? 200 : difference >= 4 ? 10 :
    [175,150,125,100,75,50,25][difference + 3];
}

export function createXpParticipation(party, {boss=false, encounterKind='regular',
  xpEligible=true, xpParticipation='rounds'}={}) {
  if (!['regular','scripted','boss','miniboss'].includes(encounterKind) ||
      !['rounds','full'].includes(xpParticipation) || typeof xpEligible !== 'boolean') {
    throw new RangeError('Invalid encounter XP policy');
  }
  return {
    eligible:xpEligible,
    policy:boss || ['boss','miniboss'].includes(encounterKind) ? 'full' : xpParticipation,
    startingLevels:Object.fromEntries(party.map(actor=>[actor.id,actor.level])),
    consciousRounds:Object.fromEntries(party.map(actor=>[actor.id,0])),
  };
}

// A resolved round counts if conscious at its start, even if KO before
// acting. A revived actor resumes credit at the start of the next round.
export function countConsciousRound(state) {
  if (!state.individualXp) return;
  for (const actor of state.party) {
    if (actor.hp>0) state.individualXp.consciousRounds[actor.id]++;
  }
}

export function battleXpForActor(state, actor, data) {
  const progression=state.individualXp;
  if (state.outcome!=='victory' || !progression?.eligible ||
      !Object.hasOwn(progression.startingLevels,actor.id)) return 0;
  const startingLevel=progression.startingLevels[actor.id];
  const units=state.foes.reduce((sum,foe)=>{
    const enemy=data.enemies[foe.definition];
    // Hundredths of base XP retain fractional playtest awards. Apply level and
    // participation factors before the one final ceiling, including mixed groups.
    const base=Math.round((state.scripted?enemy.xp:enemy.regularXp??enemy.xp)*100);
    if (base===0) return sum;
    const target=enemy.xpTargetLevel??enemy.level;
    if (!Number.isSafeInteger(base)||base<0||!Number.isInteger(target)||target<1) {
      throw new RangeError('Invalid enemy XP definition: '+foe.definition);
    }
    return sum+base*xpMultiplierPercent(startingLevel-target);
  },0);
  if (progression.policy==='full'||state.difficulty==='easy') return Math.ceil(units/10000);
  const rounds=state.round;
  const conscious=progression.consciousRounds[actor.id];
  if (!Number.isSafeInteger(conscious)||conscious<0||conscious>rounds) {
    throw new RangeError('Invalid conscious round count');
  }
  if (rounds===0) return state.difficulty==='normal'?Math.ceil(units/20000):0;
  // Keep integer ratios until the single final ceiling; avoid floating-point
  // artifacts at exact integer reward boundaries.
  if (state.difficulty==='normal'&&2*conscious<rounds) return Math.ceil(units/20000);
  return Math.ceil(units*conscious/(10000*rounds));
}
