import {WORLD,TILE,cameraBounds,clamp} from './world.js';
import {TerrainRenderer} from './terrain.js';
import {QUALITY,validQuality,backingSize,partRect} from './quality.js';
const screenCanvas=()=>document.createElement('canvas');
function drawPart(g,a,key,r,scale){
 const part=a.parts[key];g.drawImage(a.atlas,...part.source,...partRect(part,r,scale));
}
export function treeRect(t,a){return {x:t.x-a.anchor[0]*t.scale,y:t.y-a.anchor[1]*t.scale,w:640*t.scale,h:736*t.scale}}
export function visible(t,a,b){let r=treeRect(t,a);return r.x+r.w+36>b.left&&r.x-36<b.right&&r.y+r.h+36>b.top&&r.y-36<b.bottom}
export function canOccupy(x,y,trees,radius=9){
 return x>radius&&x<WORLD.width-radius&&y>radius&&y<WORLD.height-radius&&!trees.some(t=>Math.hypot(t.x-x,t.y-y)<t.radius+radius);
}
export class Renderer{
 constructor(canvas,assets,quality='balanced'){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.assets=assets;
  this.terrain=new TerrainRenderer(assets.terrain);this.shadow=screenCanvas();this.sh=this.shadow.getContext('2d');this.shadowKey='';this.shadowBuildMS=0;
  this.scratch=screenCanvas();this.scratchCtx=this.scratch.getContext('2d');
  this.alpha=new Map();this.last={};this.decorations=[];this.atmosphere=null;this.sorted=null;this.sourceTrees=null;
  this.reduced=matchMedia('(prefers-reduced-motion: reduce)');
  this.applyQuality(quality,assets);
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas);
 }
 applyQuality(quality,assets){
  this.quality=validQuality(quality);this.assets=assets;const q=QUALITY[this.quality];
  this.terrain.setLimit(q.groundCache);
  if(this.shadowRatio!==q.shadowScale){
   this.shadowRatio=q.shadowScale;this.shadow.width=WORLD.width*q.shadowScale;this.shadow.height=WORLD.height*q.shadowScale;this.shadowKey='';
  }
  const caps=Object.values(assets.trees).map(a=>a.parts.canopy.source);
  this.scratch.width=Math.max(...caps.map(p=>p[2]));this.scratch.height=Math.max(...caps.map(p=>p[3]));
  this.resize();this.alpha.clear();
 }
 resize(){
  const r=this.canvas.getBoundingClientRect(),native=devicePixelRatio||1;
  this.w=r.width;this.h=r.height;this.native=native;
  const {width:w,height:h}=backingSize(r.width,r.height,native,this.quality);
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}
  this.dx=w/Math.max(1,r.width);this.dy=h/Math.max(1,r.height);
 }
 reset(){this.alpha.clear()}
 invalidateVegetation(){this.alpha.clear();this.shadowKey='';this.sorted=null}
 transform(g,camera,zoom){g.setTransform(this.dx*zoom,0,0,this.dy*zoom,this.dx*(this.w/2-camera.x*zoom),this.dy*(this.h/2-camera.y*zoom))}
 overlapScore(t,a,player){
  if(t.y<=player.y)return 0;
  let r=treeRect(t,a),map=a.occupancy;
  if(player.x+12<r.x||player.x-12>r.x+r.w||player.y-12<r.y||player.y-62>r.y+r.h)return 0;
  let score=0;for(let dy of [-12,-32,-48,-62])for(let dx of [-12,0,12]){
   let i=Math.floor((player.x+dx-r.x)/r.w*80),j=Math.floor((player.y+dy-r.y)/r.h*92);
   if(i>=0&&i<80&&j>=0&&j<92&&(map[(j*80+i)>>3] & (1<<((j*80+i)&7))))score++;
  }
  return score;
 }
 actorOverlaps(t,a,p){return this.overlapScore(t,a,p)>0}
 buildShadows(trees,c){
  const key=[c.shadowScale,c.shadowOffset,c.shadowSoftness].join(':');this.shadowBuildMS=0;if(this.shadowKey===key)return;this.shadowKey=key;
  let start=performance.now(),sh=this.sh,ratio=this.shadowRatio;sh.setTransform(1,0,0,1,0,0);sh.clearRect(0,0,this.shadow.width,this.shadow.height);sh.setTransform(ratio,0,0,ratio,0,0);
  for(let t of trees){let a=this.assets.trees[t.species],s=t.scale*c.shadowScale,o=c.shadowOffset*t.height/a.visible_heights_px[1];drawPart(sh,a,"shadow",{x:t.x-a.anchor[0]*s+o,y:t.y-a.anchor[1]*s+o*.55},s)}
  // Supplied masks already have soft edges. Optional extra softness uses one
  // temporary full-surface blur, never one expensive filter per tree.
  if(c.shadowSoftness>0&&'filter' in sh){let tmp=screenCanvas();tmp.width=this.shadow.width;tmp.height=this.shadow.height;let tg=tmp.getContext('2d');tg.filter='blur('+(c.shadowSoftness*ratio)+'px)';tg.drawImage(this.shadow,0,0);sh.setTransform(1,0,0,1,0,0);sh.clearRect(0,0,this.shadow.width,this.shadow.height);sh.drawImage(tmp,0,0);tmp.width=tmp.height=0;}
  this.shadowBuildMS=performance.now()-start;
 }
 draw(player,camera,trees,c,dt,clock){
  const begin=performance.now(),g=this.ctx;
  if(this.native!==(devicePixelRatio||1))this.resize();g.setTransform(1,0,0,1,0,0);g.fillStyle='#26392b';g.fillRect(0,0,this.canvas.width,this.canvas.height);
  const b=cameraBounds(camera,this.w,this.h,c.zoom);this.transform(g,camera,c.zoom);
  const chunks=this.terrain.draw(g,b,c),groundEnd=performance.now();
  for(let deco of this.decorations)deco.draw(g,b,c);
  // Sort static depth entries only after regeneration, preserving the same ID tie break.
  if(!this.sorted||this.sourceTrees!==trees){
   this.sourceTrees=trees;this.sorted=trees.map(t=>({t,r:treeRect(t,this.assets.trees[t.species])})).sort((a,b)=>a.t.y-b.t.y||a.t.id.localeCompare(b.t.id));
  }
  const inView=this.sorted.filter(({r})=>r.x+r.w+36>b.left&&r.x-36<b.right&&r.y+r.h+36>b.top&&r.y-36<b.bottom);
  const current=new Set(inView.map(o=>o.t.id));for(const id of this.alpha.keys())if(!current.has(id))this.alpha.delete(id);
  // Static half-resolution world shadow surface. Rebuild only when generation or
  // shadow geometry changes, not when camera/actor moves. One capped composite.
  if(c.shadowOpacity>0)this.buildShadows(trees,c);
  const ratio=this.shadowRatio,sx=Math.max(0,Math.floor(b.left*ratio)),sy=Math.max(0,Math.floor(b.top*ratio));
  const sw=Math.min(this.shadow.width,Math.ceil(b.right*ratio))-sx,sh=Math.min(this.shadow.height,Math.ceil(b.bottom*ratio))-sy;
  if(c.shadowOpacity>0&&sw>0&&sh>0){g.globalAlpha=c.shadowOpacity;g.drawImage(this.shadow,sx,sy,sw,sh,sx/ratio,sy/ratio,sw/ratio,sh/ratio);g.globalAlpha=1;}
  // Ground-contact sort, stable ID tie. Each tree's trunk and canopy are consecutive at its depth.
  // Separate canopy role allows reveal; global overhead pass would overpaint nearer trees incorrectly.
  const shadowEnd=performance.now();
  let faded=0,actorDrawn=false;
  for(const {t,r} of inView){
   if(!actorDrawn&&(t.y>player.y||(t.y===player.y&&t.id.localeCompare('@lyra')>0))){this.drawActor(g,player,clock);actorDrawn=true}
   const a=this.assets.trees[t.species],intersects=c.canopyTransparency<1&&this.actorOverlaps(t,a,player);
   let prior=this.alpha.get(t.id)??1,target=intersects?c.canopyTransparency:1;
   let opacity=this.reduced.matches?target:prior+(target-prior)*(1-Math.exp(-dt/65));
   if(Math.abs(target-opacity)<.008)opacity=target;
   if(opacity<1)this.alpha.set(t.id,opacity);else this.alpha.delete(t.id);
   if(opacity<.99)faded++;
   if(opacity===1)drawPart(g,a,'combined',r,t.scale);
   else{
    drawPart(g,a,'trunk',r,t.scale);
    const sc=this.scratchCtx,part=a.parts.canopy,[x,y,w,h]=part.rect,[,,pw,ph]=part.source;
    sc.setTransform(1,0,0,1,0,0);sc.globalCompositeOperation='source-over';sc.clearRect(0,0,pw,ph);sc.drawImage(a.atlas,...part.source,0,0,pw,ph);
    // Transform original source coordinates to the cropped atlas part; identical world radius.
    sc.setTransform(pw/w,0,0,ph/h,-x*pw/w,-y*ph/h);
    sc.globalCompositeOperation='destination-out';
    const px=(player.x-r.x)/t.scale,py=(player.y-33-r.y)/t.scale,inner=22/t.scale,outer=59/t.scale;
    const grad=sc.createRadialGradient(px,py,inner,px,py,outer);grad.addColorStop(0,'rgba(0,0,0,'+(1-opacity)+')');grad.addColorStop(1,'rgba(0,0,0,0)');
    sc.fillStyle=grad;sc.fillRect(px-outer,py-outer,outer*2,outer*2);sc.globalCompositeOperation='source-over';
    g.drawImage(this.scratch,0,0,pw,ph,...partRect(part,r,t.scale));
   }
  }
  if(!actorDrawn)this.drawActor(g,player,clock);
  if(this.atmosphere)this.atmosphere(g,b,c);
  if(c.grid||c.collisions||c.anchors)this.overlay(g,inView.map(o=>o.t),b,c,player);
  this.last={groundMS:groundEnd-begin,shadowMS:shadowEnd-groundEnd,objectsMS:performance.now()-shadowEnd,drawMS:performance.now()-begin,visible:inView.length,total:trees.length,faded,chunks,chunkBuildMS:this.terrain.buildMS,...this.terrain.frame,cachedMiB:this.terrain.cacheMiB,terrainWorkingMiB:this.terrain.workingMiB,shadowMiB:this.shadow.width*this.shadow.height*4/1048576,shadowBuildMS:c.shadowOpacity>0?this.shadowBuildMS:0,combinedMiB:0,scratchMiB:this.scratch.width*this.scratch.height*4/1048576,backingMiB:this.canvas.width*this.canvas.height*4/1048576,cacheEntries:this.terrain.cache.size,cacheLimit:this.terrain.activeLimit,quality:this.quality,estimatedMiB:this.assets.decodedMiB+this.terrain.memoryMiB+(this.shadow.width*this.shadow.height+this.scratch.width*this.scratch.height+this.canvas.width*this.canvas.height)*4/1048576};
  return this.last;
 }
 drawActor(g,p,clock){
  let s=this.assets.sprite,row=s.directions.indexOf(p.direction),col=p.moving?s.walkSequence[Math.floor(clock/s.frameDurationMs)%s.walkSequence.length]:s.idleFrame;
  g.fillStyle='#18251b55';g.beginPath();g.ellipse(p.x,p.y,13,5,0,0,Math.PI*2);g.fill();
  // Audit: 24.58 x 36.86 legacy pixels, doubled into this 48px/tile render space.
  g.drawImage(this.assets.lyra,col*s.frameWidth,row*s.frameHeight,s.frameWidth,s.frameHeight,p.x-24.58,p.y-71.5,49.16,73.72);
 }
 overlay(g,trees,b,c,player){
  if(c.grid){g.strokeStyle='#d9ebc83d';g.lineWidth=1/c.zoom;g.beginPath();for(let x=Math.max(0,Math.floor(b.left/TILE)*TILE);x<b.right;x+=TILE){g.moveTo(x,b.top);g.lineTo(x,b.bottom)}for(let y=Math.max(0,Math.floor(b.top/TILE)*TILE);y<b.bottom;y+=TILE){g.moveTo(b.left,y);g.lineTo(b.right,y)}g.stroke()}
  for(let t of trees){
   if(c.collisions){g.strokeStyle='#ff8864';g.fillStyle='#ff886433';g.lineWidth=1.5/c.zoom;g.beginPath();g.arc(t.x,t.y,t.radius,0,Math.PI*2);g.fill();g.stroke()}
   if(c.anchors){g.strokeStyle='#f8ee97';g.lineWidth=1.5/c.zoom;g.beginPath();g.moveTo(t.x-7,t.y);g.lineTo(t.x+7,t.y);g.moveTo(t.x,t.y-7);g.lineTo(t.x,t.y+7);g.stroke()}
  }
  if(c.anchors){g.fillStyle='#fff';g.fillRect(player.x-2,player.y-2,4,4)}
 }
}
