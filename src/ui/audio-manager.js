export const audioDefaults = {musicVolume:50,effectsVolume:70,musicMuted:false,effectsMuted:false};

const volume = (value, fallback) => Number.isFinite(value) ? Math.round(Math.max(0,Math.min(100,value))) : fallback;
export function audioPreferences(saved={}) {
  return {
    musicVolume:volume(saved.musicVolume,50),
    effectsVolume:volume(saved.effectsVolume,70),
    musicMuted:saved.musicMuted===true,
    effectsMuted:typeof saved.effectsMuted==='boolean'?saved.effectsMuted:saved.sound===false,
  };
}

export function createAudioManager({tracks,backend,now=()=>performance.now(),fadeMs=1500,onBlocked=()=>{}}) {
  let exploration=null, enabled=false, hidden=false, generation=0, fade=null;
  let settings=audioDefaults;
  const voices=new Map(), positions=new Map(), overrides=new Map();
  const currentOverride=()=>[...overrides.values()].at(-1);
  const wanted=()=>currentOverride()?.id??exploration;
  const level=()=>settings.musicMuted ? 0 : settings.musicVolume/100;

  function release(voice) {
    positions.set(voice.id,voice.media.position);
    voices.delete(voice.id);
    voice.media.dispose();
  }
  function mix() {
    for (const voice of voices.values()) voice.media.setVolume(voice.weight*level());
  }
  function update() {
    if (!fade||hidden) return;
    const progress=Math.min(1,Math.max(0,(now()-fade.start)/fadeMs));
    for (const voice of fade.voices) {
      const goal=voice.id===fade.id?1:0;
      voice.weight=voice.from+(goal-voice.from)*progress;
    }
    mix();
    if (progress===1) {
      for (const voice of fade.voices) if (voice.id!==fade.id) release(voice);
      fade=null;
    }
  }
  function transition(id) {
    if (fade?.id===id || !fade&&voices.size===1&&voices.get(id)?.weight===1) return;
    update();
    for (const voice of voices.values()) voice.from=voice.weight;
    fade={id,start:now(),voices:[...voices.values()]};
  }
  function start(voice) {
    if (voice.pending || voice.playing || voice.failed || voice.ended) return;
    voice.pending=true;
    const request=generation;
    let play;
    try {play=voice.media.play();} catch (error) {play=Promise.reject(error);}
    Promise.resolve(play).then(()=>{
      if (voices.get(voice.id)!==voice) return;
      if (hidden) voice.media.pause();
      if (!hidden&&request===generation) {
        voice.playing=true;
        if (wanted()===voice.id) transition(voice.id);
      }
    }).catch(error=>{
      if (voices.get(voice.id)!==voice || hidden || request!==generation) return;
      voice.failed=true;
      if(error?.name==='NotAllowedError'){
        if(level()>0)onBlocked();
      } else if(tracks[voice.id].loop===false && wanted()===voice.id) {
        const active=currentOverride();
        if(active?.id===voice.id)active.onEnded?.();
      }
    }).finally(()=>{
      voice.pending=false;
      if (!hidden && request!==generation && voices.get(voice.id)===voice) start(voice);
    });
  }
  function sync() {
    if (!enabled||hidden) return;
    const id=wanted();
    if (!id) {if(voices.size)transition(null);return;}
    let next=voices.get(id);
    if (!next) {
      update();
      let source=[...voices.values()].find(voice=>voice.playing);
      if (voices.size===2) {
        // Keep the louder audible voice as the crossfade source. Cancel a
        // superseded load before requesting the third track.
        const [keep,drop]=[...voices.values()].sort((a,b)=>b.weight-a.weight);
        fade=null;
        release(drop);
        source=keep.playing?keep:null;
      }
      const track=tracks[id];
      const aligned=track.syncGroup&&[...voices.values()].find(voice=>
        voice.playing&&tracks[voice.id].syncGroup===track.syncGroup);
      const alignedSaved=track.syncGroup&&Object.entries(tracks).find(([other,record])=>
        other!==id&&record.syncGroup===track.syncGroup&&positions.has(other));
      let media;
      try {
        media=backend.create(track.url,()=>aligned?.media.position??
          (alignedSaved?positions.get(alignedSaved[0]):positions.get(id))??0,{
          ...track,
          onEnded:()=>{
            if(voices.get(id)!==next)return;
            next.ended=true;
            next.playing=false;
            const active=[...overrides.values()].reverse().find(record=>record.id===id);
            active?.onEnded?.();
          },
        });
      } catch {return;}
      next={id,media,weight:0};
      voices.set(id,next);
      mix();
    }
    if (next.playing) transition(id);
    else start(next);
  }
  function unlock() {
    if (hidden) return;
    enabled=true;
    backend.resume();
    for (const voice of voices.values()) voice.failed=false;
    sync();
  }

  return {
    unlock,update,
    restartMusic() {
      voices.get(wanted())?.media.restart();
    },
    setExploration(id) {
      const selected=Object.hasOwn(tracks,id)?id:null;
      if (selected===exploration) return;
      exploration=selected;
      sync();
    },
    override(id,{restart=false,onEnded}={}) {
      if (!Object.hasOwn(tracks,id)) return ()=>{};
      const token=Symbol(id);
      if(restart){
        positions.delete(id);
        const voice=voices.get(id);
        if(voice){voice.ended=false;voice.media.restart();}
      }
      overrides.set(token,{id,onEnded});
      sync();
      return ()=>{
        if (overrides.delete(token)) sync();
      };
    },
    setPreferences(preferences) {
      settings=audioPreferences(preferences);
      backend.setEffectsVolume(settings.effectsMuted?0:settings.effectsVolume/100);
      mix();
    },
    setHidden(value) {
      if (value===hidden) return;
      if (value) {
        update();
        // Stabilize on the intended track before pausing. Save positions when
        // releasing other voices to make interruption and restoration bounded.
        for (const voice of voices.values()) {
          if (voice.id!==wanted()) release(voice);
          else {voice.media.pause();voice.playing=false;}
        }
        fade=null;
        backend.stopEffects();
      }
      hidden=value;
      generation++;
      if (!hidden&&enabled) unlock();
    },
    playEffect(url) {
      if (enabled&&!hidden&&!settings.effectsMuted) backend.playEffect(url);
    },
    effectsOutput() {
      if (enabled&&!hidden&&!settings.effectsMuted) return backend.effectsOutput();
    },
  };
}
