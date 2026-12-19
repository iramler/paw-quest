// Presentation cadence, not a GPU timing or proof of displayed frames.
export function summarizeFrames(rows){
 const values=rows.map(r=>r.interval).filter(v=>Number.isFinite(v)&&v>0).sort((a,b)=>a-b);
 const n=values.length,total=values.reduce((a,b)=>a+b,0),q=p=>n?values[Math.ceil(p*n)-1]:null;
 return {frames:n,elapsedMS:total,fps:total?n*1000/total:null,meanMS:n?total/n:null,medianMS:q(.5),p95MS:q(.95),p99MS:q(.99),delayedFrames:values.filter(v=>v>25).length,estimatedMissed60Hz:values.reduce((a,v)=>a+Math.max(0,Math.round(v/(1000/60))-1),0)};
}
