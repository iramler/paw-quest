import {audioDefaults,audioPreferences} from './audio-manager.js';
import {readSettings,saveAudioPreferences,sharedSettingsKey} from './audio-settings.js';
import {eventLabels,representativeEvents} from './battle-audio-cues.js';
import {createBattleResultsAudio} from './battle-results-audio.js';

export function bindBattleAudioControls({audio,sounds,dialog,openAnimation,onMute}) {
  const get=id=>dialog.querySelector('#'+id);
  const status=get('audio-status'), sample=get('audio-sample');
  const audition=createBattleResultsAudio(audio,{notify:label=>{status.textContent=label;}});
  const controls=Object.keys(audioDefaults);
  let preferences=audioPreferences(readSettings(localStorage));
  let queue=[], delay=0;
  const options={
    victory:'Victory · Paws of Triumph',
    level:'Level up · Rising Paws',
    defeat:'Defeat · A Moment to Rest',
    'victory-level':'Victory → level up → victory',
    'defeat-exploration':'Defeat → exploration',
    combat:'Representative combat sequence',
  };
  function optgroup(label,items,prefix=''){
    const section=document.createElement('optgroup');
    section.label=label;
    for(const [id,title] of Object.entries(items))section.append(new Option(title,prefix+id));
    sample.append(section);
  }
  optgroup('Battle events',eventLabels,'event:');
  optgroup('Music and sequences',options);

  function sync(){
    audio.setPreferences(preferences);
    if(preferences.effectsMuted)onMute();
    for(const key of controls){
      const input=get('audio-'+key);
      if(key.endsWith('Muted'))input.checked=preferences[key];
      else {
        const value=preferences[key]+'%';
        input.value=preferences[key];
        input.setAttribute('aria-valuetext',value);
        get(key==='musicVolume'?'music-level':'effects-level').textContent=value;
      }
    }
  }
  function save(patch){
    preferences=saveAudioPreferences(localStorage,{...preferences,...patch});
    sync();
  }
  for(const key of controls){
    const input=get('audio-'+key);
    input.oninput=()=>save({[key]:input.type==='checkbox'?input.checked:input.valueAsNumber});
  }
  get('audio-defaults').onclick=()=>save(audioDefaults);
  window.addEventListener('storage',event=>{
    if(event.key!==sharedSettingsKey)return;
    preferences=audioPreferences(readSettings(localStorage));
    sync();
  });
  sync();

  function stop(){
    queue=[];delay=0;
    sounds.stop();
    audition.stop();
    status.textContent='';
  }
  function play(){
    stop();
    audio.unlock();
    const id=sample.value;
    if(id.startsWith('event:'))queue=[id.slice(6)];
    else if(id==='combat')queue=[...representativeEvents];
    else if(id==='victory-level')audition.play('victory',{levels:1});
    else if(id==='defeat-exploration')audition.play('defeat',{returnAfterDefeat:true});
    else audition.play(id);
  }
  get('audio-play').onclick=play;
  get('audio-stop').onclick=stop;
  get('audio-abilities').onclick=()=>{stop();openAnimation();};
  sample.onchange=stop;
  dialog.addEventListener('close',stop);
  return {
    stop,
    update(ms){
      audition.update(ms);
      if(!queue.length)return;
      delay-=ms;
      if(delay<=0){
        const event=queue.shift();
        status.textContent=eventLabels[event];
        delay=((sounds.audition(event)??.4)+.22)*1000;
      }
    },
  };
}
