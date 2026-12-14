// Both approved battle atlases use the same facing for each cell. The
// lunging attack is already left-facing, and the result poses face the camera.
const battleFacing={
  idle:['right','right','right','right'],
  attack:['right','right','left','right'],
  cast:['right','right','right','right'],
  guard:['right','right','right','right'],
  hurt:['right','right','right','right'],
  defeated:['front','front','front','front'],
  victory:['front','front','front','front'],
};

export function drawWibbleBattleCell(ctx,{image,manifest},pose,column,center,top,size,side) {
  const {frameWidth:w,frameHeight:h,rows}=manifest;
  const facing=battleFacing[pose][column];
  const target=side==='party'?'left':'right';
  ctx.save();
  ctx.translate(center,top);
  if(facing!=='front'&&facing!==target)ctx.scale(-1,1);
  ctx.drawImage(image,column*w,rows.indexOf(pose)*h,w,h,-size/2,0,size,size);
  ctx.restore();
}

export function wibblePose(actor,{key,hurt=false,victory=false,captive=false,exhausted=false}={}) {
  if(!actor.hp)return 'defeated';
  if(captive){
    if(key==='cast')return 'forced_healing';
    return exhausted||actor.mp<=(actor.stats?.mp??0)*.5?'exhausted':'captive';
  }
  if(hurt)return 'hurt';
  if(key)return key==='defend'?'guard':key;
  return actor.defendMultiplier?'guard':victory?'victory':'idle';
}

// Partial exhaustion uses progressively lower frames. The final frame also
// opens the recovery row, so the scripted Heal never cuts to a fresh pose.
export function captiveExhaustionTime(actor,manifest,fullyExhausted) {
  if(fullyExhausted||actor.mp===0)return Infinity;
  return actor.mp<=actor.stats.mp*.25?manifest.timingsMs.exhausted[0]+manifest.timingsMs.exhausted[1]:0;
}

export function narrativeColumn(manifest,key,elapsed,reduced=false) {
  const times=manifest.timingsMs[key];
  if(reduced){
    if(key==='forced_healing')return 2;
    if(key!=='exhausted')return key==='recovering'?times.length-1:0;
  }

  const duration=times.reduce((sum,time)=>sum+time,0);
  let remaining=manifest.loop.includes(key)?elapsed%duration:Math.min(elapsed,duration);
  for(let column=0;column<times.length-1;column++){
    if(remaining<times[column])return column;
    remaining-=times[column];
  }
  return times.length-1;
}

export function drawWibbleNarrative(ctx,{image,manifest},key,elapsed,x,y,size,reduced=false) {
  const {frameWidth:w,frameHeight:h,rows}=manifest;
  const column=narrativeColumn(manifest,key,elapsed,reduced);
  ctx.drawImage(image,column*w,rows.indexOf(key)*h,w,h,x-size/2,y-size*100/h,size,size);
}
