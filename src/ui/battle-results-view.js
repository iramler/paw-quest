import {celebratoryDialoguePortrait} from '../data/dialogue-portraits.js';
import {characterPortrait} from './character-portrait.js';
import {titleCase,specialDescription} from './battle-session.js';
import {victoryProgression} from './battle-progression.js';
import {node} from './battle-interface-view.js';

export function battleResultScreens(progress,chapter1,combo){
  if(!progress)return [{summary:true}];
  if(progress.individual){
    const pages=progress.individual.flatMap(({name,...personal})=>
      battleResultScreens(personal,chapter1,false).map(screen=>({...screen,summary:false,recipient:name,gained:personal.gained,notes:personal.notes})));
    return [...pages,...(combo?[{combo}]:[]),{summary:true}];
  }
  const pages=progress.stages.flatMap((stage,i)=>{
    const gain=progress.levelPages[i];
    if(!gain)return [{stage,summary:chapter1}];
    const details=gain.heroes.flatMap(hero=>[
      {hero,level:gain.level},
      ...(chapter1?hero.learned.map(ability=>({hero,ability,level:gain.level})):[]),
    ]);
    return [{stage},{level:gain.level},...details];
  });
  if(combo)pages.splice(0,1,{...pages[0],summary:true},{combo});
  return pages;
}

export function showBattleResults(box,{start,state,data,finish,audio,reduced,edition,practice=false,manualDetails=()=>false}) {
  const victory=['victory','released'].includes(state.outcome);
  const progress=victory&&!practice?victoryProgression(start,state,data):null;
  const combo=edition&&victory&&state.bossStory&&state.radiantUnlocked?'radiant_blade':null;
  const screens=battleResultScreens(progress,!!edition,combo);
  let index=0, elapsed=0, bar, timer, focus;

  function advancingButton(label,activate) {
    const button=node('button','',label);
    button.type='button';
    button.onclick=activate;
    box.append(button);
    return button;
  }
  function next() {
    if(index===screens.length-1){finish();return;}
    index++;
    render(true);
  }
  function render(moveFocus) {
    const {stage,level,hero,summary,recipient,gained,notes,ability,combo:learnedCombo}=screens[index];
    elapsed=0;
    timer=Infinity;
    bar=null;
    box.replaceChildren();
    box.hidden=false;
    box.classList.toggle('level-celebration',!!level&&!hero&&!reduced());
    box.classList.toggle('ability-learned',!!(ability||learnedCombo));
    box.append(node('h2','',learnedCombo?'Combo Learned!':ability?'Ability Learned!':summary?(practice?'Practice complete':{victory:'Victory',released:'Let Go',defeat:'The party fell',fled:'Escaped'}[state.outcome]):
      (stage?(recipient?recipient+' · Experience':'Party experience'):hero?hero.name+' · Level '+level:(recipient??'Party')+' reaches level '+level+'!')));
    if(summary&&progress?.individual){
      for(const actor of progress.individual){
        box.append(node('p','',actor.name+' · +'+actor.gained+' XP · Level '+actor.to));
      }
    }
    if(stage) {
      box.append(node('p','',(recipient?'+'+gained+' XP · ':progress.gained?'+'+progress.gained+' XP · ':'')+'Level '+stage.level));
      if(notes?.length)box.append(node('p','',notes.join(' · ')));
      bar=node('progress','shared-xp');
      bar.setAttribute('aria-label',recipient?recipient+' experience':'Shared party experience');
      bar.max=1;
      bar.value=reduced()?stage.to:stage.from;
      box.append(bar,node('p','',stage.level===stage.cap?recipient?'Level cap reached':'Chapter level cap reached':stage.xp+' / '+stage.required+' XP'));
    } else if(ability||learnedCombo) {
      if(learnedCombo)audio.celebrateLevel();
      const details=node('div','learned-ability-details');
      const actorId=hero?.id??'lyra';
      const image=celebratoryDialoguePortrait(actorId)||characterPortrait(actorId);
      if(image){
        const portrait=node('img','level-portrait level-portrait-dialogue');
        portrait.src=image;
        portrait.alt='';
        details.append(portrait);
      }
      const description=node('div','learned-ability-copy');
      const id=learnedCombo??ability;
      description.append(node('h3','',titleCase(id)),
        node('p','',specialDescription(id,data.skills[id])));
      if(learnedCombo)description.append(node('p','','Lyra and Halo can use it together in battle.'));
      details.append(description);
      box.append(details);
    } else if(hero) {
      const details=node('div','level-up-details');
      const celebration=edition&&celebratoryDialoguePortrait(hero.id);
      const image=celebration||characterPortrait(hero.id);
      if(image){
        const portrait=node('img','level-portrait');
        if(celebration)portrait.classList.add('level-portrait-dialogue');
        portrait.src=image;
        portrait.alt='';
        details.append(portrait);
      }
      const table=node('dl','stat-gains');
      for (const [stat,value] of Object.entries(hero.current)) {
        const before=hero.previous[stat], increase=value-before;
        table.append(node('dt','',stat.toUpperCase()),node('dd','',before+' → '+value+' (+'+increase+')'));
      }
      details.append(table);
      box.append(details);
      if(!edition)for(const id of hero.learned){
        box.append(node('p','new-special','Ability learned · '+titleCase(id)+' · '+specialDescription(id,data.skills[id])));
      }
      if(!hero.learned.length&&!manualDetails())timer=3800;
    } else if(level) {
      audio.celebrateLevel();
      box.append(node('p','',recipient?recipient+' grows stronger.':'The party grows stronger.'));
      if(!manualDetails())timer=1800;
    }
    const final=index===screens.length-1;
    focus=advancingButton(final?'Continue':'Next',next);
    if(!final&&(!combo||index>1))advancingButton('Skip to summary',()=>{index=screens.length-1;render(true);});
    if(moveFocus)focus.focus({preventScroll:true});
  }
  render(true);
  return {
    focus:()=>focus.focus({preventScroll:true}),
    update(ms) {
      elapsed+=ms;
      const {stage}=screens[index];
      if(bar&&stage&&!reduced())bar.value=stage.from+(stage.to-stage.from)*Math.min(1,elapsed/1800);
      if(elapsed>=timer)next();
    },
  };
}
