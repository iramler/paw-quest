import {currentDialoguePage,narrate,speak} from './dialogue.js';
import {homecomingScenes} from './chapter-homecoming.js';

const gauntExplanation=[
  speak('gaunt',"I'm not as young as I used to be. Hunting has become harder, and my wings tire more quickly.",'somber'),
  speak('gaunt','I wished I could be as strong as I was in my younger days.','somber'),
  narrate('Gaunt looks down at the ground.'),
  speak('gaunt',"Then something changed. I felt stronger, but I was also angrier... angrier than I'd ever been before.",'somber'),
  speak('gaunt','That little creature... I could feel its magic. Somehow, I thought it would make me even stronger.','remorseful'),
  narrate('Gaunt lowers his head.'),
  speak('gaunt',"What a foolish old bat I've become. I'm truly sorry.",'remorseful'),
];

// Playtest wording for the approved sequence. See design/dialogue/chapter-1.md.
export const finaleScenes={
  confrontation:[
    narrate('Halo spots a Flying Wibble huddled beneath the ledge. A faint wibble echoes across the chamber.','captive-wibble'),
    speak('lyra','Halo? Do you know this little one?','worried'),
    narrate('Halo wibbles urgently and drifts toward the other Wibble.','halo-approach',{character:'halo',expression:'worried'}),
    speak('gaunt','Stay back! The pain only stops when the little one is near. Please, don’t take it away.','defensive'),
    speak('lyra','The little one is frightened. We’re going to help.','determined'),
    narrate('The shadow around Gaunt surges. He spreads his wings, trembling.','gaunt-stirs'),
  ],
  retry:[
    narrate('The shadow still grips Gaunt. Halo answers the captive’s faint wibble.','captive-wibble'),
    speak('lyra','We’re here to help.','determined'),
  ],
  forcedHealing:[
    speak('gaunt','It hurts! Please… a little more light.','pained'),
    narrate('Gaunt draws on the captive Wibble’s healing light.','captive-wibble'),
  ],
  frantic:[
    speak('gaunt','Please! The pain is coming back. I need your light!','pained'),
    narrate('The captive gives a faint, tired wibble. No light comes.','captive-wibble'),
    speak('gaunt','No… no! Stay back!','frantic','gaunt-frantic'),
    narrate('Gaunt lashes out with both wings.','gaunt-stirs'),
  ],
  awakening:[
    narrate('Gaunt drops to the stone. The shadow coils tighter and pulls him back up.','gaunt-fallen'),
    speak('lyra','My sword can stop him, but it can’t free him from that shadow.','worried'),
    narrate('Halo wibbles and reaches a glow toward Lyra’s sword. The blade catches the light.','purify-charge',{character:'halo',expression:'determined'}),
    speak('lyra','Your light and my blade… Let’s try it together, Halo!','determined'),
  ],
  learned:[
    narrate('The shadow breaks apart. Gaunt’s wings settle, and he can finally breathe.','gaunt-cleansed'),
    ['notification','Radiant Blade learned! Lyra and Halo can use it together in battle.'],
  ],
  purification:[
    speak('gaunt',"What happened? Everything feels like a terrible dream.",'confused','gaunt-cleansed'),
    speak('gaunt',"I'm sorry I frightened you. You're free to go.",'remorseful'),
    ...gauntExplanation,
    speak('lyra',"You're safe now. Look! You have a halo, just like your friend. How about I call you Angel?",'happy'),
    narrate('Angel gives a little wibble and nestles beside Halo.','angel-joins',{character:'angel',expression:'happy'}),
    narrate('Halo spins in the air, wings fluttering. A burst of delighted wibbles fills the cavern.','halo-celebrates',{character:'halo',expression:'excited'}),
    ['notification','Angel joins the party.'],
  ],
  captiveFailure:[narrate('A rush of wings sweeps through the chamber. The world goes dark.')],
  gauntDefeat:[narrate('Gaunt’s wings beat against the dark as Lyra and Halo lose their footing.')],
  cleansed:gauntExplanation,
  ...homecomingScenes,
};

// Chapter 1 uses a cinematic reveal before the existing confrontation.
export const chamberConfrontation=[
  narrate('', 'gaunt-descent'),
  narrate('A faint wibble echoes across the chamber.','captive-wibble',{character:'angel',expression:'worried'}),
  ...finaleScenes.confrontation.slice(1,-1),
  speak('gaunt','No! Stay back!','frantic'),
];
export const chamberRetry=[narrate('', 'gaunt-descent'),...finaleScenes.retry];

