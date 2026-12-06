import {narrate} from './dialogue.js';

export const angelResident={id:'angel',name:'Angel',x:32,y:16,facing:'down'};

// Playtest wording for the approved sequence. See design/dialogue/chapter-1.md.
export const finaleScenes={
  confrontation:[
    narrate('Halo spots a winged slime huddled beneath the ledge. A faint wibble echoes across the chamber.','captive-wibble'),
    ['lyra','Halo? Do you know this little one?'],
    narrate('Halo wibbles urgently and drifts toward the other slime.','halo-approach'),
    ['gaunt','Stay back! The pain only stops when the little one is near. Please, don’t take it away.'],
    ['lyra','The little one is frightened. We’re going to help.'],
    narrate('The shadow around Gaunt surges. He spreads his wings, trembling.','gaunt-stirs'),
  ],
  retry:[
    narrate('The shadow still grips Gaunt. Halo answers the captive’s faint wibble.','captive-wibble'),
    ['lyra','We’re here to help.'],
  ],
  forcedHealing:[
    ['gaunt','It hurts! Please… a little more light.'],
    narrate('Gaunt draws on the captive slime’s healing light.','captive-wibble'),
  ],
  frantic:[
    ['gaunt','Please! The pain is coming back. I need your light!'],
    narrate('The captive gives a faint, tired wibble. No light comes.','captive-wibble'),
    ['gaunt','No… no! Stay back!'],
    narrate('Gaunt lashes out with both wings.','gaunt-stirs'),
  ],
  awakening:[
    narrate('Gaunt drops to the stone. The shadow coils tighter and pulls him back up.','gaunt-fallen'),
    ['lyra','My sword can stop him, but it can’t free him from that shadow.'],
    narrate('Halo wibbles and reaches a glow toward Lyra’s sword. The blade catches the light.','purify-charge'),
    ['lyra','Your light and my blade… Let’s try it together, Halo!'],
  ],
  learned:[
    narrate('The shadow breaks apart. Gaunt’s wings settle, and he can finally breathe.','gaunt-cleansed'),
    ['notification','Radiant Blade learned! Lyra and Halo can use it together in battle.'],
  ],
  purification:[
    ['gaunt','What happened? I remember hurting, and then… nothing. I’m sorry I frightened you. You’re free to go.','gaunt-cleansed'],
    ['lyra',"You're safe now. Look! You have a halo, just like your friend. How about I call you Angel?"],
    narrate('Angel gives a little wibble and nestles beside Halo.','angel-joins'),
    narrate('Halo spins in the air, wings fluttering. A burst of delighted wibbles fills the cavern.','halo-celebrates'),
    ['notification','Angel joins the party for the journey home.'],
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
    ['elder','Angel, you’re welcome to stay here in Willowbrook until your strength returns.'],
    narrate('Angel gives a soft wibble and settles nearby.'),
    ['elder','You’ve both done more than enough for one day. Get some rest, Lyra, and come see me in the morning.'],
    narrate('Halo gives a sleepy little wibble.'),
  ],
  elderAfter:[['elder','Rest well, young adventurer. We’ll talk in the morning.']],
  resident:[narrate('Angel gives a warm wibble and bobs happily beside Halo.','resident-wibble')],
  cleansed:[
    ['gaunt',"I'm not as young as I used to be. Hunting has become harder, and my wings tire more quickly."],
    ['gaunt','I wished I could be as strong as I was in my younger days.'],
    narrate('Gaunt looks down at the ground.'),
    ['gaunt',"Then something changed. I felt stronger, but I was also angrier... angrier than I'd ever been before."],
    ['gaunt','That little creature... I could feel its magic. Somehow, I thought it would make me even stronger.'],
    narrate('Gaunt lowers his head.'),
    ['gaunt',"What a foolish old bat I've become. I'm truly sorry."],
  ],
};
