// Pure calculations; callers supply validated definitions and injected RNG.
export function deriveStats(character, level, balance, bonuses = {}, roster) {
 if (!Number.isInteger(level) || level < 1) throw new RangeError('Invalid level');
 if(character.statSource){
  const core=deriveStats(roster[character.statSource],level,balance,{},roster);
  return Object.fromEntries(Object.entries(core).map(([stat,value])=>
    [stat,Math.max(1,Math.round(value*character.statScale))+(bonuses[stat]??0)]));
 }
 return Object.fromEntries(Object.entries(balance.growth).map(([stat,[base,start,growth]])=>{
  const r=character.ratings[stat];
  return [stat,Math.round(base+start*r+(level-1)*growth*r)+(bonuses[stat]??0)];
 }));
}
export function cumulativeXp(level,balance){
 return balance.xpCoefficient*level*(level-1)/2;
}
export function awardXp(progress, amount, balance){
 if(!Number.isSafeInteger(amount)||amount<0) throw new RangeError('Invalid XP');
 const cap=balance.individualXp===true?balance.globalCap:Math.min(balance.globalCap,balance.chapterCap);
 if(progress.level>=cap) return {...progress,leveledUp:false};
 const xp=Math.min(progress.xp+amount,cumulativeXp(cap,balance));
 let level=progress.level;
 while(level<cap&&xp>=cumulativeXp(level+1,balance)) level++;
 return {level,xp,leveledUp:level>progress.level};
}
export function damage(atk,def,multiplier,balance,rng,criticalImmune=false){
 const [lo,hi]=balance.variance;
 const variance=lo+(hi-lo)*rng();
 const critical=!criticalImmune&&rng()<balance.criticalChance;
 return {amount:Math.max(1,Math.round((atk-balance.defenseFactor*def)*multiplier*variance*(critical?balance.criticalMultiplier:1))),critical};
}
export function heal(current,max,fraction){
 return Math.min(max,current+Math.ceil(max*fraction));
}
export function upgradeAmount(character,stat,tier,balance,{anyStat=false}={}){
 const supported=anyStat?Object.hasOwn(balance.growth,stat)&&Object.hasOwn(balance.upgrades,stat):
  ['hp','mp',character.primaryStat].includes(stat);
 if(!supported)throw new RangeError('Invalid upgrade stat');
 const index=['minor','regular','major'].indexOf(tier);
 if(index<0) throw new RangeError('Invalid upgrade tier');
 return balance.upgrades[stat][index];
}

// Apply an acquired permanent reward without mutating the incoming character.
export function applyUpgrade(actor,character,stat,tier,balance,options){
 const amount=upgradeAmount(character,stat,tier,balance,options),next=structuredClone(actor);
 next.bonuses??={};next.bonuses[stat]=(next.bonuses[stat]??0)+amount;
 next.stats=deriveStats(character,next.level,balance,next.bonuses);
 if(stat==='hp'||stat==='mp')next[stat]=Math.min(next.stats[stat],next[stat]+amount);
 return next;
}

// Normal applies MP recovery at every intermediate maximum before the final level.
export function levelUpResources(actor,character,level,balance,difficulty,roster){
 const stats=deriveStats(character,level,balance,actor.bonuses,roster);
 switch(difficulty){
  case 'easy': return {stats,hp:stats.hp,mp:stats.mp};
  case 'normal': {
   let mp=actor.mp;
   for(let reached=actor.level+1;reached<level;reached++){
    mp=heal(mp,deriveStats(character,reached,balance,actor.bonuses,roster).mp,.5);
   }
   return {stats,hp:stats.hp,mp:heal(mp,stats.mp,.5)};
  }
  case 'hard': return {
   stats,
   hp:Math.min(stats.hp,Math.max(1,actor.hp+stats.hp-actor.stats.hp)),
   mp:Math.min(stats.mp,actor.mp+stats.mp-actor.stats.mp),
  };
  default: throw new RangeError('Invalid difficulty');
 }
}
