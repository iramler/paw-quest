export const lyraAsset = path => new URL('../../assets/lyra/'+path,import.meta.url).href;

export async function loadLyraSheet(folder, filename) {
  const image = new Image();
  image.src = lyraAsset(folder+'/'+filename);
  const [,manifest] = await Promise.all([
    image.decode(),
    fetch(lyraAsset(folder+'/sprites.json')).then(response=>{
      if (!response.ok) throw new Error('Cannot load Lyra’s '+folder+' sprites');
      return response.json();
    }),
  ]);
  return {image,manifest};
}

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
