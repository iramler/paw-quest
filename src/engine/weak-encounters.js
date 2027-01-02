// Exploration passes the active roster, including KO heroes. Use the whole
// formation for both decisions, not the enemy selected for the animation.
export function weakEncounter(party,enemies,data) {
  if(!party.length||!enemies.length||enemies.some(id=>data.enemies[id].xpEligible===false||['gaunt','angel'].includes(id))){
    return {letGo:false,flee:0};
  }
  const highest=Math.max(...enemies.map(id=>data.enemies[id].level));
  const levels=party.map(actor=>actor.level);
  const difference=Math.min(...levels)-highest;
  return {
    letGo:levels.reduce((sum,n)=>sum+n,0)>=(highest+2)*levels.length,
    flee: difference<3 ? 0 : difference===3 ? .25 : .5,
  };
}
