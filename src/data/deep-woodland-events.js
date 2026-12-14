import {walkable} from '../engine/exploration.js';
import lines from './woodland-phase3-dialogue.js';

const has=(state,id)=>state.followers.some(follower=>follower.id===id);
const ready=state=>state.quest==='ready'&&has(state,'halo');

export function deepWoodlandEvent(trigger) {
  const {north,south}=trigger.staging_positions_provisional;
  const [before,after]=trigger.completion_flags;
  return {
    id:trigger.id,tiles:trigger.tiles,activation:trigger.mode,
    variants:[
      {
        id:'unease',completionFlag:before,eligible:state=>ready(state)&&!state.radiantUnlocked,
        lines:lines.deepFirst,stepMs:510,
        plan(state,map,entry) {
          const headingSouth=(entry?.y??9)<10;
          const far=headingSouth?south:north;
          const ahead=[state.x,far[1]];
          // The follower stays where the normal entry step left them while
          // Lyra takes one more step into the clearing.
          return [{actor:'lyra',to:walkable(map,...ahead)?ahead:far}];
        },
      },
      {
        id:'homeward',completionFlag:after,eligible:state=>ready(state)&&state.radiantUnlocked&&has(state,'angel'),
        lines:lines.deepReturn,
        plan(state,map,entry) {
          const headingNorth=(entry?.y??11)>10;
          return [
            {actor:'lyra',to:headingNorth?north:south,follow:true},
            {actor:'halo',to:headingNorth?[11,9]:[10,11]},
            {actor:'angel',to:headingNorth?[12,9]:[9,11]},
          ];
        },
      },
    ],
  };
}
