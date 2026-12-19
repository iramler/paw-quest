import {WORLD,TILE,cameraBounds,clamp} from './world.js';
import {TerrainRenderer} from './terrain.js';
const screenCanvas=()=>document.createElement('canvas');
function alphaMap(im){
 const c=screenCanvas();c.width=80;c.height=92;let g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,c.width,c.height);return g.getImageData(0,0,c.width,c.height).data;
}
export function treeRect(t,a){return {x:t.x-a.anchor[0]*t.scale,y:t.y-a.anchor[1]*t.scale,w:640*t.scale,h:736*t.scale}}
export function visible(t,a,b){let r=treeRect(t,a);return r.x+r.w+36>b.left&&r.x-36<b.right&&r.y+r.h+36>b.top&&r.y-36<b.bottom}
export function canOccupy(x,y,trees,radius=9){
 return x>radius&&x<WORLD.width-radius&&y>radius&&y<WORLD.height-radius&&!trees.some(t=>Math.hypot(t.x-x,t.y-y)<t.radius+radius);
}
export class Renderer{
 constructor(canvas,assets){
  this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});this.assets=assets;
  this.terrain=new TerrainRenderer(assets.terrain);this.shadow=screenCanvas();this.shadow.width=WORLD.width/2;this.shadow.height=WORLD.height/2;this.sh=this.shadow.getContext('2d');this.shadowKey='';this.shadowBuildMS=0;this.scratch=screenCanvas();this.scratch.width=640;this.scratch.height=736;this.scratchCtx=this.scratch.getContext('2d');
  this.maps=Object.fromEntries(Object.entries(assets.trees).map(([k,a])=>[k,alphaMap(a.images.canopy)]));
  this.alpha=new Map();this.last={};this.decorations=[];this.atmosphere=null;this.combined={};
  for(const [k,a] of Object.entries(assets.trees)){const [x,y,x1,y1]=a.visible_bbox;let canvas=screenCanvas();canvas.width=x1-x;canvas.height=y1-y;let g=canvas.getContext('2d');g.drawImage(a.images.trunk,-x,-y);g.drawImage(a.images.canopy,-x,-y);this.combined[k]=canvas;}
  this.combinedMiB=Object.values(this.combined).reduce((sum,c)=>sum+c.width*c.height*4,0)/1048576;
  this.observer=new ResizeObserver(()=>this.resize());this.observer.observe(canvas);
 }
 resize(){
  const r=this.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
  this.w=r.width;this.h=r.height;this.dpr=dpr;
  let w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h}
 }
 reset(){this.alpha.clear()}
 invalidateVegetation(){this.alpha.clear();this.shadowKey=''}
 transform(g,camera,zoom){g.setTransform(this.dpr*zoom,0,0,this.dpr*zoom,this.dpr*(this.w/2-camera.x*zoom),this.dpr*(this.h/2-camera.y*zoom))}
 overlapScore(t,a,player){
  if(t.y<=player.y)return 0;
  let r=treeRect(t,a),map=this.maps[t.species];
  let score=0;for(let dy of [-12,-32,-48,-62])for(let dx of [-12,0,12]){
   let i=Math.floor((player.x+dx-r.x)/r.w*80),j=Math.floor((player.y+dy-r.y)/r.h*92);
   if(i>=0&&i<80&&j>=0&&j<92&&map[(j*80+i)*4+3]>50)score++;
  }
  return score;
 }
 actorOverlaps(t,a,p){return this.overlapScore(t,a,p)>0}
 buildShadows(trees,c){
  const key=[c.shadowScale,c.shadowOffset,c.shadowSoftness].join(':');this.shadowBuildMS=0;if(this.shadowKey===key)return;this.shadowKey=key;
  let start=performance.now(),sh=this.sh;sh.setTransform(1,0,0,1,0,0);sh.clearRect(0,0,this.shadow.width,this.shadow.height);sh.setTransform(.5,0,0,.5,0,0);
  for(let t of trees){let a=this.assets.trees[t.species],s=t.scale*c.shadowScale,o=c.shadowOffset*t.height/a.visible_heights_px[1];sh.drawImage(a.images.shadow,t.x-a.anchor[0]*s+o,t.y-a.anchor[1]*s+o*.55,640*s,736*s)}
  // Supplied masks already have soft edges. Optional extra softness uses one
  // temporary full-surface blur, never one expensive filter per tree.
  if(c.shadowSoftness>0&&'filter' in sh){let tmp=screenCanvas();tmp.width=this.shadow.width;tmp.height=this.shadow.height;let tg=tmp.getContext('2d');tg.filter='blur('+(c.shadowSoftness*.5)+'px)';tg.drawImage(this.shadow,0,0);sh.setTransform(1,0,0,1,0,0);sh.clearRect(0,0,this.shadow.width,this.shadow.height);sh.drawImage(tmp,0,0);tmp.width=tmp.height=0;}
  this.shadowBuildMS=performance.now()-start;
 }
 draw(player,camera,trees,c,dt,clock){
  const begin=performance.now(),g=this.ctx;
  if(this.dpr!==Math.min(devicePixelRatio||1,2))this.resize();g.setTransform(1,0,0,1,0,0);g.fillStyle='#26392b';g.fillRect(0,0,this.canvas.width,this.canvas.height);
  const b=cameraBounds(camera,this.w,this.h,c.zoom);this.transform(g,camera,c.zoom);
  const chunks=this.terrain.draw(g,b,c),groundEnd=performance.now();
  for(let deco of this.decorations)deco.draw(g,b,c);
  const inView=trees.filter(t=>visible(t,this.assets.trees[t.species],b));
  // Static half-resolution world shadow surface. Rebuild only when generation or
  // shadow geometry changes, not when camera/actor moves. One capped composite.
  if(c.shadowOpacity>0)this.buildShadows(trees,c);
  const sx=Math.max(0,Math.floor(b.left/2)),sy=Math.max(0,Math.floor(b.top/2));
  const sw=Math.min(this.shadow.width,Math.ceil(b.right/2))-sx,sh=Math.min(this.shadow.height,Math.ceil(b.bottom/2))-sy;
  if(c.shadowOpacity>0&&sw>0&&sh>0){g.globalAlpha=c.shadowOpacity;g.drawImage(this.shadow,sx,sy,sw,sh,sx*2,sy*2,sw*2,sh*2);g.globalAlpha=1;}
  // Ground-contact sort, stable ID tie. Each tree's trunk and canopy are consecutive at its depth.
  // Separate canopy role allows reveal; global overhead pass would overpaint nearer trees incorrectly.
  const shadowEnd=performance.now();
  const ordered=[...inView.map(t=>({id:t.id,y:t.y,t})),{id:'@lyra',y:player.y}].sort((a,b)=>a.y-b.y||a.id.localeCompare(b.id));
  let faded=0;
  for(let o of ordered){
   if(!o.t){this.drawActor(g,player,clock);continue}
   let t=o.t,a=this.assets.trees[t.species],r=treeRect(t,a),intersects=c.canopyTransparency<1&&this.actorOverlaps(t,a,player);
   let prior=this.alpha.get(t.id)??1,target=intersects?c.canopyTransparency:1;
   let opacity=matchMedia('(prefers-reduced-motion: reduce)').matches?target:prior+(target-prior)*(1-Math.exp(-dt/65));
   if(Math.abs(target-opacity)<.008)opacity=target;
   this.alpha.set(t.id,opacity);if(opacity<.99)faded++;
   if(opacity===1){
    // Exact visible composite cached once at source resolution; no change to approved files.
    let [x,y]=a.visible_bbox,im=this.combined[t.species];g.drawImage(im,r.x+x*t.scale,r.y+y*t.scale,im.width*t.scale,im.height*t.scale);
   }else{
    g.drawImage(a.images.trunk,r.x,r.y,r.w,r.h);
    // Local feathered cutaway in canopy-only scratch surface. Retain silhouette and upper branches.
    const sc=this.scratchCtx,px=(player.x-r.x)/t.scale,py=(player.y-33-r.y)/t.scale;
    sc.globalCompositeOperation='source-over';sc.clearRect(0,0,640,736);sc.drawImage(a.images.canopy,0,0);
    sc.globalCompositeOperation='destination-out';
    let inner=22/t.scale,outer=59/t.scale,grad=sc.createRadialGradient(px,py,inner,px,py,outer);
    grad.addColorStop(0,'rgba(0,0,0,'+(1-opacity)+')');grad.addColorStop(1,'rgba(0,0,0,0)');
    sc.fillStyle=grad;sc.fillRect(px-outer,py-outer,2*outer,2*outer);sc.globalCompositeOperation='source-over';
    g.drawImage(this.scratch,r.x,r.y,r.w,r.h);
   }
  }
  if(this.atmosphere)this.atmosphere(g,b,c);
  this.overlay(g,inView,b,c,player);
  this.last={groundMS:groundEnd-begin,shadowMS:shadowEnd-groundEnd,objectsMS:performance.now()-shadowEnd,drawMS:performance.now()-begin,visible:inView.length,total:trees.length,faded,chunks,chunkBuildMS:this.terrain.buildMS,cachedMiB:this.terrain.memoryMiB,shadowMiB:this.shadow.width*this.shadow.height*4/1048576,shadowBuildMS:c.shadowOpacity>0?this.shadowBuildMS:0,combinedMiB:this.combinedMiB};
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
