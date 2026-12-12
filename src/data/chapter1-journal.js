import {caveFlags} from './gaunt-cave-redesign.js';

const entry=(id,title,description)=>({id,title,description});

const rescue=entry('rescue','Find the missing Flying Wibble','You confronted Gaunt and brought the rescued Flying Wibble out of his cave.');
const escort=entry('escort','Bring Angel home','You brought Angel safely back to Willowbrook Village.');
const report=entry('report','Report to Whiskerpaw','You told Elder Whiskerpaw what happened in Gaunt’s cave.');
const home=entry('home','Talk with your family','You spoke with Lyra’s parents about the adventure.');
const bedtime=entry('bedtime','Rest after the adventure','Lyra went to bed and completed Chapter 1.');

const finaleOrder=['escort','report','homecoming','bedtime','complete'];

export function chapterOneJournal(state,objective) {
  const flags=state.woodland?.flags??[];
  const treasures=state.treasures??[];
  const defeated=state.scriptedDefeats??[];
  const finaleIndex=finaleOrder.indexOf(state.finale);
  const ready=state.quest==='ready'||finaleIndex>=0||state.radiantUnlocked;
  const rangers=flags.includes('rangers');
  const active=[],optional=[],completed=[];
  let current=state.finale==='complete'?'':({
    escort:escort.title,report:report.title,homecoming:home.title,bedtime:bedtime.title,
  })[state.finale]??(ready?(rangers?rescue.title:'Ask the rangers'):
    ({opening:'Visit Elder Whiskerpaw',looking:'Find someone to help',tipped:'Investigate the rustling bush',escort:'Take Halo to Whiskerpaw'})[state.quest]);
  if(ready&&finaleIndex<0){
    if(state.opening?.buckCleared===false){
      current='Talk to Buck';
      objective='Speak with Buck at the east end of Willowbrook Village before leaving for the woodland.';
    } else if(state.gauntAttempted){
      objective='Return to Gaunt’s chamber when you’re ready to help the captive Flying Wibble.';
    } else if(flags.includes(caveFlags.cry)){
      objective='Follow the cry farther into Gaunt’s cave.';
    } else if(flags.includes(caveFlags.arrival)){
      objective='Explore Gaunt’s cave for signs of the missing Flying Wibble.';
    }
  }
  if(current&&objective)active.push(entry('current',current,objective));

  if(ready)completed.push(entry('halo','Help Halo','You found Halo and returned to Elder Whiskerpaw together.'));
  if(rangers)completed.push(entry('rangers','Ask the rangers','You consulted the rangers about the missing Flying Wibble.'));
  if(state.radiantUnlocked||finaleIndex>=0)completed.push(rescue);
  const homecoming=[escort,report,home,bedtime];
  completed.push(...homecoming.slice(0,Math.max(0,finaleIndex)));

  const spiritstone=treasures.includes('spiritstone');
  if(spiritstone)completed.push(entry('spiritstone','Find the Spiritstone','You collected the Spiritstone for Halo.'));
  else if(flags.includes('mary-spiritstone')){
    optional.push(entry('spiritstone','Find the Spiritstone','Mary found a Spiritstone in a clearing off Brookside Trail. Look for it when you’re ready.'));
  }
  if(defeated.includes('beetle_nest')){
    completed.push(entry('beetles','Clear the Beetle Nest','You cleared the Beetle Nest in the Rocky Foothills.'));
  } else if(flags.includes('beetle-nest-seen')){
    optional.push(entry('beetles','Clear the Beetle Nest','You found a Beetle Nest in the Rocky Foothills. You can challenge it when you’re ready.'));
  }
  return {active,optional,completed};
}
