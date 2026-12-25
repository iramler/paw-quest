// Presentation cadence, not a GPU timing or proof of displayed frames.
export function summarizeFrames(rows){
 const values=rows.map(r=>r.interval).filter(v=>Number.isFinite(v)&&v>0).sort((a,b)=>a-b);
 const n=values.length,total=values.reduce((a,b)=>a+b,0),q=p=>n?values[Math.ceil(p*n)-1]:null;
 return {frames:n,elapsedMS:total,fps:total?n*1000/total:null,meanMS:n?total/n:null,medianMS:q(.5),p95MS:q(.95),p99MS:q(.99),maxMS:n?values[n-1]:null,over33MS:values.filter(v=>v>1000/30).length,over50MS:values.filter(v=>v>50).length,over100MS:values.filter(v=>v>100).length,delayedFrames:values.filter(v=>v>25).length,estimatedMissed60Hz:values.reduce((a,v)=>a+Math.max(0,Math.round(v/(1000/60))-1),0)};
}

// Fixed traversal test: horizontal at y=1152, crosses all six terrain columns at
// ordinary running speed, repeat bouts, explicit eviction at 80s.
export const TRAVERSAL=Object.freeze({durationMS:120000,evictMS:80000,left:340,right:2732,y:1152,speed:.18});
export function traversalPosition(elapsedMS){const {left,right,y,speed}=TRAVERSAL,length=right-left,dist=Math.max(0,elapsedMS)*speed,phase=dist%(length*2);return {x:left+(phase<=length?phase:length*2-phase),y,direction:phase<=length?'right':'left',moving:true}}
export function traversalPhase(ms){return ms< (TRAVERSAL.right-TRAVERSAL.left)/TRAVERSAL.speed?'cold':ms<TRAVERSAL.evictMS?'repeated':'after-forced-eviction'}
export function summarizeTraversal(rows){
 const sum=k=>rows.reduce((n,r)=>n+(r[k]||0),0),max=k=>rows.reduce((n,r)=>Math.max(n,r[k]||0),0);
 const hits=sum('terrainHits'),misses=sum('terrainMisses');
 return {...summarizeFrames(rows),hits,misses,hitRate:hits+misses?hits/(hits+misses):null,builds:sum('terrainBuilds'),foregroundBuilds:sum('terrainForegroundBuilds'),prefetchBuilds:sum('terrainPrefetchBuilds'),repeatBuilds:sum('terrainRepeatBuilds'),evictions:sum('terrainEvictions'),forcedEvictions:sum('terrainForcedEvictions'),totalBuildMS:sum('chunkBuildMS'),maxBuildMS:max('chunkBuildMS'),maxShadowBuildMS:max('shadowBuildMS'),maxDrawMS:max('drawMS'),maxRetainedMiB:max('estimatedMiB'),maxCacheMiB:max('cachedMiB'),maxWorkingMiB:max('terrainWorkingMiB'),foregroundMS:sum('terrainForegroundMS'),prefetchMS:sum('terrainPrefetchMS'),cancelledPrefetch:sum('terrainCanceledPrefetch'),postBuildOver33MS:rows.filter((r,i)=>i>0&&rows[i-1].chunkBuildMS>0&&r.interval>1000/30).length};
}
