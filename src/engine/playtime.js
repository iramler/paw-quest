const validTime=value=>Number.isSafeInteger(value)&&value>=0;

// Version 1 saves can omit the ledger. A missing chapter entry means the
// elapsed time at completion is unknown, even when the chapter is complete.
export function readPlaytime(saved) {
  if(saved===undefined)return {totalMs:0,completedChapters:{}};
  const {totalMs,completedChapters}=saved??{};
  if(!validTime(totalMs)||!completedChapters||typeof completedChapters!=='object'||Array.isArray(completedChapters)||
    Object.entries(completedChapters).some(([chapter,time])=>!/^([1-9][0-9]*)$/.test(chapter)||!validTime(time)||time>totalMs)) {
    throw new Error('Invalid playtime in save.');
  }
  return {totalMs,completedChapters:{...completedChapters}};
}

export function formatPlaytime(ms) {
  const seconds=Math.floor(ms/1000);
  return [Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60]
    .map(value=>String(value).padStart(2,'0')).join(':');
}

export function createPlaytimeClock({now=()=>performance.now(),maxGapMs=2000}={}) {
  let {totalMs,completedChapters}=readPlaytime();
  let last=null;
  function tick() {
    if(last===null)return;
    const time=now(), elapsed=time-last;
    last=time;
    // Long frame gaps cover OS sleep and browser freezes that send no event.
    if(elapsed>0&&elapsed<=maxGapMs)totalMs=Math.min(Number.MAX_SAFE_INTEGER,totalMs+elapsed);
  }
  function complete(chapter) {
    tick();
    completedChapters[chapter]??=Math.floor(totalMs);
    return completedChapters[chapter];
  }
  return {
    tick,
    load(saved) {
      ({totalMs,completedChapters}=readPlaytime(saved));
      if(last!==null)last=now();
    },
    setActive(active) {
      if(active===(last!==null))return;
      tick();
      last=active?now():null;
    },
    elapsed() {
      tick();
      return Math.floor(totalMs);
    },
    complete,
    snapshot({completeChapter}={}) {
      if(completeChapter===undefined)tick();
      else complete(completeChapter);
      return {totalMs:Math.floor(totalMs),completedChapters:{...completedChapters}};
    },
  };
}
