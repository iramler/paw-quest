import {narrate} from './dialogue.js';

const blackout=narrate('Fade to black. Return to the designated resting place.','recovery-blackout');
const wibble=narrate('A faint wibble echoes through the darkness.','recovery-darkness');
const recovered=narrate('The party has fully recovered.');
const presentations={
  halo:{
    first:{
      before:[
        narrate('The last adventurer falls, and the world slowly fades into darkness.','recovery-dark'),
        wibble,
        narrate('A warm, golden light begins to glow.','recovery-gold'),
        blackout,
      ],
      after:[
        narrate('Lyra slowly opens her eyes.','recovery-wake'),
        ['lyra','Huh? How did we get back here?'],
        narrate('Halo floats nearby, looking just as puzzled as Lyra.'),
        ['lyra','Was that you, Halo?'],
        narrate('Halo gives a curious little wibble.','flutter'),
        recovered,
      ],
    },
    repeat:{
      before:[wibble,narrate('A warm, golden light surrounds the fallen adventurers.','recovery-gold'),blackout],
      after:[recovered],
    },
  },
};

export function recoveryPresentation(party,seen) {
  // Membership suffices even when this companion was knocked out.
  const key=Object.keys(presentations).find(id=>party.some(member=>member.id===id));
  return key ? {key,...presentations[key][seen.includes(key)?'repeat':'first']} : null;
}