const phaseNotice=(cue='gaunt-stirs')=>['notification','Gaunt has become frantic!',cue];
const reaction=[
  narrate('The captive collapses. Halo wibbles in alarm as Gaunt spreads his wings!','gaunt-stirs'),
  speak('gaunt','No! Please, wake up!','frantic','gaunt-stirs'),
];
export const readableBattleScenes={
  haloAlarm:[narrate('Halo darts between you and the captive with a frightened wibble!', 'halo-alarm',
    {character:'halo',expression:'worried'})],
  haloPlea:[narrate('Halo wibbles softly, reaching toward the captive.', 'halo-plea',
    {character:'halo',expression:'concerned'})],
  haloUrgent:[narrate('Halo lets out a shrill wibble. The little one can barely stand!', 'halo-urgent',
    {character:'halo',expression:'worried'})],
  captiveReaction:[...reaction,phaseNotice('gaunt-frantic')],
  captiveLoss:reaction, // The music and phase already changed in an earlier round.
  frantic:[...finaleScenes.frantic.slice(0,-1),phaseNotice()],
};

// The party does not know the captive's name during this fight.
export const chapterOneBattleScenes={
  learned:[finaleScenes.learned[0]],
  wibble:[narrate('The captive Wibble wibbles nervously.','captive-wibble',{character:'angel',expression:'worried'})],
  wibbleWeary:[narrate('The captive Wibble gives a weary wibble.','captive-wibble',{character:'angel',expression:'concerned'})],
  wibbleFaint:[narrate('The captive Wibble barely manages an exhausted wibble.','captive-wibble',{character:'angel',expression:'sleepy'})],
  forcedHealing:[
    speak('gaunt','Heal me. Please, it hurts!','pained'),
    narrate('The captive pulls back with a frightened wibble.','captive-wibble',{character:'angel',expression:'worried'}),
  ],
  forcedHealingWeary:[
    speak('gaunt','Again. Give me more of your light.','pained'),
    narrate('The captive trembles. Their wings beat more slowly as the light gathers.','captive-wibble',
      {character:'angel',expression:'concerned'}),
  ],
  forcedHealingExhausted:[
    speak('gaunt','Heal me again! Don’t stop!','frantic'),
    narrate('The captive droops. A faint wibble is all they can manage.','captive-wibble',
      {character:'angel',expression:'sleepy'}),
  ],
  forcedHealingFaint:[
    speak('gaunt','Now! Give me all the light you have!','frantic'),
    narrate('The captive can barely lift their wings.','captive-wibble',{character:'angel',expression:'sleepy'}),
  ],
};

export function gauntReflection(aboutShrine) {
  return [
    speak('angel','Wibble…','worried','gaunt-uneasy'),
    narrate('Halo moves closer to Angel.','gaunt-protect',{character:'halo',expression:'concerned'}),
    ...gauntExplanation,
    speak('lyra','I’m glad you’re yourself again, Gaunt. Angel was frightened, and what happened hurt them.','worried'),
    speak('lyra','We’ll talk to Elder Whiskerpaw. He might know what happened and how we can help.','determined'),
    ...aboutShrine,
  ];
}

export const chamberPurification=[
  speak('gaunt',"What happened? Everything feels like a terrible dream.",'confused','gaunt-cleansed'),
  speak('gaunt',"I remember frightening you. I'm sorry. You're free to go.",'remorseful'),
  speak('lyra',"I know you weren't yourself, Gaunt, but that little Wibble is hurt. We need to help them first.",'worried'),
  narrate('', 'rescue-approach'),
  speak('lyra',"You're safe now. Halo's here to help.",'worried'),
  narrate('', 'angel-heal'),
  narrate('', 'angel-recover'),
  speak('lyra',"Look! You have a halo, just like your friend. How about I call you Angel?",'happy'),
  narrate('Angel gives a little wibble and nestles beside Halo.','angel-joins',{character:'angel',expression:'happy'}),
  narrate('Halo spins in the air, wings fluttering. A burst of delighted wibbles fills the cavern.','halo-celebrates',
    {character:'halo',expression:'excited'}),
  narrate('', 'rescue-regroup'),
  ['notification','Angel joins the party.','angel-recruited'],
];

export function recruitmentCelebration(state,previousDialogue) {
  if(state.dialogue===previousDialogue)return false;
  const effect=currentDialoguePage(state.dialogue)?.[2];
  if(effect==='recruited')return state.party.some(hero=>hero.id==='halo');
  return effect==='angel-recruited'&&state.dialogue?.next==='purification'&&
    !state.party.some(hero=>hero.id==='angel');
}
