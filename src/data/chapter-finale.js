import {narrate} from './dialogue.js';

export const angelResident={id:'angel',name:'Angel',x:32,y:16,facing:'down'};

// Playtest wording for the approved sequence. See design/dialogue/chapter-1.md.
export const finaleScenes={
  confrontation:[
    narrate('Halo spots a winged slime huddled beneath the ledge. A faint wibble echoes across the chamber.','captive-wibble'),
    ['lyra','Halo? Do you know her?'],
    narrate('Halo wibbles urgently and drifts toward the other slime.','halo-approach'),
    ['gaunt','Stay back! The pain only stops when she’s near. Please, don’t take her away.'],
    ['lyra','She’s frightened. We’re going to get her out of here.'],
    narrate('The shadow around Gaunt surges. He spreads his wings, trembling.','gaunt-stirs'),
  ],
  retry:[
    narrate('The shadow still grips Gaunt. Halo answers the captive’s faint wibble.','captive-wibble'),
    ['lyra','We’re here to help.'],
  ],
  purification:[
    narrate('Gaunt drops to the stone, still shrouded in shadow. The captive slime looks up.','gaunt-fallen'),
    narrate('Halo’s light flows into Lyra’s blade.','purify-charge'),
    narrate('Lyra strikes the shadow. It breaks apart in a shower of light, leaving Gaunt unharmed.','purify-strike'),
    ['gaunt','What happened? I remember hurting, and then… nothing. I’m sorry I frightened you. You’re free to go.','gaunt-cleansed'],
    narrate('The little slime wibbles softly and floats to Halo.','angel-joins'),
    ['lyra','You’re safe now. Is it all right if I call you Angel?'],
    narrate('Angel gives a little wibble and nestles beside Halo.','angel-joins'),
    ['notification','Radiant Blade learned! Angel will follow you back to Willowbrook.'],
  ],
  captiveFailure:[
    narrate('A rush of wings sweeps through the chamber. The world goes dark.'),
    ['', 'You wake at your resting place, fully recovered.'],
  ],
  gauntDefeat:[
    narrate('Gaunt’s wings beat against the dark as Lyra and Halo lose their footing.'),
    ['', 'You wake at your resting place, fully recovered.'],
  ],
  elder:[
    ['lyra','We brought Angel home. Gaunt was hurting, and there was a shadow around him. Halo and I managed to drive it away.'],
    narrate('Whiskerpaw grows quiet and strokes his chin.','elder-gesture'),
    ['elder','That reminds me of something I saw long ago. I’ll need to think on it.'],
    ['elder','You’ve both done more than enough for one day. Get some rest, Lyra, and come see me in the morning.'],
    narrate('Halo gives a sleepy little wibble.'),
  ],
  elderAfter:[['elder','Rest well, young adventurer. We’ll talk in the morning.']],
  resident:[narrate('Angel gives a warm wibble and bobs happily beside Halo.','resident-wibble')],
  cleansed:[['gaunt','It’s quiet in here again. Thank you.']],
};
