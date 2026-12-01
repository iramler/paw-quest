// Short original cues for the opening. Audio starts from a player gesture.
const themes = {
  morning:[[60,0,.65],[64,.32,.42],[67,.63,.48],[72,1.04,.7],[77,.22,.12],[81,.38,.12]],
  village:[[55,0,.55],[60,.24,.38],[64,.52,.4],[67,.76,.46],[69,1.06,.39],[67,1.32,.43],[60,1.63,.8],[64,1.63,.8]],
  enhancement:[[64,0,.11],[67,.09,.13],[72,.18,.16],[76,.28,.29],[79,.29,.27]],
  recruit:[[67,0,.22],[72,.16,.22],[76,.32,.22],[79,.49,.5]],
};
export function createOpeningAudio() {
  let audio;
  let voices=[];
  const stop=()=>{
    for (const voice of voices) voice.stop();
    voices=[];
  };
  return {
    stop,
    async play(name) {
      const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
      if (!Audio) return;
      try {
        audio??=new Audio();
        if (audio.state!=='running') {
          // Some browsers pause audio until a keyboard or pointer gesture.
          void audio.resume().catch(()=>{});
          if (audio.state!=='running' && !navigator.userActivation?.isActive) return;
        }
        stop();
        const start=audio.currentTime+.03;
        for (const [note,offset,length] of themes[name]) {
          const time=start+offset;
          const voice=audio.createOscillator(), envelope=audio.createGain();
          voice.type=note>=77&&name==='morning'?'sine':'triangle';
          voice.frequency.value=440*2**((note-69)/12);
          envelope.gain.setValueAtTime(.0001,time);
          envelope.gain.exponentialRampToValueAtTime(.032,time+.035);
          envelope.gain.exponentialRampToValueAtTime(.0001,time+length);
          voice.connect(envelope).connect(audio.destination);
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
