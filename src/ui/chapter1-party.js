import {cumulativeXp} from '../engine/calculations.js';
import {castFieldSpecial,fieldRestoration,fieldSkills} from '../engine/restoration.js';
import {dialoguePortraitSets,resolveDialoguePortrait} from '../data/dialogue-portraits.js';
import {specialDescription,titleCase} from './battle-session.js';
import {characterPortrait} from './character-portrait.js';
import {menuNode,menuOverview,selectMenuCard} from './chapter1-menu-layout.js';

const targetLabels={enemy:'One enemy',enemies:'All enemies',ally:'One ally',allies:'All allies',self:'Caster'};

export function memberAbilities(member,data,radiantUnlocked) {
  const abilities=(data.characters[member.id]?.skills??[]).filter(id=>data.skills[id]&&
    (data.skills[id].level??1)<=member.level).map(id=>{
      const skill=data.skills[id];
      return {id,name:titleCase(id),cost:skill.mp+' MP',target:targetLabels[skill.target],description:specialDescription(id,skill)};
    });
  const combo=data.combos?.radiant_blade;
  if(radiantUnlocked&&combo?.participants.includes(member.id)){
    abilities.push({id:'radiant_blade',name:'Radiant Blade',cost:combo.mpEach+' MP each',
      target:targetLabels[combo.target],description:'A combined strike that heals the party.'});
  }
  return abilities;
}

function panelArtwork(member,button,directPortraits) {
  const artwork=menuNode('div','overview-portrait');
  const set=dialoguePortraitSets[member.id];
  const fallback=characterPortrait(member.id);
  if(!set&&!fallback)return artwork;
  const image=menuNode('img');
  image.alt='';
  if(!set){image.src=fallback;artwork.append(image);return artwork;}
  if(directPortraits){
    const advance=button('Next portrait',()=>step(1),artwork);
    advance.className='portrait-cycle';
    advance.dataset.primaryAction='';
    advance.dataset.overviewLane='detail';
    advance.setAttribute('aria-label','Next portrait for '+member.name);
    advance.prepend(image);
  }else artwork.append(image);
  const expressions=[set.fallback,...set.expressions.filter(value=>value!==set.fallback)];
  let index=0;
  const picker=menuNode('div','portrait-picker');
  const label=menuNode('span');
  label.setAttribute('aria-live','polite');
  function step(offset) {
    index=(index+offset+expressions.length)%expressions.length;
    const expression=expressions[index];
    image.src=resolveDialoguePortrait([member.id,,, {expression}]).url;
    label.textContent=titleCase(expression);
  }
  const previous=button('‹',()=>step(-1),picker);
  previous.setAttribute('aria-label','Previous expression');
  const next=button('›',()=>step(1),picker);
  next.setAttribute('aria-label','Next expression');
  picker.insertBefore(label,next);
  for(const control of [previous,next])control.dataset.overviewLane='detail';
  artwork.append(picker);
  step(0);
  return artwork;
}

