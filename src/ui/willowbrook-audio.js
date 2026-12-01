// Existing scripted cues share the central effects mixer.
const themes = {
  enhancement:[[64,0,.11],[67,.09,.13],[72,.18,.16],[76,.28,.29],[79,.29,.27]],
  recruit:[[67,0,.22],[72,.16,.22],[76,.32,.22],[79,.49,.5]],
};
export function createOpeningAudio(mixer) {
  let voices=[];
  const stop=()=>{
    for (const voice of voices) voice.stop();
    voices=[];
  };
  return {
    stop,
    play(name) {
      const bus=mixer.effectsOutput();
      if (!bus) return;
      const {context:audio,output}=bus;
      try {
        stop();
        const start=audio.currentTime+.03;
        for (const [note,offset,length] of themes[name]) {
          const time=start+offset;
          const voice=audio.createOscillator(), envelope=audio.createGain();
          voice.type='triangle';
          voice.frequency.value=440*2**((note-69)/12);
          envelope.gain.setValueAtTime(.0001,time);
          envelope.gain.exponentialRampToValueAtTime(.032,time+.035);
          envelope.gain.exponentialRampToValueAtTime(.0001,time+length);
          voice.connect(envelope).connect(output);
          voice.onended=()=>{
            voices=voices.filter(active=>active!==voice);
            voice.disconnect();envelope.disconnect();
          };
          voice.start(time);
          voice.stop(time+length);
          voices.push(voice);
        }
      } catch { /* Audio is optional when blocked or unavailable. */ }
    },
  };
}
