import {castFieldSpecial,fieldRestoration,fieldSkills} from '../engine/restoration.js';
import {titleCase,specialDescription} from './battle-session.js';

export function openFieldSpecials({data,party,apply,begin,back,heading,line,button}) {
  function screen(title,returnTo,feedback) {
    begin();
    heading(title,returnTo);
    if(feedback)line(feedback).setAttribute('role','status');
  }
  const resources=actor=>actor.name+' · HP '+actor.hp+'/'+actor.stats.hp+' · MP '+actor.mp+'/'+actor.stats.mp;
  function option(label,choose,reason) {
    const control=button(label,()=>{if(!reason)choose();});
    control.classList.add('choice');
    if(reason)control.setAttribute('aria-disabled','true');
    return control;
  }
  function recipients(caster,id,focus,feedback) {
    const plan=fieldRestoration(party(),caster.id,id,data);
    const multi=plan.skill.target==='allies';
    screen(titleCase(id)+' · '+caster.name,()=>skills(caster.id,id),feedback);
    if(multi)line('Affects every eligible ally.');
    function cast(target) {
      const result=castFieldSpecial(party(),caster.id,id,target,data);
      if(result.reason){recipients(caster,id,target,result.reason);return;}
      apply(result,plan.skill);
      const message=result.changes.map(change=>change.name+(change.revived?' revived with ':' recovered ')+change.hp+' HP').join(' · ');
      recipients(caster,id,target,message+' · '+result.mp+' MP spent');
    }
    line(resources(party().find(actor=>actor.id===caster.id))+' · '+plan.skill.mp+' MP per cast');
    for(const {actor,reason} of plan.targets) {
      if(multi)line(resources(actor)+(reason?' · '+reason:''));
      else {
        const b=option(resources(actor)+(reason?' · '+reason:''),()=>cast(actor.id),plan.reason||reason);
        if(actor.id===focus)b.focus();
      }
    }
    if(multi){
      const b=option('Cast '+titleCase(id)+' on eligible allies'+(plan.reason?' · '+plan.reason:''),()=>cast(),plan.reason);
      if(feedback)b.focus();
    }
    else if(plan.reason)line(plan.reason);
  }
  function skills(casterId,focus) {
    const caster=party().find(actor=>actor.id===casterId);
    screen(caster.name+' · Abilities',selectCaster);
    line(resources(caster));
    for(const id of fieldSkills(caster,data)){
      const {skill,reason}=fieldRestoration(party(),caster.id,id,data);
      const b=option([titleCase(id),skill.mp+' MP',specialDescription(id,skill),reason].filter(Boolean).join(' · '),()=>recipients(caster,id),reason);
      if(id===focus)b.focus();
    }
  }
  function selectCaster() {
    screen('Abilities',back);
    for(const caster of party()){
      const reason=!caster.hp?'Knocked out':!fieldSkills(caster,data).length?'No learned field abilities':'';
      option(resources(caster)+(reason?' · '+reason:''),()=>skills(caster.id),reason);
    }
  }
  selectCaster();
}
