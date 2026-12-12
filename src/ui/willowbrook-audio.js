// Existing scripted cues share the central effects mixer.
const themes = {
  encounter:[[45,0,.16],[48,.11,.18],[57,.19,.30]],
  complete:[[72,0,.40],[67,.20,.50]],
  recruit:[
    [67,0,.28,.23],[72,.13,.28,.23],[76,.26,.29,.23],[79,.40,.38,.22],
    [60,.40,.54,.085],[84,.59,.65,.20],[64,.59,.50,.075],[72,.59,.56,.085],[79,.62,.52,.065],
  ],
};
export function createOpeningAudio(mixer) {
  let voices=[], restoreMusic;
  const stop=()=>{
    for (const voice of voices) {try{voice.stop();}catch{/* Already ended. */}}
    voices=[];
    restoreMusic?.();
    restoreMusic=undefined;
  };
  return {
    stop,
    play(name) {
      const bus=mixer.effectsOutput();
      if (!bus) return;
      const {context:audio,output}=bus;
      try {
        stop();
        if(name==='recruit')restoreMusic=mixer.duckMusic(.72);
        const start=audio.currentTime+.03;
        for (const [note,offset,length,peak=name==='complete'?.045:.095] of themes[name]) {
          const time=start+offset;
          const voice=audio.createOscillator(), envelope=audio.createGain();
          voice.type='triangle';
          voice.frequency.value=440*2**((note-69)/12);
          envelope.gain.setValueAtTime(.0001,time);
          envelope.gain.exponentialRampToValueAtTime(peak,time+.035);
          envelope.gain.exponentialRampToValueAtTime(.0001,time+length);
          voice.connect(envelope).connect(output);
          voice.onended=()=>{
            voices=voices.filter(active=>active!==voice);
            voice.disconnect();envelope.disconnect();
            if(!voices.length)stop();
          };
          voice.start(time);
          voice.stop(time+length);
          voices.push(voice);
        }
      } catch { stop(); /* Audio is optional when blocked or unavailable. */ }
    },
  };
}
