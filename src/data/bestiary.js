export const completionDefeats=20;

export function bestiaryDisclosure(entry,foe,{scriptedDefeats=[]}={}){
  const boss=entry.id==='gaunt';
  const ordinary=!boss&&entry.id!=='angel';
  const guardian=entry.id==='shadow_touched_boar';
  const defeatedUnique=(boss&&entry.defeated>0)||(guardian&&scriptedDefeats.includes('guard_boar'));
  const complete=defeatedUnique||ordinary&&entry.defeated>=completionDefeats;
  const seen=entry.observed??[];
  const abilities=boss?['heal','wing_buffet']:Object.keys(foe.ai??{}).filter(id=>id!=='attack');
  return {
    description:entry.defeated>0&&entry.id!=='angel'?foe.description:null,
    observed:complete&&defeatedUnique?[...new Set([...seen,...abilities])]:ordinary?seen:[],
    stats:complete?foe.stats:null,
    remaining:ordinary?complete?0:Math.max(0,completionDefeats-entry.defeated):null,
  };
}
