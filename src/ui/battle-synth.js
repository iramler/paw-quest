// Synthesis ported from Cinematic Sound Workshop v5 and the Battle Events
// Sound Workshop. The two original envelope shapes and noise beds are retained.
export function createBattleSynth(audio) {
  let ac, master, noise, eventNoise, voices=new Set();
  let origin=0, limit=Infinity, group='action', attenuation=1;
  const choir=new Map();

  function connect() {
    const bus=audio.effectsOutput();
    if(!bus||bus.context.state!=='running')return false;
    if(ac===bus.context)return true;
    ac=bus.context;
    master=ac.createGain();
    master.gain.value=.65;
    const limiter=ac.createDynamicsCompressor();
    limiter.threshold.value=-12;limiter.ratio.value=8;
    limiter.attack.value=.003;limiter.release.value=.16;
    master.connect(limiter);limiter.connect(bus.output);
    noise=noiseBuffer(2);
    eventNoise=noiseBuffer(4);
    return true;
  }

  function noiseBuffer(seconds) {
    const buffer=ac.createBuffer(1,ac.sampleRate*seconds,ac.sampleRate);
    const samples=buffer.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    return buffer;
  }

  function voice(src,filter,d,amp,attack=.015,delay=0,offset=0,event=false) {
    const length=Math.min(d,limit-delay);
    if(length<.015)return;
    const t=origin+delay, node=ac.createGain();
    src.connect(filter??node);
    if(filter)filter.connect(node);
    node.connect(master);
    node.gain.setValueAtTime(.0001,t);
    node.gain.exponentialRampToValueAtTime(Math.max(.0002,amp*attenuation),t+Math.min(attack,length*(event?.4:.8)));
    node.gain.exponentialRampToValueAtTime(.0001,t+length);
    const entry={src,node,group};
    voices.add(entry);
    src.onended=()=>{
      voices.delete(entry);
      src.disconnect();node.disconnect();filter?.disconnect();
    };
    src.start(t,offset);
    src.stop(t+length+.01);
  }

  function texture(d,lo,hi,amp,attack=.04,q=.65) {
    const src=ac.createBufferSource(), filter=ac.createBiquadFilter();
    src.buffer=noise;
    filter.type='bandpass';filter.Q.value=q;
    filter.frequency.setValueAtTime(lo,origin);
    filter.frequency.exponentialRampToValueAtTime(hi,origin+d);
    voice(src,filter,d,amp,attack);
  }

  function tone(f1,f2,d,a,type='sine',attack=.012) {
    const src=ac.createOscillator();
    src.type=type;
    src.frequency.setValueAtTime(f1,origin);
    src.frequency.exponentialRampToValueAtTime(f2,origin+d);
    voice(src,null,d,a,attack);
  }

  function step() {
    texture(.08,330,130,.065,.025,.7);
    tone(95,55,.075,.045);
  }
  function sweep(w=1,d=.28) {
    texture(d,340,2300,.34*w,d*.45);
    texture(d*.65,2200,5700,.14*w,.045);
    texture(d*.8,170,520,.13*w,.08);
  }
  function smash(w=1) {
    texture(.085,3800,850,.32*w,.003);
    texture(.24,850,180,.28*w,.008);
    tone(94,38,.24,.17*w,'sine');
    texture(.48,250,85,.15*w,.012);
    texture(.18,5200,1700,.08*w,.006,2);
  }
  function momentum(d=.75,w=1) {
    texture(d,100,950,.39*w,d*.91);
    texture(d,650,2800,.15*w,d*.92);
    tone(38,72,d,.09*w,'sine',d*.9);
  }
  function swell(d,w=1) {
    texture(d,240,720,.20*w,d*.7,1.1);
    texture(d,850,2400,.20*w,d*.8,.8);
    texture(d,3100,5200,.10*w,d*.83,.8);
  }
  function magicImpact(w=1) {
    smash(w*.82);
    texture(.68,1500,280,.32*w,.015);
    texture(.9,4600,850,.22*w,.025);
    tone(75,32,.46,.12*w,'sine');
  }
  function magicLaunch(w=1) {
    texture(.38,750,4800,.37*w,.065);
    texture(.25,180,1100,.20*w,.05);
  }

  function organicNoise(d,amp,kind,offset=0) {
    const buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate);
    const samples=buffer.getChannelData(0);
    let slow=0, fast=0, drift=0;
    for(let i=0;i<samples.length;i++){
      const t=i/ac.sampleRate, noiseSample=Math.random()*2-1;
      slow+=.025*(noiseSample-slow);
      fast+=.19*(noiseSample-fast);
      drift+=.0009*(noiseSample-drift);
      const envelope=Math.pow(Math.sin(Math.PI*t/d),kind==='storm'?.45:1.3);
      const texture=kind==='storm' ? (slow*3+fast*.65)*(.75+.25*Math.sin(t*17+drift*50)) :
        (fast-slow)*(.35+.65*Math.pow(Math.sin(t*23+drift*80),4));
      samples[i]=texture*envelope;
    }
    const src=ac.createBufferSource();
    src.buffer=buffer;
    voice(src,null,d-offset,amp,.035,0,offset);
  }

  function explosion() {
    const duration=1.12, sampleRate=ac.sampleRate;
    const buffer=ac.createBuffer(1,Math.ceil(sampleRate*duration),sampleRate);
    const samples=buffer.getChannelData(0);
    let low=0, mid=0, phase=0, peak=0;
    for(let i=0;i<samples.length;i++){
      const t=i/sampleRate, noiseSample=Math.random()*2-1;
      low+=.026*(noiseSample-low);
      mid+=.19*(noiseSample-mid);
      phase+=2*Math.PI*(110*Math.exp(-t*5)+36)/sampleRate;
      const crack=(noiseSample-mid)*Math.exp(-t*60)*1.9;
      const blast=(mid-low)*Math.exp(-t*8)*3.1;
      const rumble=low*Math.exp(-t*3.8)*5.5;
      const body=Math.sin(phase)*Math.exp(-t*7)*.7;
      samples[i]=(crack+blast+rumble+body)*Math.min(1,t/.001)*Math.min(1,(duration-t)/.06);
      peak=Math.max(peak,Math.abs(samples[i]));
    }
    for(let i=0;i<samples.length;i++)samples[i]/=Math.max(1,peak);
    const src=ac.createBufferSource();
    src.buffer=buffer;
    voice(src,null,duration,1.6,.003);
    texture(.24,2200,300,.62,.002,.5);
  }

  // Healing Waters (Option B) contains shaped noise exclusively.
  function waters(w,d) {
    organicNoise(d,.42*w,'water');
    texture(d*.8,950,420,.10*w,.15,.5);
    texture(d*.55,2600,1300,.055*w,.12,.5);
  }

  function prepareChoir(d) {
    if(!choir.has(d)){
      const layers=[];
      for(const [f,level] of [[261.63,.8],[329.63,.65],[392,.7],[523.25,.48]]){
        // Fixed formant weights depend on the note and harmonic, not time.
        const weights=Array.from({length:10},(_,i)=>{
          const h=i+1,hz=h*f;
          return (.65*Math.exp(-(((hz-520)/230)**2))+
            .32*Math.exp(-(((hz-1150)/360)**2))+.10*Math.exp(-(((hz-2400)/550)**2)))/Math.sqrt(h);
        });
        for(const det of [-5,5]){
          const buffer=ac.createBuffer(1,Math.ceil(ac.sampleRate*d),ac.sampleRate);
          const samples=buffer.getChannelData(0);
          let phase=0;
          for(let i=0;i<samples.length;i++){
            const t=i/ac.sampleRate;
            phase+=2*Math.PI*f*Math.pow(2,(det+2.5*Math.sin(2*Math.PI*4.7*t+det))/1200)/ac.sampleRate;
            let value=0;
            for(let h=1;h<=10;h++)value+=Math.sin(h*phase)*weights[h-1];
            samples[i]=value*.5;
          }
          layers.push({buffer,level});
        }
      }
      choir.set(d,layers);
    }
  }

  function angelChoir(w,d) {
    prepareChoir(d);
    for(const {buffer,level} of choir.get(d)){
      const src=ac.createBufferSource();
      src.buffer=buffer;
      voice(src,null,d,.055*w*level,Math.min(.22,d*.3));
    }
  }

  function stormBed(offset=0) {
    if(offset<3.1)organicNoise(3.1,.67,'storm',offset);
    if(!offset)texture(2,220,1050,.28,1.1,.55);
  }
  function bounce() {
    tone(260,95,.16,.16,'sine');
    texture(.11,900,280,.12,.025,.7);
    tone(105,65,.12,.07,'triangle');
  }

  // Event workshop primitives use independent four-second noise and its short transient envelope.
  function n(t,d,a,f1,f2=f1,q=.8,type='bandpass',attack=.01) {
    const src=ac.createBufferSource(), filter=ac.createBiquadFilter();
    src.buffer=eventNoise; filter.type=type; filter.Q.value=q;
    filter.frequency.setValueAtTime(f1,origin+t);
    filter.frequency.exponentialRampToValueAtTime(f2,origin+t+d);
    voice(src,filter,d,a,attack,t,Math.random()*Math.max(0,3.9-d),true);
  }
  function eventTone(t,d,a,f1,f2=f1,type='sine',attack=.01) {
    const src=ac.createOscillator();
    src.type=type;
    src.frequency.setValueAtTime(f1,origin+t);
    src.frequency.exponentialRampToValueAtTime(f2,origin+t+d);
    voice(src,null,d,a,attack,t,0,true);
  }
  function hit(t,a=1) {
    n(t,.11,.42*a,2300,450,.8,'bandpass');
    n(t,.23,.42*a,320,90,.9,'lowpass');
    eventTone(t,.22,.27*a,130,45);
  }
  function eventSound(id,t=0) {
    switch(id){
      case 'nav':
        n(t,.055,.17,1700,850,1.8);
        eventTone(t,.045,.055,620,400);
        return .12;
      case 'confirm':
        n(t,.08,.24,2200,900,1.4);
        eventTone(t,.11,.10,530,720);
        return .2;
      case 'invalid':
        n(t,.075,.19,480,180,1,'lowpass');
        n(t+.105,.08,.13,420,150,1,'lowpass');
        return .24;
      case 'back':
        n(t,.09,.15,1200,500,1.1);
        return .15;
      case 'round':
        n(t,.24,.23,420,1600,1,'bandpass',.07);
        hit(t+.20,.43);
        return .5;
      case 'defend':
        n(t,.24,.24,1300,350,1,'bandpass',.04);
        eventTone(t+.13,.16,.11,170,100);
        return .45;
      case 'guard':
        hit(t,.8);
        n(t,.16,.24,1000,330,2);
        return .4;
      case 'critical':
        hit(t,.85);
        n(t,.095,.30,4900,1300,.8);
        eventTone(t+.025,.19,.29,780,590);
        eventTone(t+.065,.23,.22,1120,850);
        return .36;
      case 'miss':
        n(t,.36,.32,550,2600,.8,'bandpass',.10);
        return .45;
      case 'enemyKO':
        n(t,.58,.21,1800,250,.7,'bandpass',.025);
        n(t+.12,.53,.11,3500,800,1.5,'bandpass',.06);
        return .8;
      case 'allyKO':
        hit(t,.43);
        eventTone(t,.45,.17,150,65,'sine',.045);
        n(t+.07,.32,.15,420,150,1,'lowpass');
        return .65;
      case 'entangle':
        for(let i=0;i<4;i++)n(t+i*.065,.15,.18,1700-i*270,350,2.2);
        eventTone(t+.12,.2,.09,220,90);
        return .5;
      case 'sleep':
        n(t,.66,.12,1100,350,.8,'bandpass',.18);
        eventTone(t,.65,.055,180,120,'sine',.15);
        return .8;
      case 'mute':
        n(t,.19,.26,3500,180,1,'lowpass',.04);
        eventTone(t+.12,.16,.07,170,90);
        return .4;
      case 'paralyze':
        for(let i=0;i<7;i++)n(t+i*.042,.045,.17,2600+i*400,900,2);
        eventTone(t,.25,.07,100,60);
        return .45;
      case 'atkUp':
        n(t,.48,.24,420,3100,.9,'bandpass',.13);
        eventTone(t+.18,.28,.09,160,300,'sine',.06);
        return .6;
      case 'defUp':
        n(t,.35,.20,1600,450,1,'bandpass',.06);
        eventTone(t+.1,.42,.14,120,165,'sine',.08);
        return .65;
      case 'debuff':
        n(t,.54,.22,2100,180,.8,'bandpass',.06);
        eventTone(t,.43,.08,230,80);
        return .65;
      case 'clear':
        n(t,.42,.17,600,2900,1,'bandpass',.08);
        n(t+.14,.35,.06,4100,1600,1,'bandpass',.04);
        return .6;
    }
  }

  const techniques={step,sweep,smash,momentum,swell,texture,magicLaunch,magicImpact,bounce,
    waters,angelChoir,stormBed,explosion,tone};
  return {
    play(cue,{channel='action',seconds=Infinity,gain=1}={}){
      try {
        if(!connect())return;
        origin=ac.currentTime+.008;
        group=channel;limit=seconds;attenuation=gain;
        if(cue.event)return eventSound(cue.event);
        techniques[cue.sound]?.(...cue.args);
        if(cue.prepareChoir)prepareChoir(cue.prepareChoir);
      } catch { /* Unavailable browser audio must never interrupt battle. */ }
    },
    stop(channel){
      for(const voice of voices){
        if(channel&&voice.group!==channel)continue;
        try {
          const now=ac.currentTime;
          voice.node.gain.cancelScheduledValues(now);
          voice.node.gain.setTargetAtTime(0,now,.008);
          voice.src.stop(now+.025);
        } catch { /* Source already ended. */ }
        voices.delete(voice);
      }
    },
  };
}
