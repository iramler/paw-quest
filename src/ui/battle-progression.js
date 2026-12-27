import {cumulativeXp,deriveStats} from '../engine/calculations.js';

export function victoryProgression(start,finish,data) {
  if(finish.individualXp){
    const {policy,consciousRounds}=finish.individualXp;
    return {individual:finish.party.map(hero=>{
      const before=start.party.find(actor=>actor.id===hero.id);
      const notes=[];
      if(finish.outcome==='victory'){
        if(finish.foes.some(foe=>{
          const enemy=data.enemies[foe.definition];
          return enemy.xp>0&&(enemy.xpTargetLevel??enemy.level)>before.level;
        }))notes.push('Catch-up bonus');
        if(policy==='rounds'&&consciousRounds[hero.id]<finish.round){
          notes.push('Conscious '+consciousRounds[hero.id]+'/'+finish.round+' rounds');
        }
      }
      return {name:hero.name,notes,...actorProgress([before],[hero],data)};
    })};
  }
  return actorProgress(start.party,finish.party,data);
}

function actorProgress(before,after,data) {
  const first=before[0], final=after[0], balance=data.balance;
  const cap=balance.individualXp?balance.globalCap:Math.min(balance.chapterCap,balance.globalCap);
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
    levelPages.push({level,heroes:after.map(hero=>{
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
