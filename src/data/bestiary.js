export const completionDefeats=20;

export function bestiaryDisclosure(entry,foe){
  const ordinary=!['gaunt','angel'].includes(entry.id);
  return {
    description:entry.seen>0&&entry.id!=='angel'?foe.description:null,
    observed:ordinary?entry.observed??[]:[],
    stats:ordinary&&entry.defeated>=completionDefeats?foe.stats:null,
    remaining:ordinary?Math.max(0,completionDefeats-entry.defeated):null,
  };
}
