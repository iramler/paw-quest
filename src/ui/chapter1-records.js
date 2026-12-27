import {bestiaryDisclosure} from '../data/bestiary.js';
import {renderHistory} from './battle-interface-view.js';
import {titleCase} from './battle-session.js';
import {menuNode,menuOverview,selectMenuCard} from './chapter1-menu-layout.js';
import {approvedMonster,enemySprite,loadEnemySprite} from './enemy-art.js';

export const battleHistoryLimit=10;
const outcomes={released:'Let Go',victory:'Victory',defeat:'Defeat',fled:'Escaped'};

export function appendBattleRecord(history,battle) {
  if(!outcomes[battle.outcome])return history;
  const names=actors=>[...new Set(actors.map(actor=>actor.name))];
  const log=battle.log.slice();
  const xp=log.findLast(line=>line.startsWith('Victory! Each hero earns '))?.match(/earns (\d+) XP\.$/);
  const record={
    enemies:names(battle.foes),party:names(battle.party),outcome:outcomes[battle.outcome],rounds:battle.round,
    xp:xp?Number(xp[1]):undefined,log,
  };
  return [record,...history].slice(0,battleHistoryLimit);
}

export function discoveredBestiary(records,enemies,scriptedDefeats) {
  return records.filter(record=>record.seen>0&&record.id!=='angel'&&enemies[record.id]).map(record=>{
    const foe=enemies[record.id];
    const {description,observed,stats}=bestiaryDisclosure(record,foe,{scriptedDefeats});
    return {id:record.id,name:foe.name,seen:record.seen,defeated:record.defeated,description,observed,stats,xp:stats?(foe.regularXp??foe.xp):undefined};
  });
}

function status(entry) {
  const {seen,defeated}=entry;
  return 'Seen '+seen+' · Defeated '+defeated;
}

function enemyArt(entry,edition) {
  if(!entry.defeated){
    const placeholder=menuNode('span','overview-enemy-art overview-unknown-art','?');
    placeholder.setAttribute('aria-hidden','true');
    return placeholder;
  }
  const art=menuNode('img','overview-enemy-art');
  art.alt='';
  art.src=enemySprite(entry.id,edition);
  if(approvedMonster(entry.id,edition)){
    loadEnemySprite(entry.id,edition).then(crop=>{
      crop.className=art.className;
      crop.alt='';
      art.replaceWith(crop);
    }).catch(()=>{ /* Leave the existing image in place. */ });
  }
  return art;
}

function battleSummary(record) {
  const rounds=record.rounds+' '+(record.rounds===1?'round':'rounds');
  const xp=record.xp===undefined?'':' · '+record.xp+' XP each';
  return record.outcome+' · '+rounds+xp;
}

export function mountChapter1Records({panel,edition,bestiary,data,history,scriptedDefeats,button,view}){
  const tabs=menuNode('div','overview-tabs');
  tabs.setAttribute('role','tablist');
  tabs.setAttribute('aria-label','Record views');
  panel.append(tabs);
  const bestiaryButton=button('Bestiary',()=>open('bestiary'),tabs);
  const historyButton=button('Battle History',()=>open('history'),tabs);
  const tabControls=[bestiaryButton,historyButton];
  for(const [index,control] of tabControls.entries()){
    control.id='chapter-records-tab-'+index;
    control.dataset.overviewLane='tabs';
    control.setAttribute('role','tab');
    control.setAttribute('aria-controls','chapter-records-detail');
  }
  const entries=discoveredBestiary(bestiary,data.enemies,scriptedDefeats);
  let root;
  function open(tab){
    view.tab=tab;
    const bestiaryTab=tab==='bestiary';
    const active=bestiaryTab?bestiaryButton:historyButton;
    for(const control of tabControls){
      control.setAttribute('aria-selected',String(control===active));
      control.tabIndex=control===active?0:-1;
    }
    root?.remove();
    const {list,detail}=menuOverview(panel,bestiaryTab?'Discovered enemies':'Recent battles',
      bestiaryTab?'Enemy entry':'Battle log entries');
    root=list.parentElement;
    root.id='chapter-records-detail';
    root.setAttribute('role','tabpanel');
    root.setAttribute('aria-labelledby',active.id);
    const records=bestiaryTab?entries:history;
    const cards=[];
    function select(index){
      const entry=records[index];
      view[tab]=bestiaryTab?entry.id:entry;
      selectMenuCard(cards,cards[index]);
      if(bestiaryTab){
        const heading=menuNode('div','overview-enemy-heading');
        heading.append(enemyArt(entry,edition),menuNode('h3','',entry.name));
        detail.replaceChildren(heading,menuNode('p','overview-muted',status(entry)));
        if(entry.description)detail.append(menuNode('p','',entry.description));
        if(entry.observed.length){
          detail.append(menuNode('h4','','Abilities'),menuNode('p','',entry.observed.map(titleCase).join(', ')));
        }
        if(entry.stats){
          detail.append(menuNode('h4','','Combat statistics'),
            menuNode('p','',Object.entries(entry.stats).map(([stat,value])=>stat.toUpperCase()+' '+value).join(' · ')+' · '+entry.xp+' XP'));
        }else{
          detail.append(menuNode('p','overview-muted','Complete statistics undiscovered.'));
        }
      }else{
        renderHistory(detail,entry.log);
        detail.prepend(menuNode('h3','',entry.enemies.join(', ')),
          menuNode('p','overview-muted',battleSummary(entry)),
          menuNode('p','overview-muted','Party · '+entry.party.join(', ')));
      }
      detail.scrollTop=0;
    }
    for(const [index,entry] of records.entries()){
      const card=button('',()=>select(index),list);
      card.className='overview-card record-card';
      card.dataset.overviewLane='list';
      if(bestiaryTab)card.append(enemyArt(entry,edition));
      const words=menuNode('span','overview-card-copy');
      words.append(menuNode('strong','',bestiaryTab?entry.name:entry.enemies.join(', ')),
        menuNode('span','overview-muted',bestiaryTab?status(entry):battleSummary(entry)));
      card.append(words);
      cards.push(card);
    }
    if(records.length){
      const selected=records.findIndex(record=>view[tab]===(bestiaryTab?record.id:record));
      select(Math.max(0,selected));
    }else{
      const empty=bestiaryTab?'No monsters discovered yet.':'No battles recorded in this session.';
      list.append(menuNode('p','',empty));
      detail.append(menuNode('p','overview-muted',bestiaryTab?'Encounter monsters to fill the Bestiary.':'Completed encounters will appear here.'));
    }
  }
  open(view.tab);
  return {focus:()=>tabControls.find(control=>control.getAttribute('aria-selected')==='true').focus()};
}