export function mountChapter1Party({panel,data,directPortraits=false,party,radiantUnlocked,selected,button,meter,onSelect,apply}){
  const {list,detail}=menuOverview(panel,'Party members','Character details');
  const cards=new Map();
  const cap=data.balance.individualXp?data.balance.globalCap:Math.min(data.balance.chapterCap,data.balance.globalCap);
  const current=()=>party().find(member=>member.id===selected)??party()[0];
  function choose(id) {
    selected=id;
    onSelect(id);
    list.dataset.targeting='false';
    showMember();
  }
  for(const member of party()){
    const card=button('',()=>choose(member.id),list);
    card.className='overview-card party-overview-card';
    card.dataset.overviewLane='list';
    cards.set(member.id,card);
  }
  function updateCards(){
    for(const member of party()){
      const card=cards.get(member.id);
      const portrait=characterPortrait(member.id);
      const content=menuNode('div','party-card-content');
      if(portrait){
        const img=menuNode('img');
        img.src=portrait;
        img.alt='';
        card.replaceChildren(img,content);
      }else card.replaceChildren(content);
      content.append(menuNode('strong','',member.name),menuNode('span','overview-muted','Level '+member.level));
      if(directPortraits)content.append(menuNode('span','profile-link','View profile ›'));
      const prior=cumulativeXp(member.level,data.balance);
      const end=cumulativeXp(Math.min(cap,member.level+1),data.balance);
      meter('HP',member.hp,member.stats.hp,content);
      meter('MP',member.mp,member.stats.mp,content);
      meter('XP',member.xp-prior,end-prior,content);
    }
    selectMenuCard(cards.values(),cards.get(current().id));
  }
  function detailButton(label,action,parent=detail,{disabled=false,primary=false}={}){
    const control=button(label,action,parent);
    control.dataset.overviewLane='detail';
    if(primary)control.dataset.primaryAction='';
    control.disabled=disabled;
    return control;
  }
  function showTargets(ability,feedback='',requestedTarget){
    const member=current();
    const plan=fieldRestoration(party(),member.id,ability.id,data);
    const multi=plan.skill.target==='allies';
    list.dataset.targeting='true';
    detail.replaceChildren(menuNode('h3','',ability.name+' · '+member.name),
      menuNode('p','overview-muted',ability.cost+' · '+ability.target));
    const back=detailButton('Back to abilities',()=>showMember(ability.id));
    const status=menuNode('p','overview-feedback',feedback||plan.reason);
    status.setAttribute('role','status');
    detail.append(status);
    const controls=menuNode('div','overview-targets');
    detail.append(controls);
    function cast(target) {
      const result=castFieldSpecial(party(),member.id,ability.id,target,data);
      if(result.reason){showTargets(ability,result.reason,target);return;}
      apply(result,plan.skill);
      const feedback=result.changes.map(change=>change.name+
        (change.revived?' revived with ':' recovered ')+change.hp+' HP').join(' · ');
      showTargets(ability,feedback+' · '+result.mp+' MP spent',target);
    }
    let first, repeat;
    for(const {actor,reason} of plan.targets){
      const label=actor.name+' · HP '+actor.hp+'/'+actor.stats.hp+(reason?' · '+reason:'');
      if(multi)controls.append(menuNode('p','',label));
      else{
        const target=detailButton(label,()=>cast(actor.id),controls,{disabled:!!(plan.reason||reason),primary:true});
        if(!target.disabled){
          first??=target;
          if(requestedTarget===actor.id)repeat=target;
        }
      }
    }
    if(multi)first=detailButton('Cast on eligible allies',()=>cast(),controls,{disabled:!!plan.reason,primary:true});
    updateCards();
    detail.scrollTop=0;
    (repeat??(first?.disabled?null:first)??back).focus();
  }
  function showMember(focusAbility){
    const member=current();
    updateCards();
    list.dataset.targeting='false';
    detail.scrollTop=0;
    const summary=menuNode('div','overview-member');
    const stats=menuNode('div','overview-member-stats');
    stats.append(menuNode('h3','',member.name));
    const attributes=menuNode('dl','overview-attributes');
    for(const [name,key] of [['Attack','atk'],['Defense','def'],['Speed','spd']]){
      attributes.append(menuNode('dt','',name),menuNode('dd','',String(member.stats[key])));
    }
    stats.append(attributes);
    const upgrades=Object.entries(member.bonuses??{}).map(([stat,value])=>'+'+value+' '+stat.toUpperCase());
    stats.append(menuNode('p','overview-muted',upgrades.length?'Permanent upgrades · '+upgrades.join(', '):'No permanent upgrades yet.'));
    summary.append(stats,panelArtwork(member,button,directPortraits));
    detail.replaceChildren(summary,menuNode('h4','','Learned abilities'));
    const field=new Set(data.characters[member.id]?fieldSkills(member,data):[]);
    const abilities=memberAbilities(member,data,radiantUnlocked);
    let refocus;
    for(const ability of abilities){
      const section=menuNode('section','overview-ability');
      const plan=field.has(ability.id)?fieldRestoration(party(),member.id,ability.id,data):null;
      section.append(menuNode('strong','',ability.name),menuNode('span','overview-muted',ability.cost+' · '+ability.target),
        menuNode('p','',ability.description));
      if(plan) {
        const use=detailButton('Use '+ability.name,()=>showTargets(ability),section,{disabled:!!plan.reason,primary:true});
        if(plan.reason)section.append(menuNode('p','overview-muted',plan.reason));
        if(ability.id===focusAbility)refocus=use.disabled?detail:use;
      }
      detail.append(section);
    }
    if(!abilities.length)detail.append(menuNode('p','','No learned abilities yet.'));
    refocus?.focus();
  }
  showMember();
  return {focus:()=>cards.get(current().id).focus(),back:()=>{
    if(list.dataset.targeting!=='true')return false;
    detail.querySelector('button')?.click();
    return true;
  }};
}
