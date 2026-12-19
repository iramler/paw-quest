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
  this.terrain=new TerrainRenderer(assets.terrain);this.shadow=screenCanvas();this.sh=this.shadow.getContext('2d');
  this.maps=Object.fromEntries(Object.entries(assets.trees).map(([k,a])=>[k,alphaMap(a.images.canopy)]));
  this.alpha=new Map();this.last={};this.decorations=[];this.atmosphere=null;
 }
 resize(){
  const r=this.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
  this.w=r.width;this.h=r.height;this.dpr=dpr;
  let w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
  if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;this.shadow.width=w;this.shadow.height=h}
 }
 reset(){this.alpha.clear()}
 transform(g,camera,zoom){g.setTransform(this.dpr*zoom,0,0,this.dpr*zoom,this.dpr*(this.w/2-camera.x*zoom),this.dpr*(this.h/2-camera.y*zoom))}
 actorOverlaps(t,a,player){
  if(t.y<=player.y)return false;
  let r=treeRect(t,a),map=this.maps[t.species];
  for(let dy of [-12,-32,-48,-62])for(let dx of [-12,0,12]){
   let i=Math.floor((player.x+dx-r.x)/r.w*80),j=Math.floor((player.y+dy-r.y)/r.h*92);
   if(i>=0&&i<80&&j>=0&&j<92&&map[(j*80+i)*4+3]>50)return true;
  }
  return false;
 }
 draw(player,camera,trees,c,dt,clock){
  const begin=performance.now(),g=this.ctx;
  this.resize();g.setTransform(1,0,0,1,0,0);g.fillStyle='#26392b';g.fillRect(0,0,this.canvas.width,this.canvas.height);
  const b=cameraBounds(camera,this.w,this.h,c.zoom);this.transform(g,camera,c.zoom);
  const chunks=this.terrain.draw(g,b,c);
  for(let deco of this.decorations)deco.draw(g,b,c);
  const inView=trees.filter(t=>visible(t,this.assets.trees[t.species],b));
  // Shadow pass: overlapping masks accumulate in a separate surface; one capped opacity at composite time.
  const sh=this.sh;sh.setTransform(1,0,0,1,0,0);sh.clearRect(0,0,this.shadow.width,this.shadow.height);
  this.transform(sh,camera,c.zoom);
  if('filter' in sh)sh.filter=c.shadowSoftness?'blur('+c.shadowSoftness+'px)':'none';
  for(let t of inView){
   let a=this.assets.trees[t.species],s=t.scale*c.shadowScale,offset=c.shadowOffset*t.height/a.visible_heights_px[1];
   sh.drawImage(a.images.shadow,t.x-a.anchor[0]*s+offset,t.y-a.anchor[1]*s+offset*.55,640*s,736*s);
  }
  if('filter' in sh)sh.filter='none';
  g.save();g.setTransform(1,0,0,1,0,0);g.globalAlpha=c.shadowOpacity;g.drawImage(this.shadow,0,0);g.restore();
  // Ground-contact sort, stable ID tie. Each tree's trunk and canopy are consecutive at its depth.
  // Separate canopy role allows reveal; global overhead pass would overpaint nearer trees incorrectly.
  const ordered=[...inView.map(t=>({id:t.id,y:t.y,t})),{id:'@lyra',y:player.y}].sort((a,b)=>a.y-b.y||a.id.localeCompare(b.id));
  let faded=0;
  for(let o of ordered){
   if(!o.t){this.drawActor(g,player,clock);continue}
   let t=o.t,a=this.assets.trees[t.species],r=treeRect(t,a),intersects=this.actorOverlaps(t,a,player);
   let prior=this.alpha.get(t.id)??1,target=intersects?c.canopyTransparency:1;
   let opacity=matchMedia('(prefers-reduced-motion: reduce)').matches?target:prior+(target-prior)*(1-Math.exp(-dt/65));
   if(Math.abs(target-opacity)<.008)opacity=target;
   this.alpha.set(t.id,opacity);if(opacity<.99)faded++;
   g.drawImage(a.images.trunk,r.x,r.y,r.w,r.h);g.globalAlpha=opacity;g.drawImage(a.images.canopy,r.x,r.y,r.w,r.h);g.globalAlpha=1;
  }
  if(this.atmosphere)this.atmosphere(g,b,c);
  this.overlay(g,inView,b,c,player);
  this.last={drawMS:performance.now()-begin,visible:inView.length,total:trees.length,faded,chunks,chunkBuildMS:this.terrain.buildMS,cachedMiB:this.terrain.memoryMiB,shadowMiB:this.shadow.width*this.shadow.height*4/1048576};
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
