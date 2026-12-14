// Split views keep list selection separate from directional focus. This lets
// players inspect a long list without unexpectedly replacing the detail pane.
export function menuNode(tag, className='', text='') {
  const node=document.createElement(tag);
  node.className=className;
  node.textContent=text;
  return node;
}

export function menuOverview(panel,listLabel,detailLabel) {
  const layout=menuNode('div','menu-overview');
  const list=menuNode('section','overview-list');
  const detail=menuNode('section','overview-detail');
  list.setAttribute('aria-label',listLabel);
  detail.setAttribute('aria-label',detailLabel);
  detail.tabIndex=0;
  detail.dataset.menuScroll='';
  detail.dataset.overviewLane='detail';
  layout.append(list,detail);
  panel.append(layout);
  return {list,detail};
}

export function selectMenuCard(cards,selected) {
  for(const card of cards)card.setAttribute('aria-pressed',String(card===selected));
}

export function moveOverviewFocus(options,current,direction) {
  const inLane=lane=>options.filter(control=>control.dataset.overviewLane===lane);
  const list=inLane('list'),detail=inLane('detail'),tabs=inLane('tabs');
  const top=options.filter(control=>!control.dataset.overviewLane);
  const selected=list.find(control=>control.getAttribute('aria-pressed')==='true')??list[0];
  const chosenTab=tabs.find(control=>control.getAttribute('aria-selected')==='true');
  const section=detail.find(control=>control.dataset.menuScroll!==undefined);
  const primary=detail.find(control=>control.dataset.primaryAction!==undefined);
  const lane=current.dataset.overviewLane;
  const up=direction==='up', left=direction==='left', right=direction==='right';
  const adjacent=(group,offset)=>group[group.indexOf(current)+offset];
  let next;
  if(lane==='list') {
    next=right?primary??section:left?chosenTab??top[0]:
      adjacent(list,up?-1:1)??(up?chosenTab??top[0]:null);
  }else if(lane==='detail'){
    if(left)next=selected??chosenTab??top[0];
    else if(!right){
      const end=section.scrollHeight-section.clientHeight;
      if(current===section&&((up&&section.scrollTop>0)||(!up&&section.scrollTop<end-1))){
        section.scrollBy(0,up?-48:48);
        return;
      }
      next=adjacent(detail,up?-1:1)??(up?chosenTab??top[0]:null);
    }
  }else if(lane==='tabs'){
    next=left||right?adjacent(tabs,left?-1:1)??tabs[left?tabs.length-1:0]:
      up?top[0]:selected??section;
  }else {
    next=right||left?chosenTab??selected??section:
      up?null:chosenTab??selected??section;
  }
  next?.focus();
}
