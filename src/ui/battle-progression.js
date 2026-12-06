import {cumulativeXp,deriveStats} from '../engine/calculations.js';

export function victoryProgression(start,finish,data) {
  const first=start.party[0], final=finish.party[0], balance=data.balance;
  const cap=Math.min(balance.chapterCap,balance.globalCap);
  const levelPages=[];
  const stages=[];
  let xp=first.xp;
  function stage(level,target) {
    const floor=cumulativeXp(level,balance);
    const ceiling=level<cap?cumulativeXp(level+1,balance):floor;
    const fraction=value=>ceiling>floor?Math.max(0,Math.min(1,(value-floor)/(ceiling-floor))):1;
    stages.push({level,cap,from:fraction(xp),to:fraction(target),xp:target-floor,required:ceiling-floor});
    xp=target;
  }
  for(let level=first.level+1;level<=final.level;level++){
    stage(level-1,cumulativeXp(level,balance));
    levelPages.push({level,heroes:finish.party.map(hero=>{
      const definition=data.characters[hero.definition];
      const previous=deriveStats(definition,level-1,balance,hero.bonuses,data.characters);
      const current=deriveStats(definition,level,balance,hero.bonuses,data.characters);
      const learned=definition.skills.filter(id=>(data.skills[id].level??1)===level);
      return {id:hero.id,name:hero.name,previous,current,learned};
    })});
  }
  stage(final.level,final.xp);
  return {stages,levelPages,gained:final.xp-first.xp,from:first.level,to:final.level};
}
