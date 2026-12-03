import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {animationClock,animationFor,createChoreographedPlayback} from '../src/ui/battle-animation.js';
import {previewMoves} from '../src/ui/battle-animation-preview.js';
import {abilityAudio,battleEvents,createBattleSound} from '../src/ui/battle-audio-cues.js';
import {createBattleResultsAudio,partyLevelsGained} from '../src/ui/battle-results-audio.js';
import {readSettings,saveAudioPreferences,sharedSettingsKey} from '../src/ui/audio-settings.js';
import {audioDefaults,createAudioManager} from '../src/ui/audio-manager.js';
import {battleMusicTracks} from '../src/data/music.js';

const before={party:[{id:'lyra',hp:90,level:5},{id:'halo',hp:80,level:5}],foes:[{id:'enemy_0',hp:40}]};
function actionTimeline(actor,skill,hit=[{actor:'enemy_0',type:'damage',amount:40}]){
  const result=structuredClone(before);
  if(hit.some(h=>h.amount>0))result.foes[0].hp=0;
  return createChoreographedPlayback(before,[
    {type:'action',actor,skill,targets:['enemy_0'],state:before},
    {type:'impact',state:result,damage:hit},
  ]);
}

test('all 19 animation preview abilities have a workshop cue recipe',()=>{
  const moves=Object.entries(previewMoves).flatMap(([who,moves])=>
    moves.map(move=>({actor:who==='halo'?'halo':'lyra',skill:move.id})));
  assert.equal(moves.length,19);
  for(const move of moves)assert.ok(abilityAudio(animationFor(move),true).length,move.skill);
});

test('ordinary healing uses Waters and no choir; Miracle and revival use their approved layers',()=>{
  const sounds=id=>abilityAudio(animationFor({actor:'halo',skill:id}),true).map(c=>c.sound);
  for(const id of ['lyra_heal','halo_heal','greater_heal','healing_wave','greater_healing_wave'])
    assert.deepEqual(sounds(id),['swell','waters']);
  for(const id of ['revive','greater_revive'])assert.deepEqual(sounds(id),['swell','texture','angelChoir']);
  assert.deepEqual(sounds('miracle'),['swell','texture','angelChoir','waters']);
});

test('Radiant Blade fires one explosion only at contact and pauses leave the cue unread',()=>{
  const timeline=actionTimeline('lyra','radiant_blade');
  const clock=animationClock(timeline), heard=[];
  const dispatch=c=>heard.push(c);
  clock.advance(1679,1,false,dispatch);
  clock.advance(400,3,true,dispatch);
  assert.ok(!heard.some(c=>c.sound==='explosion'));
  clock.advance(1,1,false,dispatch);
  assert.equal(heard.filter(c=>c.sound==='explosion').length,1);
  assert.equal(heard.find(c=>c.sound==='explosion').time,1680);
  clock.advance(850,3,false,dispatch);
  assert.equal(heard.filter(c=>c.sound==='explosion').length,1);
  assert.equal(heard.find(c=>c.sound==='waters').time,3050);
});

test('misses omit successful contact; critical and KO effects are grouped at true impact',()=>{
  const miss=actionTimeline('lyra','attack',[{actor:'enemy_0',type:'miss'}]).audioCues;
  assert.ok(!miss.some(c=>c.sound==='smash'));
  assert.equal(miss.find(c=>c.event==='miss').time,1000);
  const hit=actionTimeline('lyra','attack',[
    {actor:'enemy_0',type:'damage',amount:40,critical:true},
    {actor:'enemy_0',type:'damage',amount:1,critical:true},
  ]).audioCues.filter(c=>c.time===1000);
  assert.deepEqual(hit.map(c=>c.event??c.sound),['smash','enemyKO','critical']);
});

test('status cues are emitted from actual snapshot differences',()=>{
  const old=structuredClone(before), after=structuredClone(before);
  old.party[1].entangled=true;
  after.party[0].entangled=true;
  after.party[0].modifiers={atk:{fraction:.2},def:{fraction:.2}};
  after.foes[0].modifiers={atk:{fraction:-.2}};
  assert.deepEqual(battleEvents(old,after),['entangle','atkUp','defUp','clear','debuff']);
});

