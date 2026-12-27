import test from 'node:test';
import {finaleScenes,chapterOneBattleScenes,chamberConfrontation} from '../src/data/chapter-finale.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {audioDefaults,audioPreferences,createAudioManager} from '../src/ui/audio-manager.js';
import {v2ExplorationTracks,battleMusicTracks,encounterMusicTracks,encounterPhaseTrack,encounterSoundtrack,explorationMusic,musicTracks,titleMusic} from '../src/data/music.js';

const flush=()=>new Promise(resolve=>setImmediate(resolve));
function fixture() {
  let time=0;
  const created=[],effects=[];
  const playback={block:false,notice:0,fx:0,delay:null,unavailable:new Set()};
  const backend={
    resume(){},stopEffects(){},
    create(url,position,track) {
      const voice={url,track,position:position(),paused:true,starts:0,weight:0,
        restart(){this.position=0;},
        async play() {
          this.starts++;
          if (playback.block) throw Object.assign(new Error(),{name:'NotAllowedError'});
          if (playback.unavailable.has(url)) throw new Error('Recording failed');
          if(playback.delay)await playback.delay;
          this.paused=false;
        },
        pause(){this.paused=true;},
        dispose(){this.pause();this.disposed=true;},
        setVolume(value){this.weight=value;},
      };
      created.push(voice);
      return voice;
    },
    setEffectsVolume(value){playback.fx=value;},playEffect:url=>effects.push(url),
  };
  const audio=createAudioManager({tracks:{...musicTracks,...encounterMusicTracks,...battleMusicTracks},backend,now:()=>time,onBlocked:()=>playback.notice++});
  return {audio,created,playback,effects,advance(ms){time+=ms;audio.update();}};
}

test('music assignments keep the same track across like areas and isolate cave corruption',()=>{
  for (const mapId of ['home','elder','village']) assert.equal(explorationMusic({mapId}),'willowbrook');
  for (const mapId of ['lower','middle','upper','foothills']) assert.equal(explorationMusic({mapId}),'forest');
  assert.equal(explorationMusic({mapId:'future-forest'},{musicRegion:'forest'}),'forest');
  assert.equal(explorationMusic({mapId:'first_cave_room'},{zone:'cave'}),'cave');
  assert.equal(explorationMusic({mapId:'gaunt_room'}),'gaunt');
  assert.equal(explorationMusic({mapId:'gaunt_room',radiantUnlocked:true}),'cave');
  assert.equal(explorationMusic({mapId:'another_cave_room'},{zone:'cave'}),'cave');
  assert.equal(explorationMusic({mapId:'village',radiantUnlocked:true}),'willowbrook');
  assert.equal(explorationMusic(null),null);
});

test('the base music and the new battle recordings match the approved originals',()=>{
  const checksums={
    title:'ef623299f7083e4628a8f5f217fc83f9fb130a8524d7a267093a4fc47722c2f6',
    willowbrook:'20a51779ec551809b1a4071024c75643430930759b13d5a5327ed9bc15becf82',
    forest:'44a1a5e51cbfa85dcbbeb94618542c6e91ae33317390c30df0d93e07249b94c4',
    woodland_original:'44a1a5e51cbfa85dcbbeb94618542c6e91ae33317390c30df0d93e07249b94c4',
    woodland_light:'de6229ba97e06dd52167ece38c54572e57f4d65cf3b5f609ef3c4bcaf53822c5',
    woodland_medium:'7443243773c99daf6b0622161fa1497b4a20c0e520be87879eb82fcaf5843be9',
    woodland_high:'73f344139288f83220a21e36c4101d4530cdc1c5eb21f10052cdc117b29aa7db',
    cave:'08fb40d5c88a0989da0173e0d2adc729f747a1d3c51180918f952acd5a80551e',
    gaunt:'97d06ceee0c541ff138badfd147045436ed0c19d867e96a126e4d0becbecc9e0',
    cave_original:'08fb40d5c88a0989da0173e0d2adc729f747a1d3c51180918f952acd5a80551e',
    cave_light:'4fb7dc88d2a32d265205e5d53c9db21970c2b7c86c52177c2b8a1f788462e858',
    cave_medium:'97d06ceee0c541ff138badfd147045436ed0c19d867e96a126e4d0becbecc9e0',
    cave_high:'2719ec8310d22c05942ffe3ade3d1926b794375809bd3215bb2cc25da9af2fba',
    battle_forest:'134798d87fad54e60684469c68a6786ea7720f0693a4a0fcb863e8e6e6927389',
    battle_cave:'909b1de09f03e0731a958800163a57b7740f2bb82d03afb53421c4e2450b0f68',
    gaunt_main:'6eca3df812932fbdb1261acdfd6e5741e664694ae81bf6228b1667714103314b',
    gaunt_frantic:'8788302cedf01898ddd5a8f1f5c4289941f1e5b98a75ca9b01bcd612a5b6774a',
  };
  const tracks={...musicTracks,...encounterMusicTracks};
  assert.deepEqual(Object.keys(tracks),Object.keys(checksums));
  for (const [id,track] of Object.entries(tracks)) {
    assert.doesNotMatch(track.url,/reference|\(1\)/);
    assert.equal(createHash('sha256').update(readFileSync(new URL(track.url))).digest('hex'),checksums[id]);
  }
});

