import {caveMusicAt} from './gaunt-cave-redesign.js';
import {deepWoodlandId,rockyFoothillsId,woodlandEdition} from './woodland-phase1.js';

// Only approved gameplay recordings belong in this manifest.
const track = (filename,options) => ({
  url:new URL('../../assets/audio/'+filename+'.mp3',import.meta.url).href,
  ...options,
});
export const titleMusic='title';
const woodlandTrack=(variant='')=>track('forest_beneath_the_canopy'+variant,{syncGroup:'woodland_canopy',gapless:true});
const caveTrack=filename=>track(filename,{syncGroup:'redesigned_cave',gapless:true});
export const musicTracks = {
  [titleMusic]:track('title_small_paws_great_adventures'),
  willowbrook:track('willowbrook_a_place_called_home'),
  forest:track('forest_beneath_the_canopy'),
  woodland_original:woodlandTrack(),
  woodland_light:woodlandTrack('_corruption_light'),
  woodland_medium:woodlandTrack('_corruption_medium'),
  woodland_high:woodlandTrack('_corruption_high'),
  cave:track('cave_secrets_of_the_deep',{syncGroup:'gaunts_cave'}),
  gaunt:track('cave_secrets_of_the_deep_medium',{syncGroup:'gaunts_cave'}),
  cave_original:caveTrack('cave_secrets_of_the_deep'),
  cave_light:caveTrack('cave_secrets_of_the_deep_light'),
  cave_medium:caveTrack('cave_secrets_of_the_deep_medium'),
  cave_high:caveTrack('cave_secrets_of_the_deep_high'),
};

const locationMusic = {
  home:'willowbrook', village:'willowbrook', elder:'willowbrook',
  lower:'forest', middle:'forest', upper:'forest', foothills:'forest',
};
// Forest masters measure -27.9 to -28.3 LUFS vs Willowbrook at -11.8.
// +15.6 dB keeps the woods a little softer and the loudest true peak below -1 dB.
export function v2ExplorationTracks() {
  const tracks={...musicTracks};
  for(const [id,track] of Object.entries(musicTracks)){
    if(id==='forest'||id.startsWith('woodland_'))tracks[id]={...track,gain:6};
  }
  return tracks;
}

const environmentMusic = {forest:'forest',cave:'cave',gaunts_cave:'cave',woodland:'forest'};

export function explorationMusic(state,map) {
  if (!state) return null;
  if(map?.caveLayout){
    const variant=caveMusicAt(state.x,state.y,state.radiantUnlocked)??'original';
    return 'cave_'+variant;
  }
  // The boss engine exposes radiantUnlocked on purification. The cave room
  // can pass the live battle result, or its saved completion, to this selector.
  if (state.mapId==='gaunt_room' || map?.musicRegion==='gaunt_room') {
    return state.radiantUnlocked===true ? 'cave' : 'gaunt';
  }
  if(state.edition===woodlandEdition&&map?.zone==='woodland'){
    if(!state.radiantUnlocked&&state.mapId===deepWoodlandId)return 'woodland_light';
    if(!state.radiantUnlocked&&state.mapId===rockyFoothillsId)return 'woodland_medium';
    return 'woodland_original';
  }
  return locationMusic[state.mapId]??environmentMusic[map?.musicRegion??map?.zone]??null;
}

// Battle recordings are loaded on demand. The gain values are provisional
// playback trims for the louder new masters, independent of the music preference.
const battleTrack = (filename,options) => track('battle/'+filename,options);
// PT5-001: the arranged masters repeat at 132 BPM. These matching
// PCM positions span 32 bars and end just before the master fades.
const regularBattleLoop={gain:.50,gapless:true,loopStart:346359/24000,loopEnd:1742723/24000};
export const encounterMusicTracks = {
  battle_forest:battleTrack('battle_forest_arranged',regularBattleLoop),
  battle_cave:battleTrack('battle_cave_arranged',regularBattleLoop),
  gaunt_main:battleTrack('gaunt_wings_of_dread_main',{syncGroup:'wings_of_dread',bpm:148,gain:.38}),
  gaunt_frantic:battleTrack('gaunt_wings_of_dread_frantic',{syncGroup:'wings_of_dread',bpm:184,gain:.44,fadeMs:350}),
};
export const battleMusicTracks = {
  victory:battleTrack('paws_of_triumph',{loopStart:1.90739229,loopEnd:17.14548753}),
  level:battleTrack('rising_paws',{loop:false}),
  defeat:battleTrack('a_moment_to_rest',{loop:false}),
};

const woodlandBattle={track:'battle_forest'};
const areaBattles={woodland:woodlandBattle,cave:{track:'battle_cave'}};
const scriptedBattles={
  gaunt:{track:'gaunt_main',phases:[{
    track:'gaunt_frantic',dialogue:'gaunt-frantic',
    // Captive failure has no dialogue cue in combat. Its scripted response
    // is the Wing Buffet launched after the captive has fallen.
    response:{enemy:'gaunt',skill:'wing_buffet',fallen:'angel'},
  }]},
};

export function encounterSoundtrack(region,encounterId) {
  if(Object.hasOwn(scriptedBattles,encounterId))return scriptedBattles[encounterId];
  return Object.hasOwn(areaBattles,region)?areaBattles[region]:woodlandBattle;
}

export function encounterPhaseTrack(soundtrack,dialogue,frame) {
  return soundtrack?.phases?.find(({dialogue:cue,response})=>{
    if (cue&&cue===dialogue) return true;
    const action=frame?.action;
    if (!response||action?.skill!==response.skill) return false;
    const foes=action.state?.foes??[];
    return foes.some(foe=>foe.definition===response.enemy&&foe.id===action.actor)&&
      foes.some(foe=>foe.definition===response.fallen&&foe.hp===0);
  })?.track;
}

export const chapterSceneTracks={introduction:null,ending:'victory'};
