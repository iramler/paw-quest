// Stream music through media elements. Gain nodes give reliable mixing on
// browsers where script cannot change HTMLMediaElement.volume.
export function createBrowserAudio() {
  let context,effects,gain=0.7;
  let contextUnavailable=false;
  const effectsInFlight=new Set();

  function resume() {
    if (!context&&!contextUnavailable) {
      try {
        const AudioContext=globalThis.AudioContext??globalThis.webkitAudioContext;
        context=new AudioContext();
        effects=context.createGain();
        effects.gain.value=gain;
        effects.connect(context.destination);
      } catch { contextUnavailable=true; }
    }
    if (context&&context.state!=='running') void context.resume().catch(()=>{});
  }
  function route(element,destination) {
    if (!context||!destination) return null;
    try {
      const source=context.createMediaElementSource(element);
      source.connect(destination);
      return source;
    } catch { return null; }
  }
  const decoded=new Map();
  const gaplessUrls=new Set();
  function loopBuffer(url,startPosition,{loopStart=0,loopEnd:specifiedEnd,gapless}) {
    const out=context.createGain();
    out.connect(context.destination);
    let source, buffer, offset, loopEnd=specifiedEnd, started=0, request=0, disposed=false;

    function elapsed() {
      const pos=offset+(source?context.currentTime-started:0);
      return pos<loopEnd?pos:loopStart+(pos-loopStart)%(loopEnd-loopStart);
    }
    function pause() {
      request++;
      if(!source)return;
      offset=elapsed();
      source.stop();source.disconnect();source=null;
    }
    async function play(){
      const id=++request;
      if(!decoded.has(url)){
        if(gapless){
          if(gaplessUrls.size===2){
            const oldest=gaplessUrls.values().next().value;
            gaplessUrls.delete(oldest);
            decoded.delete(oldest);
          }
          gaplessUrls.add(url);
        }
        decoded.set(url,fetch(url).then(r=>{
          if(!r.ok)throw new Error('Cannot load music');
          return r.arrayBuffer();
        }).then(bytes=>context.decodeAudioData(bytes)).catch(error=>{decoded.delete(url);gaplessUrls.delete(url);throw error;}));
      }
      buffer=await decoded.get(url);
      if(disposed||id!==request)return;
      loopEnd??=buffer.duration;
      if(buffer.duration<loopEnd)throw new Error('Recording shorter than its loop');
      offset??=startPosition()%loopEnd;
      source=context.createBufferSource();
      source.buffer=buffer;
      source.loop=true;
      source.loopStart=loopStart;
      source.loopEnd=loopEnd;
      source.connect(out);
      started=context.currentTime;
      source.start(started,elapsed());
    }
    return {
      play,pause,
      get position(){return offset===undefined?0:elapsed();},
      restart(){
        const active=!!source;
        pause();offset=0;
        if(active)void play().catch(()=>{});
      },
      setVolume:value=>{out.gain.value=value;},
      dispose(){disposed=true;pause();out.disconnect();},
    };
  }
  function release(element,source) {
    element.pause();
    source?.disconnect();
    element.removeAttribute('src');
    element.load();
  }
  return {
    resume,
    create(url,startPosition,track={}) {
      if(context&&(track.loopStart!==undefined||track.gapless))return loopBuffer(url,startPosition,track);
      const element=new Audio();
      const boundedFallback=track.gapless&&track.loopEnd!==undefined;
      element.loop=track.loop!==false&&(track.loopStart===undefined||boundedFallback);
      if(boundedFallback)element.addEventListener('timeupdate',()=>{
        if(element.currentTime>=track.loopEnd){
          element.currentTime=track.loopStart+(element.currentTime-track.loopEnd)%(track.loopEnd-track.loopStart);
        }
      });
      element.addEventListener('ended',()=>track.onEnded?.());
      element.preload='auto';
      let node,source,disposed=false,seeked=false;
      if (context) {
        node=context.createGain();
        source=route(element,node);
        if (source) node.connect(context.destination);
      }
      element.addEventListener('loadedmetadata',()=>{
        if (disposed||seeked) return;
        seeked=true;
        const next=startPosition();
        if (Number.isFinite(element.duration)&&element.duration>0&&next>0) {
          try { element.currentTime=next%element.duration; } catch { /* Seek unavailable. */ }
        }
      });
      element.src=url;
      return {
        play:()=>element.play(),pause:()=>element.pause(),
        get position(){return element.currentTime;},
        restart(){seeked=true;element.currentTime=0;},
        setVolume(value){if(source)node.gain.value=value;else element.volume=Math.min(1,value);},
        dispose(){disposed=true;release(element,source);if(source)node.disconnect();},
      };
    },
    setEffectsVolume(value) {
      gain=value;
      if (effects) effects.gain.value=gain;
      for (const entry of effectsInFlight) if(!entry.source)entry.element.volume=gain;
    },
    playEffect(url) {
      if(effectsInFlight.size>=8)return;
      const element=new Audio(url), source=route(element,effects);
      if(!source)element.volume=gain;
      const entry={element,source};
      effectsInFlight.add(entry);
      const finish=()=>{
        if(effectsInFlight.delete(entry))release(element,source);
      };
      element.addEventListener('ended',finish,{once:true});
      element.addEventListener('error',finish,{once:true});
      element.play().catch(finish);
    },
    stopEffects() {
      for (const entry of effectsInFlight) {
        effectsInFlight.delete(entry);
        release(entry.element,entry.source);
      }
    },
    effectsOutput(){return effects ? {context,output:effects} : null;},
  };
}
