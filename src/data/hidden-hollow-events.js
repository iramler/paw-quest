import lines from './hidden-hollow-dialogue.js';

const hasCompanion=(state,id)=>state.followers.some(follower=>follower.id===id);
const ready=state=>state.quest==='ready'&&hasCompanion(state,'halo');
const rescued=state=>ready(state)&&state.radiantUnlocked&&hasCompanion(state,'angel');
const original='hollow-friendship';
const reunion='hollow-reunion';

export function hiddenHollowEvent(trigger) {
  const lead=[
    {actor:'halo',to:[15,10]},
    {actor:'angel',to:[15,11]},
    {actor:'lyra',to:[14,11]},
  ];
  return {
    id:trigger.id,tiles:trigger.tiles,activation:trigger.mode,
    variants:[
      {
        id:'friendship',completionFlag:original,eligible:state=>ready(state)&&!state.radiantUnlocked,
        lines:lines.hollowFirst,stepMs:510,
        staging:[{actor:'lyra',to:[15,10],follow:true},{actor:'halo',to:[14,10]}],
      },
      {
        id:'reunion',completionFlag:reunion,eligible:state=>rescued(state)&&state.woodland.flags.includes(original),
        lines:lines.hollowKnown,stepMs:510,staging:lead,
      },
      {
        id:'first-after-rescue',completionFlag:reunion,eligible:state=>rescued(state)&&!state.woodland.flags.includes(original),
        lines:lines.hollowNew,stepMs:510,
        staging:[{actor:'lyra',to:[14,11],follow:true},...lead.slice(0,2)],
      },
    ],
  };
}