test('sustained bed is capped at action speed and cancels on pause/replay/new action',()=>{
  const calls=[];
  const sound=createBattleSound({play:(cue,options)=>calls.push([cue.sound??cue.event,options]),stop:id=>calls.push(['stop',id])});
  const bed=actionTimeline('lyra','blade_storm').audioCues.find(c=>c.sound==='stormBed');
  sound.cue(bed,3);
  assert.equal(calls[0][1].channel,'bed');
  assert.ok(calls[0][1].seconds<1.4);
  sound.cancelAction();
  sound.resumeBed({plan:{kind:'storm'},t:2000},2);
  assert.deepEqual(calls.slice(1,3),[['stop','action'],['stop','bed']]);
  assert.equal(calls[3][1].seconds,.76);
  sound.cue({kind:'action'},1);
  assert.deepEqual(calls.slice(-2),[['stop','action'],['stop','bed']]);
});

test('shared audio preferences preserve unrelated exploration settings and exact mute defaults',()=>{
  const map=new Map([[sharedSettingsKey,JSON.stringify({enemyBars:false,battleSpeed:1.5})]]);
  const storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v)};
  saveAudioPreferences(storage,{musicVolume:35,effectsMuted:true});
  assert.equal(readSettings(storage).musicVolume,35);
  assert.equal(readSettings(storage).effectsMuted,true);
  assert.equal(readSettings(storage).enemyBars,false);
  assert.deepEqual(saveAudioPreferences(storage,audioDefaults),audioDefaults);
  assert.equal(readSettings(storage).battleSpeed,1.5);
});

test('results play a single fanfare per shared level gain then resume victory',()=>{
  const heard=[], tracks=[];
  const audio={override(id,options) {
    const item={id,options,active:true};
    tracks.push(item);
    heard.push(id);
    return ()=>{item.active=false;};
  }};
  const results=createBattleResultsAudio(audio);
  const after={...before,party:before.party.map(a=>({...a,level:7}))};
  results.play('victory',{levels:partyLevelsGained(before,after)});
  results.update(2599);
  assert.deepEqual(heard,['victory']);
  results.update(1);
  tracks.at(-1).options.onEnded();
  tracks.at(-1).options.onEnded();
  assert.deepEqual(heard,['victory','level','level']);
  assert.deepEqual(tracks.filter(t=>t.active).map(t=>t.id),['victory']);
  results.play('defeat',{returnAfterDefeat:true});
  tracks.at(-1).options.onEnded();
  assert.deepEqual(tracks.filter(t=>t.active),[]);
});

test('results reuse the music channel, one-shots end, and victory seeks its retained position',async()=>{
  const voices=[];
  let time=0,fx;
  const audio=createAudioManager({tracks:battleMusicTracks,now:()=>time,backend:{
    resume(){},setEffectsVolume:n=>{fx=n;},
    create(url,position,track){
      const voice={url,position:position(),track,volume:0,
        play(){return Promise.resolve();},pause(){},restart(){this.position=0;},dispose(){},
        setVolume(n){this.volume=n;},
      };
      voices.push(voice);return voice;
    },
  }});
  const flush=async()=>{await new Promise(resolve=>setImmediate(resolve));time+=1600;audio.update();};
  audio.unlock();
  audio.setPreferences({musicVolume:35,effectsMuted:true});
  const results=createBattleResultsAudio(audio);
  results.play('victory',{levels:1});
  await flush();
  voices[0].position=4.2;
  assert.equal(voices[0].volume,.35);
  assert.equal(fx,0);
  results.update(2600);
  await flush();
  const fanfare=voices.at(-1);
  assert.equal(fanfare.track.loop,false);
  fanfare.track.onEnded();
  await flush();
  assert.equal(voices.at(-1).position,4.2);
  assert.equal(voices.at(-1).track.loopEnd,battleMusicTracks.victory.loopEnd);
});

test('every supplied MP3 matches the handoff SHA-256 manifest; alternates are unassigned',()=>{
  const read=(path)=>readFileSync(new URL('../'+path,import.meta.url));
  const lines=read('battle-visual/audio-references/README.md').toString().split('\n');
  const rows=lines.map(l=>l.match(/^music\/(approved|reference)\/([^ ]+) \|.*SHA256 (\w+)$/)).filter(Boolean);
  assert.equal(rows.length,9);
  for(const [,group,name,sha] of rows){
    const folder=group==='approved'?'battle':'reference/battle';
    assert.equal(createHash('sha256').update(read('assets/audio/'+folder+'/'+name)).digest('hex'),sha);
  }
  assert.equal(Object.keys(battleMusicTracks).length,3);
  assert.ok(Object.values(battleMusicTracks).every(t=>!t.url.includes('/reference/')));
});
