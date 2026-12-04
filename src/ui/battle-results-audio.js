export function partyLevelsGained(before,after) {
  const prior=before.party[0]?.level??0;
  // Engine party levels advance together. Count gains once per party level.
  return Math.max(0,(after.party[0]?.level??prior)-prior);
}

export function createBattleResultsAudio(audio,{notify=()=>{}}={}) {
  let releaseBase, releaseLevel, count=0, delay=0, level=0, sequence=0;

  function stop(){
    sequence++;
    const base=releaseBase, fanfare=releaseLevel;
    releaseBase=releaseLevel=null;
    count=delay=level=0;
    // Remove the underlying override first so a stop goes directly to exploration.
    base?.();fanfare?.();
    notify('');
  }
  function playLevel(){
    level++;
    count--;
    const id=sequence;
    const finished=()=>{
      if(id!==sequence)return;
      releaseLevel?.();
      releaseLevel=null;
      if(count>0)playLevel();
      else notify('Victory');
    };
    releaseLevel=audio.override('level',{restart:true,onEnded:finished});
    notify('Level up'+(level>1?' · '+level:''));
  }
  return {
    stop,
    celebrateLevel(){
      releaseLevel?.();
      const release=audio.override('level',{restart:true,onEnded:()=>{
        if(releaseLevel===release){release();releaseLevel=null;}
      }});
      releaseLevel=release;
    },
    play(kind,{levels=0,returnAfterDefeat=false}={}){
      stop();
      const id=sequence;
      if(kind==='level'){
        releaseBase=audio.override('level',{restart:true,onEnded:()=>{if(id===sequence)stop();}});
      } else {
        releaseBase=audio.override(kind,{restart:true,onEnded:()=>{
          if(id===sequence&&returnAfterDefeat)stop();
        }});
        if(kind==='victory'){count=levels;delay=2600;}
      }
      notify({victory:'Victory',defeat:'Defeat',level:'Level up'}[kind]);
    },
    update(ms){
      if(count<=0||releaseLevel)return;
      delay-=ms;
      if(delay<=0)playLevel();
    },
  };
}
