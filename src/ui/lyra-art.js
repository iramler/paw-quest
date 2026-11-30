export function walkCell(manifest, facing, elapsed) {
  const {directions,walkSequence,idleFrame,frameDurationMs,indexBase}=manifest;
  const frame=elapsed===null ? idleFrame : walkSequence[Math.floor(elapsed/frameDurationMs)%walkSequence.length];
  return [frame-indexBase,directions.indexOf(facing)];
}

const skillPoses = {
  attack:['slash'], sweeping_slash:['slash'], power_slash:['heavy','slash'],
  lyra_heal:['cast'], defend:['defend'], radiant_blade:['raise','heavy','slash'],
};
export function lyraBattlePoses(events) {
  return events.flatMap(event=>{
    if (event.actor!=='lyra') return [];
    if (event.type==='damage') return ['hurt'];
    return skillPoses[event.skill]??[];
  }).filter((pose,i,poses)=>i===0||pose!==poses[i-1]);
}