test('autoplay failure can recover on interaction without making another element',async()=>{
  const {audio,created,playback,advance}=fixture();
  playback.block=true;
  audio.setExploration(titleMusic);
  assert.equal(created.length,0);
  audio.unlock();
  await flush();
  assert.equal(playback.notice,1);
  assert.equal(created[0].paused,true);
  playback.block=false;
  audio.unlock();
  await flush();
  advance(1500);
  assert.equal(created.length,1);
  assert.equal(created[0].paused,false);
  assert.equal(created[0].weight,.5);
});

test('a repeated location preserves playback and interrupted crossfades leave at most two voices',async()=>{
  const {audio,created,advance}=fixture();
  audio.unlock();
  audio.setExploration('willowbrook');
  await flush();
  advance(1500);
  audio.setExploration('willowbrook');
  assert.equal(created[0].starts,1);
  audio.setExploration('forest');
  await flush();
  advance(750);
  assert.equal(created[0].weight,.25);
  assert.equal(created[1].weight,.25);
  audio.setExploration('cave');
  assert.equal(created.filter(v=>!v.disposed).length,2);
  await flush();
  advance(1500);
  assert.deepEqual(created.filter(v=>!v.disposed).map(v=>v.weight),[.5]);
});

test('cave variants seek to each other and an override restores exploration position',async()=>{
  const {audio,created,advance}=fixture();
  audio.unlock();
  audio.setExploration('cave');
  await flush();
  advance(1500);
  created[0].position=43.5;
  audio.setExploration('gaunt');
  assert.equal(created[1].position,43.5);
  await flush();
  advance(1500);
  created[1].position=50;
  audio.setExploration('cave');
  assert.equal(created[2].position,50);
  await flush();
  advance(1500);
  const restore=audio.override('forest');
  await flush();
  advance(1500);
  restore();
  assert.equal(created.at(-1).position,50);
  await flush();
  advance(1500);
  assert.equal(created.at(-1).url,musicTracks.cave.url);
});

test('independent settings update volumes without restarting and visibility resumes the active element',async()=>{
  const {audio,created,advance,playback,effects}=fixture();
  assert.deepEqual(audioPreferences(),audioDefaults);
  assert.equal(audioPreferences({sound:false}).effectsMuted,true);
  audio.unlock();
  audio.setExploration('forest');
  await flush();
  advance(1500);
  audio.setPreferences({musicVolume:65,effectsVolume:85,musicMuted:true});
  assert.equal(created[0].weight,0);
  assert.equal(playback.fx,.85);
  audio.playEffect('example');
  audio.setPreferences({musicVolume:65,effectsVolume:85,effectsMuted:true});
  assert.equal(created[0].weight,.65);
  assert.equal(playback.fx,0);
  audio.playEffect('quiet');
  assert.deepEqual(effects,['example']);
  assert.equal(created[0].starts,1);
  created[0].position=10;
  audio.setHidden(true);
  assert.equal(created[0].paused,true);
  audio.setHidden(false);
  await flush();
  assert.equal(created.length,1);
  assert.equal(created[0].paused,false);
  assert.equal(created[0].position,10);
});

