// These poses follow the existing action playback. Formation and combat state
// still belong to the battle engine and its presentation snapshot.
export const gauntBattlePoses=['idle','attack','buffet','drain','hurt','collapsed','frantic','purified'];

export function gauntArtUrl(area,pose) {
  return new URL('../../assets/gaunt/'+area+'/'+pose+'.webp',import.meta.url).href;
}

export function gauntBattlePose(actor,action,{hurt=false,sceneCue}={}) {
  if(actor.purified)return 'purified';
  if(actor.collapsed&&action?.actor!==actor.id)return 'collapsed';
  if(hurt)return 'hurt';
  if(action?.actor===actor.id) {
    if(action.skill==='wing_buffet')return 'buffet';
    if(action.skill==='heal')return 'drain';
    if(action.skill==='attack')return 'attack';
  }
  return sceneCue==='gaunt-stirs'?'frantic':'idle';
}
