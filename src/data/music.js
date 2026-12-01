// Only approved gameplay recordings belong in this manifest.
const track = (filename,syncGroup) => ({
  url:new URL('../../assets/audio/'+filename+'.mp3',import.meta.url).href,
  syncGroup,
});
export const musicTracks = {
  willowbrook:track('willowbrook_a_place_called_home'),
  forest:track('forest_beneath_the_canopy'),
  cave:track('cave_secrets_of_the_deep','gaunts_cave'),
  gaunt:track('cave_secrets_of_the_deep_medium','gaunts_cave'),
};

const locationMusic = {
  home:'willowbrook', village:'willowbrook', elder:'willowbrook',
  lower:'forest', middle:'forest', upper:'forest', foothills:'forest',
};
const environmentMusic = {forest:'forest',cave:'cave',woodland:'forest'};

export function explorationMusic(state,map) {
  if (!state) return null;
  // The boss engine exposes radiantUnlocked on purification. The cave room
  // can pass the live battle result, or its saved completion, to this selector.
  if (state.mapId==='gaunt_room' || map?.musicRegion==='gaunt_room') {
    return state.radiantUnlocked===true ? 'cave' : 'gaunt';
  }
  return locationMusic[state.mapId]??environmentMusic[map?.musicRegion??map?.zone]??null;
}