test('an incoming voice can buffer while a previous fade completes',async()=>{
  const {audio,created,advance,playback}=fixture();
  audio.unlock();
  audio.setExploration('willowbrook');
  await flush();
  advance(400);
  let unbuffer;
  playback.delay=new Promise(resolve=>{unbuffer=resolve;});
  audio.setExploration('forest');
  advance(1200);
  assert.equal(created[0].weight,.5);
  assert.equal(created[1].weight,0);
  assert.equal(created[1].disposed,undefined);
  unbuffer();
  await flush();
  advance(1500);
  assert.equal(created[0].disposed,true);
  assert.equal(created[1].weight,.5);
});


test('title stays in place across associated menus, crossfades to play and returns',async()=>{
  const {audio,created,advance}=fixture();
  audio.setExploration(titleMusic);
  audio.unlock();
  await flush();
  advance(1500);
  created[0].position=11;
  audio.setExploration(titleMusic);
  assert.equal(created.length,1);
  assert.equal(created[0].position,11);
  audio.setExploration('willowbrook');
  await flush();
  advance(750);
  assert.deepEqual(created.map(voice=>voice.weight),[.25,.25]);
  advance(750);
  audio.setExploration(titleMusic);
  assert.equal(created.at(-1).url,musicTracks.title.url);
  assert.equal(created.at(-1).position,11);
});

test('ordinary and scripted forest encounters share an arrangement, with a separate cave and boss assignment',()=>{
  assert.equal(encounterSoundtrack('woodland').track,'battle_forest');
  assert.equal(encounterSoundtrack('woodland','guard_boar').track,'battle_forest');
  assert.equal(encounterSoundtrack('home','practice').track,'battle_forest');
  assert.equal(encounterSoundtrack('cave').track,'battle_cave');
  assert.equal(encounterSoundtrack('cave','gaunt').track,'gaunt_main');
  for (const region of ['forest','cave']) {
    const {url,gain,gapless,loopStart,loopEnd}=encounterMusicTracks['battle_'+region];
    assert.ok(url.endsWith('/battle_'+region+'_arranged.mp3'));
    assert.equal(gain,.50);
    assert.equal(gapless,true);
    assert.equal(Math.round(loopStart*24000),346359);
    assert.equal(Math.round(loopEnd*24000),1742723);
  }
});

test('Gaunt music follows the presented frantic dialogue and terminal captive response',()=>{
  const music=encounterSoundtrack('cave','gaunt');
  const foes=[{id:'enemy_0',definition:'gaunt',hp:1},{id:'enemy_1',definition:'angel',hp:50}];
  const frame={action:{actor:'enemy_0',skill:'wing_buffet',state:{foes}}};
  assert.equal(encounterPhaseTrack(music,'forcedHealing',frame),undefined);
  assert.equal(encounterPhaseTrack(music,'frantic'),undefined);
  for(const pages of [chamberConfrontation,...Object.values(chapterOneBattleScenes)]){
    for(const page of pages)assert.equal(encounterPhaseTrack(music,page[2]),undefined);
  }
  const cues=finaleScenes.frantic.map(page=>encounterPhaseTrack(music,page[2],frame));
  assert.deepEqual(cues,[undefined,undefined,'gaunt_frantic',undefined]);
  assert.match(finaleScenes.frantic[2][1],/Stay back!/);
  assert.equal(encounterPhaseTrack(music,'learned'),undefined);
  assert.equal(encounterPhaseTrack(music,undefined,frame),undefined);
  foes[1].hp=0;
  assert.equal(encounterPhaseTrack(music,undefined,frame),'gaunt_frantic');
  assert.equal(encounterPhaseTrack(encounterSoundtrack('cave'),undefined,frame),undefined);
});

