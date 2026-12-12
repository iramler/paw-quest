// Stable IDs match the dialogue actors, with separate entries for Gaunt's forms.
// The supplied bundle manifests are archived under assets/source-art/chapter-1-dialogue.
export const dialoguePortraitSets={
  lyra:{
    fallback:'neutral',
    expressions:['annoyed','confused','determined','excited','happy','mischievous','neutral','sad','surprised','worried'],
  },
  halo:{
    fallback:'neutral',
    expressions:['concerned','determined','excited','happy','neutral','sleepy','surprised','worried'],
  },
  angel:{
    fallback:'neutral',
    expressions:['concerned','determined','excited','happy','neutral','sleepy','surprised','worried'],
  },
  gaunt_corrupted:{
    fallback:'defensive',
    expressions:['defensive','frantic','pained'],
  },
  gaunt_purified:{
    fallback:'neutral',
    expressions:['confused','neutral','remorseful','somber'],
  },
  elder:{
    fallback:'neutral',
    expressions:['amused','concerned_serious','neutral','surprised','thoughtful','warm_proud'],
  },
  father:{
    fallback:'neutral',
    expressions:['neutral','playful','serious_firm','surprised_curious','warm_proud','worried'],
  },
  mother:{
    fallback:'neutral',
    expressions:['delighted','neutral','serious_firm','surprised_curious','warm_proud','worried_sad'],
  },
  buck:{
    fallback:'neutral',
    expressions:['concerned_serious','focused_determined','friendly_amused','neutral','proud_approving','surprised'],
  },
};

export function resolveDialoguePortrait([speaker,,,portrait],{purified=false}={}) {
  const actor=portrait?.character??speaker;
  const character=actor==='gaunt'?(purified?'gaunt_purified':'gaunt_corrupted'):actor;
  if(!Object.hasOwn(dialoguePortraitSets,character))return;
  const {expressions,fallback}=dialoguePortraitSets[character];
  const expression=expressions.includes(portrait?.expression)?portrait.expression:fallback;
  const asset=id=>new URL(`../../assets/dialogue/${character}/${id}.png`,import.meta.url).href;
  return {character,expression,url:asset(expression),fallbackURL:asset(fallback)};
}

export function celebratoryDialoguePortrait(character) {
  const set=dialoguePortraitSets[character];
  if(!set)return;
  const expression=['happy','delighted','proud_approving','warm_proud','excited','friendly_amused','amused']
    .find(value=>set.expressions.includes(value));
  if(expression)return resolveDialoguePortrait([character,,, {expression}]).url;
}
