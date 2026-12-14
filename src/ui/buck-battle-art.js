export const buckPoseSheet={
  cell:192,footX:90,footY:175,
  poses:{idle:0,guard:1,hurt:2,cut:3,windup:4,cleave:5,sweep:6,turn:7,finish:8},
};

export function buckBattlePose(actor,frame,view,{hurt=false,won=false,reduced=false}={}){
  if(hurt||!actor.hp)return {key:'hurt'};
  if(won)return {key:'finish'};
  if(actor.defendMultiplier)return {key:'guard'};
  if(frame?.action?.actor!==actor.id||!frame.plan)return {key:'idle'};
  const {t,plan,action}=frame;
  switch(action.skill){
    case 'attack':
      return {key:t>=plan.arrive-70&&t<=plan.hold+75?'cut':'idle'};
    case 'power_slash':
      return {key:view.key==='powerReady'?'windup':view.key==='powerStrike'?'cleave':'idle'};
    case 'sweeping_slash':
      return {key:view.key==='slash'?'sweep':'idle'};
    case 'whirlwind': {
      if(t<plan.arrive||t>plan.hold)return {key:'idle'};
      if(reduced||t>=plan.impact)return {key:'sweep'};
      return {key:view.flip?'turn':'sweep',flip:view.flip,squash:Math.max(.76,view.squash??1)};
    }
    case 'blade_storm':
      if(t<plan.arrive||t>plan.hold)return {key:'idle'};
      if(reduced||t>=plan.impact)return {key:'cleave'};
      return {key:view.flip?'cut':'turn',flip:!view.flip};
    case 'defend': return {key:'guard'};
    default: return {key:'idle'};
  }
}
