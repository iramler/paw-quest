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
const environmentMusic = {forest:'forest',cave:'cave',gaunts_cave:'cave',woodland:'forest'};

export function explorationMusic(state,map) {
  if (!state) return null;
  // The boss engine exposes radiantUnlocked on purification. The cave room
  // can pass the live battle result, or its saved completion, to this selector.
  if (state.mapId==='gaunt_room' || map?.musicRegion==='gaunt_room') {
    return state.radiantUnlocked===true ? 'cave' : 'gaunt';
  }
  return locationMusic[state.mapId]??environmentMusic[map?.musicRegion??map?.zone]??null;
}

// Results recordings are loaded only when a battle result or audition uses them.
const result = (filename,options) => ({
  url:new URL('../../assets/audio/battle/'+filename+'.mp3',import.meta.url).href,
  ...options,
});
export const battleMusicTracks = {
  victory:result('paws_of_triumph',{loopStart:1.90739229,loopEnd:17.14548753}),
  level:result('rising_paws',{loop:false}),
  defeat:result('a_moment_to_rest',{loop:false}),
};

// Assign approved track IDs here when dedicated recordings are available.
export const chapterSceneTracks={introduction:null,battle:null,boss:null};