test('each encounter starts at zero, results take precedence and the exploration cursor resumes',async()=>{
  const {audio,created,advance}=fixture();
  audio.setExploration('forest');
  audio.unlock();
  await flush();
  advance(1500);
  created[0].position=37;

  const first=audio.override('battle_forest',{restart:true});
  assert.equal(created.at(-1).position,0);
  await flush();
  advance(1500);
  created.at(-1).position=16;
  const victory=audio.override('victory',{restart:true});
  first();
  await flush();
  advance(1500);
  assert.equal(created.at(-1).url,battleMusicTracks.victory.url);
  const level=audio.override('level',{restart:true});
  await flush();
  advance(1500);
  assert.equal(created.at(-1).url,battleMusicTracks.level.url);
  level();
  await flush();
  advance(1500);
  assert.equal(created.at(-1).url,battleMusicTracks.victory.url);
  victory();
  await flush();
  advance(1500);
  assert.equal(created.at(-1).position,37);

  const next=audio.override('battle_forest',{restart:true});
  assert.equal(created.at(-1).position,0);
  await flush();
  advance(1500);
  next(); // Flee goes directly to exploration without a results recording.
  assert.equal(created.at(-1).position,37);
});

test('boss arrangements align by BPM with a short fade, and a retry starts fresh',async()=>{
  const {audio,created,advance}=fixture();
  audio.setExploration('cave');
  audio.unlock();
  await flush();
  advance(1500);
  created.at(-1).position=28;
  audio.setExploration('gaunt');
  await flush();
  advance(1500);
  created.at(-1).position=36;
  const main=audio.override('gaunt_main',{restart:true});
  await flush();
  advance(1500);
  const mainVoice=created.at(-1);
  mainVoice.position=24;
  const frantic=audio.override('gaunt_frantic',{restart:true});
  const phaseVoice=created.at(-1);
  assert.equal(phaseVoice.position,24*148/184);
  await flush();
  advance(175);
  assert.equal(mainVoice.weight,.095);
  assert.equal(phaseVoice.weight,.11);
  advance(175);
  assert.equal(mainVoice.disposed,true);

  const defeat=audio.override('defeat',{restart:true});
  main();
  frantic();
  await flush();
  advance(1500);
  defeat();
  assert.equal(created.at(-1).url,musicTracks.gaunt.url);
  assert.equal(created.at(-1).position,36);
  await flush();
  advance(1500);
  audio.override('gaunt_main',{restart:true});
  assert.equal(created.at(-1).position,0);
});

test('failed frantic audio keeps the main arrangement and a failed battle falls back to exploration',async()=>{
  const {audio,created,advance,playback}=fixture();
  audio.setExploration('gaunt');
  audio.unlock();
  await flush();
  advance(1500);
  const main=audio.override('gaunt_main',{restart:true});
  await flush();
  advance(1500);
  playback.unavailable.add(encounterMusicTracks.gaunt_frantic.url);
  const frantic=audio.override('gaunt_frantic',{restart:true});
  await flush();
  advance(1500);
  assert.deepEqual(created.filter(voice=>!voice.disposed).map(voice=>voice.url),[encounterMusicTracks.gaunt_main.url]);
  const victory=audio.override('victory',{restart:true});
  audio.setExploration('cave');
  main();
  frantic();
  await flush();
  advance(1500);
  victory();
  await flush();
  advance(1500);
  const restored=created.at(-1);
  assert.equal(restored.url,musicTracks.cave.url);
  playback.unavailable.add(encounterMusicTracks.battle_cave.url);
  const caveBattle=audio.override('battle_cave',{restart:true});
  await flush();
  advance(1500);
  assert.deepEqual(created.filter(voice=>!voice.disposed),[restored]);

  caveBattle();
  playback.unavailable.clear();
  audio.override('battle_cave',{restart:true});
  await flush();
  advance(1500);
  assert.equal(created.at(-1).url,encounterMusicTracks.battle_cave.url);
  assert.equal(created.at(-1).weight,.25);
  assert.equal(created.at(-1).position,0);
});

