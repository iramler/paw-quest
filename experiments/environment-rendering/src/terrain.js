import {terrainAt,WORLD} from './world.js';
export const CHUNK=576,GUARD=3;
const MASKSTEP=3,LIMIT=24,SIDE=CHUNK+2*GUARD,SMALL=SIDE/MASKSTEP,CHUNK_MIB=SIDE*SIDE*4/1048576;
const PREFETCH_MARGIN=180,WORK_BUDGET_MS=2.5,RETAIN_DISTANCE=72;
const COLS=Math.ceil(WORLD.width/CHUNK),ROWS=Math.ceil(WORLD.height/CHUNK);
const LAYERS=['woodland_grass','willowbrook_dirt','woodland_dirt','paving'];
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
export const emptyTerrainStats=()=>({terrainHits:0,terrainMisses:0,terrainBuilds:0,terrainRepeatBuilds:0,terrainEvictions:0,terrainForcedEvictions:0,terrainPrefetchBuilds:0,terrainForegroundBuilds:0,terrainCanceledPrefetch:0,terrainMaskMS:0,terrainComposeMS:0,terrainForegroundMS:0,terrainPrefetchMS:0});
const keyOf=(col,row)=>col+','+row;
const coords=key=>key.split(',').map(Number);
const center=b=>({x:(b.left+b.right)/2,y:(b.top+b.bottom)/2});
export function chunkKeys(bounds){
 const a=[];
 for(let row=Math.max(0,Math.floor(bounds.top/CHUNK));row<=Math.min(ROWS-1,Math.floor(bounds.bottom/CHUNK));row++)
 for(let col=Math.max(0,Math.floor(bounds.left/CHUNK));col<=Math.min(COLS-1,Math.floor(bounds.right/CHUNK));col++)a.push(keyOf(col,row));
 return a;
}
function distance(key,b){
 const [c,r]=coords(key);
 return Math.hypot(Math.max(0,c*CHUNK-b.right,b.left-(c+1)*CHUNK),Math.max(0,r*CHUNK-b.bottom,b.top-(r+1)*CHUNK));
}
export function prefetchPlan(bounds,previous,limit,cache){
 const p=center(bounds),v=previous?{x:p.x-previous.x,y:p.y-previous.y}:{x:0,y:0};
 // Extend further in the direction of travel, but keep a margin on both sides
 // for reversals, slow approaches and camera easing.
 const margin=PREFETCH_MARGIN,forwardX=Math.sign(v.x)*margin,forwardY=Math.sign(v.y)*margin;
 const visible=chunkKeys(bounds),protect=new Set(visible);
 const near=chunkKeys({left:bounds.left-margin+Math.min(0,forwardX),right:bounds.right+margin+Math.max(0,forwardX),top:bounds.top-margin+Math.min(0,forwardY),bottom:bounds.bottom+margin+Math.max(0,forwardY)}).filter(k=>!protect.has(k));
 const future={left:bounds.left+forwardX,right:bounds.right+forwardX,top:bounds.top+forwardY,bottom:bounds.bottom+forwardY};
 // Favor approaching chunks. A small bias for resident chunks prevents
 // swapping near-equivalent neighbors every time the direction flips.
 const score=k=>distance(k,future)*.7+distance(k,bounds)*.3-(cache.has(k)?RETAIN_DISTANCE:0);
 near.sort((a,b)=>score(a)-score(b)||a.localeCompare(b));
 return {visible,protect,desired:near.slice(0,Math.max(0,limit-visible.length)),center:p,bounds};
}
// Clip at shared, integer backing-pixel boundaries, but sample the padded
// source at the original world transform. This removes both fractional gaps
// and the interpolated *outer edge* of an overlapping guard without scaling
// individual chunks differently. Adjacent clips share exact coordinates.
export function drawRegisteredChunk(ctx,canvas,col,row,m){
 const l=Math.round(col*CHUNK*m.a+m.e),r=Math.round(Math.min(WORLD.width,(col+1)*CHUNK)*m.a+m.e);
 const t=Math.round(row*CHUNK*m.d+m.f),b=Math.round(Math.min(WORLD.height,(row+1)*CHUNK)*m.d+m.f);
 if(r<=l||b<=t)return;
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.beginPath();ctx.rect(l,t,r-l,b-t);ctx.clip();
 ctx.setTransform(m.a,0,0,m.d,m.e,m.f);ctx.drawImage(canvas,col*CHUNK-GUARD,row*CHUNK-GUARD);ctx.restore();
}
export class TerrainRenderer{
 constructor(assets){this.assets=assets;this.cache=new Map();this.key='';this.buildMS=0;this.limit=LIMIT;this.activeLimit=LIMIT;this.frame=emptyTerrainStats();this.seen=new Set();this.pendingForced=0;this.job=null;this.workspace=null;this.previous=null;this.plan=null}
 setLimit(limit){this.limit=limit}
 drop(key){const c=this.cache.get(key);if(c){c.width=c.height=0;this.cache.delete(key);this.frame.terrainEvictions++}}
 releaseWorkspace(){if(this.workspace){for(const c of [this.workspace.overlay,this.workspace.small])c.width=c.height=0;this.workspace=null}}
 cancelJob(){if(this.job){this.job.canvas.width=this.job.canvas.height=0;this.job=null;this.frame.terrainCanceledPrefetch++}}
 clear({resetHistory=false}={}){
  this.pendingForced+=this.cache.size;for(const c of this.cache.values())c.width=c.height=0;this.cache.clear();
  this.cancelJob();this.releaseWorkspace();this.previous=null;this.plan=null;
  if(resetHistory){this.seen.clear();this.pendingForced=0}
 }
 configure(config){const key=[config.transitionWidth,config.irregularity].join(':');if(key!==this.key){this.clear({resetHistory:true});this.key=key}}
 victim(protect,desired){
  let worst=null,score=-Infinity;
  for(const k of this.cache.keys())if(!protect.has(k)){
   const v=(this.plan?distance(k,this.plan.bounds):0)+(desired.has(k)?-10000:0);
   if(v>score){score=v;worst=k}
  }
  return worst;
 }
 trim(extra=new Set()){
  const protect=new Set([...(this.plan?.protect??[]),...extra]),desired=new Set(this.plan?.desired??[]);
  while(this.cache.size>this.activeLimit){const key=this.victim(protect,desired);if(key===null)break;this.drop(key)}
 }
 pattern(ctx,name,x,y){
  const {image,world_repeat:[w,h]}=this.assets[name],p=ctx.createPattern(image,'repeat');
  p.setTransform(new DOMMatrix().translate(-x,-y).scale(w/image.width,h/image.height));return p;
 }
 workspaceFor(){
  if(!this.workspace){const overlay=surface(SIDE,SIDE),small=surface(SMALL,SMALL);this.workspace={overlay,oc:overlay.getContext('2d'),small,sc:small.getContext('2d')}}
  return this.workspace;
 }
 makeJob(col,row,config){
  const {sc}=this.workspaceFor(),canvas=surface(SIDE,SIDE);
  return {key:keyOf(col,row),x:col*CHUNK-GUARD,y:row*CHUNK-GUARD,col,row,config:{transitionWidth:config.transitionWidth,irregularity:config.irregularity},canvas,ctx:canvas.getContext('2d'),masks:LAYERS.map(()=>sc.createImageData(SMALL,SMALL)),nextRow:0,layer:-1};
 }
 advance(job,deadline){
  const {x,y,config,masks,ctx}=job,{overlay,oc,small,sc}=this.workspaceFor();
  const start=performance.now();let now=start;
  // Sample exactly the original world lattice, but avoid allocating arrays for
  // each sample. Yield between rows; one row is the smallest atomic CPU unit.
  while(job.nextRow<SMALL){
   const j=job.nextRow++;
   for(let i=0;i<SMALL;i++){
    const a=terrainAt(x+(i+.5)*MASKSTEP,y+(j+.5)*MASKSTEP,config),p=(j*SMALL+i)*4+3;
    masks[0].data[p]=Math.round(a.woodland*255);masks[1].data[p]=Math.round(a.dirt*255);
    masks[2].data[p]=Math.round(a.dirt*a.woodland*255);masks[3].data[p]=Math.round(a.paving*255);
   }
   now=performance.now();if(now>=deadline){this.frame.terrainMaskMS+=now-start;return false}
  }
  this.frame.terrainMaskMS+=now-start;
  const compositeStart=performance.now();
  // One composite layer can be indivisible. Bound speculative work to at most
  // one such pass per frame even if the CPU clock reports a small duration.
  do{
   if(job.layer<0){ctx.fillStyle=this.pattern(ctx,'meadow_grass',x,y);ctx.fillRect(0,0,SIDE,SIDE)}
   else {const i=job.layer;
    sc.putImageData(masks[i],0,0);oc.globalCompositeOperation='source-over';oc.clearRect(0,0,SIDE,SIDE);
    oc.fillStyle=this.pattern(oc,LAYERS[i],x,y);oc.fillRect(0,0,SIDE,SIDE);
    oc.globalCompositeOperation='destination-in';oc.drawImage(small,0,0,SIDE,SIDE);ctx.drawImage(overlay,0,0);
   }
   job.layer++;
   // Foreground misses must be finished synchronously rather than showing
   // missing terrain. Only the prefetch path uses a finite deadline.
  }while(job.layer<LAYERS.length&&deadline===Infinity);
  this.frame.terrainComposeMS+=performance.now()-compositeStart;
  return job.layer===LAYERS.length;
 }
 complete(job,foreground){
  if(this.seen.has(job.key))this.frame.terrainRepeatBuilds++;this.seen.add(job.key);
  this.frame.terrainBuilds++;this.frame[foreground?'terrainForegroundBuilds':'terrainPrefetchBuilds']++;
  this.cache.set(job.key,job.canvas);this.trim(new Set([job.key]));
  return job.canvas;
 }
 get(col,row,config){
  const key=keyOf(col,row);
  if(this.cache.has(key)){this.frame.terrainHits++;const c=this.cache.get(key);this.cache.delete(key);this.cache.set(key,c);return c}
  this.frame.terrainMisses++;const start=performance.now();
  const job=this.job?.key===key?this.job:this.makeJob(col,row,config);
  if(job===this.job)this.job=null;
  this.advance(job,Infinity);const c=this.complete(job,true),ms=performance.now()-start;
  this.frame.terrainForegroundMS+=ms;this.buildMS+=ms;
  return c;
 }
 advancePrefetch(config){
  const start=performance.now(),{protect,desired}=this.plan;
  if(this.job&&!desired.includes(this.job.key)&&!protect.has(this.job.key))this.cancelJob();
  // Speculation must never evict a visible chunk or exceed the retained
  // capacity. Retain the job separately until it is complete.
  if(!this.job){const key=desired.find(k=>!this.cache.has(k));if(!key)return;
   if(this.cache.size>=this.activeLimit&&this.victim(protect,new Set(desired))===null)return;
   const [col,row]=coords(key);this.job=this.makeJob(col,row,config);
  }
  const done=this.advance(this.job,start+WORK_BUDGET_MS);
  if(done){const job=this.job;this.job=null;this.complete(job,false)}
  const ms=performance.now()-start;this.buildMS+=ms;this.frame.terrainPrefetchMS+=ms;
 }
 draw(ctx,bounds,config){
  this.configure(config);this.frame=emptyTerrainStats();this.frame.terrainForcedEvictions=this.pendingForced;this.pendingForced=0;this.buildMS=0;
  const visible=chunkKeys(bounds);this.activeLimit=Math.max(this.limit,visible.length);
  this.plan=prefetchPlan(bounds,this.previous,this.activeLimit,this.cache);this.previous=this.plan.center;this.trim();
  const m=ctx.getTransform();
  ctx.save();ctx.beginPath();ctx.rect(0,0,WORLD.width,WORLD.height);ctx.clip();
  for(const key of visible){const [c,r]=coords(key);drawRegisteredChunk(ctx,this.get(c,r,config),c,r,m)}
  ctx.restore();
  // Slices execute only after visible paint, never before required terrain.
  this.advancePrefetch(config);
  if(!this.job)this.releaseWorkspace();
  return visible.length;
 }
 get cacheMiB(){return this.cache.size*CHUNK_MIB}
 get workingMiB(){return (this.workspace?CHUNK_MIB+SMALL*SMALL*4/1048576:0)+(this.job?CHUNK_MIB+4*SMALL*SMALL*4/1048576:0)}
 get memoryMiB(){return this.cacheMiB+this.workingMiB}
}
