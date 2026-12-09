// Null is a narrator page. An empty string remains available for unattributed
// prompts, object descriptions, and other regular-text interface messages.
export function narrate(text,effect,portrait) {
  if(portrait)return [null,text,effect,portrait];
  return effect ? [null,text,effect] : [null,text];
}

export function speak(speaker,text,expression,effect) {
  return [speaker,text,effect,{expression}];
}

export function currentDialoguePage(dialogue) {
  return dialogue?.lines[dialogue.page];
}