test('combat owns music through delayed starts, repeated loops, results and consecutive fights',async()=>{
  const {audio,created,advance,playback}=fixture();
  const finishFade=async()=>{await flush();advance(1500);};
  audio.setExploration('woodland_original');
  audio.unlock();
  await finishFade();
  const firstCanopy=created[0];
  firstCanopy.position=100;
  let unblock;
  playback.delay=new Promise(resolve=>{unblock=resolve;});
  const releaseBattle=audio.override('battle_forest',{restart:true});
  const releaseField=audio.holdExploration();
  audio.setExploration('woodland_light');
  advance(1500);
  assert.equal(firstCanopy.disposed,true);
  assert.equal(firstCanopy.weight,0);
  assert.equal(created.length,2);
  playback.delay=null;
  unblock();
  await finishFade();
  const battle=created[1];
  assert.notEqual(battle.track.loop,false);
  // Pass three configured battle joins while exploration is held.
  advance(190_000);
  firstCanopy.track.onEnded();
  audio.unlock();
  assert.deepEqual(created.filter(voice=>voice.weight>0),[battle]);
  assert.equal(battle.starts,1);

  const releaseVictory=audio.override('victory',{restart:true});
  releaseBattle();
  await finishFade();
  assert.equal(battle.disposed,true);
  assert.equal(created.at(-1).weight,.5);
  releaseField();
  releaseVictory();
  await finishFade();
  const returned=created.at(-1);
  assert.match(returned.url,/canopy_corruption_light/);
  assert.equal(returned.position,100);
  assert.equal(returned.weight,.5);

  const next=audio.override('battle_forest',{restart:true});
  const nextField=audio.holdExploration();
  await finishFade();
  assert.equal(returned.weight,0);
  assert.equal(created.at(-1).position,0);
  next();nextField();
  await finishFade();
  assert.match(created.at(-1).url,/canopy_corruption_light/);
});

test('combat never falls back to exploration when the battle recording fails or while hidden',async()=>{
  const {audio,created,advance,playback}=fixture();
  playback.unavailable.add(encounterMusicTracks.battle_forest.url);
  audio.setExploration('woodland_original');
  audio.unlock();
  await flush();
  advance(1500);
  const original=created[0];
  const end=audio.override('battle_forest',{restart:true});
  const restore=audio.holdExploration();
  await flush();
  audio.setHidden(true);
  audio.setExploration('woodland_medium');
  audio.setHidden(false);
  advance(1500);
  assert.equal(created.length,2);
  assert.equal(original.disposed,true);
  assert.ok(created.every(voice=>voice.weight===0));
  end();restore();
  await flush();
  advance(1500);
  assert.match(created.at(-1).url,/canopy_corruption_medium/);
  assert.equal(created.at(-1).weight,.5);
});

test('the recruitment music dip honors the mix controls and releases cleanly',async()=>{
  const {audio,created,advance}=fixture();
  audio.setExploration('willowbrook');
  audio.unlock();
  await flush();
  advance(1500);
  const release=audio.duckMusic(.72);
  assert.equal(created[0].weight,.36);
  audio.setPreferences({...audioDefaults,effectsMuted:true});
  assert.equal(created[0].weight,.5);
  audio.setPreferences({...audioDefaults,effectsVolume:0});
  assert.equal(created[0].weight,.5);
  audio.setPreferences({...audioDefaults,musicMuted:true});
  assert.equal(created[0].weight,0);
  release();
  audio.setPreferences(audioDefaults);
  assert.equal(created[0].weight,.5);
});

test('V2 balances both forest routes without changing the reference mix or loop metadata',()=>{
  const v2=v2ExplorationTracks();
  for(const [id,track] of Object.entries(musicTracks)){
    if(id==='forest'||id.startsWith('woodland_')){
      assert.deepEqual(v2[id],{...track,gain:6});
      assert.equal(track.gain,undefined);
    }else assert.equal(v2[id],track);
  }
});
