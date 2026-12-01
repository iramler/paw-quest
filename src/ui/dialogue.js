export function renderDialogueText(container, [speaker,text]) {
  container.hidden=!text;
  container.textContent='';
  if (speaker===null) {
    const narration=container.ownerDocument.createElement('em');
    narration.textContent=text;
    container.append(narration);
  } else {
    container.textContent=text;
  }
}
