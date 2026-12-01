import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {audioDefaults,audioPreferences,createAudioManager} from '../src/ui/audio-manager.js';
import {explorationMusic,musicTracks} from '../src/data/music.js';

const flush=()=>new Promise(resolve=>setImmediate(resolve));
function fixture() {
  let time=0;
  const created=[],effects=[];
  const playback={block:false,notice:0,fx:0,delay:null};
  const backend={
    resume(){},stopEffects(){},
    create(url,position) {
      const voice={url,position:position(),paused:true,starts:0,weight:0,
        async play() {
          this.starts++;
          if (playback.block) throw Object.assign(new Error(),{name:'NotAllowedError'});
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
  const audio=createAudioManager({tracks:musicTracks,backend,now:()=>time,onBlocked:()=>playback.notice++});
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

test('the manifest lists only the four original canonical gameplay recordings',()=>{
  const checksums={
    willowbrook:'20a51779ec551809b1a4071024c75643430930759b13d5a5327ed9bc15becf82',
    forest:'44a1a5e51cbfa85dcbbeb94618542c6e91ae33317390c30df0d93e07249b94c4',
    cave:'08fb40d5c88a0989da0173e0d2adc729f747a1d3c51180918f952acd5a80551e',
    gaunt:'97d06ceee0c541ff138badfd147045436ed0c19d867e96a126e4d0becbecc9e0',
  };
  assert.deepEqual(Object.keys(musicTracks),Object.keys(checksums));
  for (const [id,track] of Object.entries(musicTracks)) {
    assert.doesNotMatch(track.url,/reference|\(1\)/);
    assert.equal(createHash('sha256').update(readFileSync(new URL(track.url))).digest('hex'),checksums[id]);
  }
});

test('autoplay failure can recover on interaction without making another element',async()=>{
  const {audio,created,playback,advance}=fixture();
  playback.block=true;
  audio.setExploration('willowbrook');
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
