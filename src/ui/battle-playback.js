const beat = 330;
const healingSkills = ['lyra_heal','halo_heal','healing_wave','heal','radiant_blade'];

// An action winds up before its impact. All targets of a single action share
// one impact frame, so an area attack does not play a separate hit per enemy.
export function createBattlePlayback(before, events) {
  const steps=[];
  let end=0, state=before;
  const add=(duration,action,damage,healing,actionStart,actionDuration)=>{
    steps.push({start:end,end:end+duration,state,action,damage,healing,actionStart,actionDuration});
    end+=duration;
  };
  for(let i=0;i<events.length;i++){
    const event=events[i];
    state=event.state;
    if(event.type==='state')continue;
    const impact=events[i+1]?.type==='impact' ? events[++i] : null;
    const healing=healingSkills.includes(event.skill);
    const duration=impact&&!impact.damage?.length ? beat/2 : beat;
    const actionStart=end, actionDuration=healing&&impact?duration*2:duration;
    add(duration,event,[],false,actionStart,actionDuration);
    if(impact){
      state=impact.state;
      add(duration,healing?event:null,impact.damage??[],healing,actionStart,actionDuration);
    }
  }
  const duration=Math.max(650,end);
  return {
    duration,
    frame(elapsed){
      const time=Math.max(0,elapsed);
      const step=steps.find(step=>time<step.end);
      if(step)return {...step,progress:(time-step.start)/(step.end-step.start),
        actionProgress:(time-step.actionStart)/step.actionDuration};
      return {state,damage:[],progress:0,actionProgress:0};
    },
  };
}
