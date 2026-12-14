export function renderDialogueText(container, [speaker,text,effect]) {
  container.hidden=!text;
  container.textContent='';
  if (speaker===null) {
    const narration=container.ownerDocument.createElement('em');
    narration.textContent=text;
    container.append(narration);
  } else if(effect==='regional-map-award'){
    const [title,detail]=text.split('\n');
    const document=container.ownerDocument, header=document.createElement('strong');
    header.textContent=title;
    container.append(header,document.createElement('br'),detail);
  } else {
    container.textContent=text;
  }
}
