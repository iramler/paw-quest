import {deriveStats,damage,awardXp,cumulativeXp,levelUpResources} from './calculations.js';
// Basic-attack-only vertical slice. No UI or RNG ownership.
export function startBattle(hero,enemy,balance,{level=1,xp=cumulativeXp(level,balance),bonuses={},difficulty='normal'}={}){
 const stats=deriveStats(hero,level,balance,bonuses);
 return {difficulty,round:0,outcome:'active',hero:{name:hero.name,stats,hp:stats.hp,mp:stats.mp,level,xp,bonuses},enemy:{name:enemy.name,stats:{...enemy.stats},hp:enemy.stats.hp,mp:enemy.stats.mp,criticalImmune:enemy.criticalImmune??false},log:[]};
}
export function attackRound(previous,{hero,enemy,balance,rng}){
 if(previous.outcome!=='active') return previous;
 const state=structuredClone(previous);
 state.round++;
 state.log.push('Round '+state.round);
 const h=state.hero,e=state.enemy;
 const first=h.stats.spd===e.stats.spd?(rng()<.5?h:e):h.stats.spd>e.stats.spd?h:e;
 for(const actor of [first,first===h?e:h]){
  const target=actor===h?e:h;
  if(actor.hp<=0||target.hp<=0) break;
  const hit=damage(actor.stats.atk,target.stats.def,1,balance,rng,target.criticalImmune);
  target.hp=Math.max(0,target.hp-hit.amount);
  state.log.push(actor.name+' attacks '+target.name+' for '+hit.amount+' damage'+(hit.critical?' (critical!)':'.'));
  if(target.hp===0){
   state.outcome=target===e?'victory':'defeat';
   state.log.push(state.outcome==='victory'?'Victory!':'Defeat.');
   if(state.outcome==='victory'){
    const progress=awardXp(h,enemy.xp,balance);
    h.level=progress.level;h.xp=progress.xp;
    state.log.push('Earned '+enemy.xp+' XP.');
    if(progress.leveledUp){
     const stats=deriveStats(hero,h.level,balance,h.bonuses);
     Object.assign(h,levelUpResources(h,stats,state.difficulty??'normal'),{stats});
     state.log.push('Level up! Level '+h.level+'.');
    }
   }
   break;
  }
 }
 return state;
}
