// Null is a narrator page. An empty string remains available for unattributed
// prompts, object descriptions, and other regular-text interface messages.
export function narrate(text,effect) {
  return effect ? [null,text,effect] : [null,text];
}

export function currentDialoguePage(dialogue) {
  return dialogue?.lines[dialogue.page];
}
