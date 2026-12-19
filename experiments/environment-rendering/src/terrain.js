import {terrainAt,WORLD} from './world.js';
const CHUNK=576, GUARD=3, MASKSTEP=3, LIMIT=24;
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
export class TerrainRenderer{
 constructor(assets){this.assets=assets;this.cache=new Map();this.key='';this.buildMS=0}
 configure(config){let key=[config.transitionWidth,config.irregularity].join(':');if(key!==this.key){this.cache.clear();this.key=key}}
 pattern(ctx,name,x,y){
  const {image,world_repeat:[w,h]}=this.assets[name],p=ctx.createPattern(image,'repeat');
  p.setTransform(new DOMMatrix().translate(-x,-y).scale(w/image.width,h/image.height));return p;
 }
 get(col,row,config){
  let key=col+','+row;
  if(this.cache.has(key)){const c=this.cache.get(key);this.cache.delete(key);this.cache.set(key,c);return c}
  let start=performance.now(),x=col*CHUNK-GUARD,y=row*CHUNK-GUARD,side=CHUNK+2*GUARD;
  const canvas=surface(side,side),ctx=canvas.getContext('2d');
  ctx.fillStyle=this.pattern(ctx,'meadow_grass',x,y);ctx.fillRect(0,0,side,side);
  const overlay=surface(side,side),oc=overlay.getContext('2d');
  const small=surface(side/MASKSTEP,side/MASKSTEP),sc=small.getContext('2d');
  // All masks sample an identical world lattice, including guard pixels.
  const masks=['woodland','dirt','woodlandDirt','paving'].map(()=>sc.createImageData(small.width,small.height));
  for(let j=0;j<small.height;j++)for(let i=0;i<small.width;i++){
   let a=terrainAt(x+(i+.5)*MASKSTEP,y+(j+.5)*MASKSTEP,config),p=(j*small.width+i)*4;
   let values=[a.woodland,a.dirt,a.dirt*a.woodland,a.paving];
   values.forEach((v,k)=>{masks[k].data[p+3]=Math.round(v*255)});
  }
  for(const [i,name] of ['woodland_grass','willowbrook_dirt','woodland_dirt','paving'].entries()){
   sc.putImageData(masks[i],0,0);oc.globalCompositeOperation='source-over';oc.clearRect(0,0,side,side);
   oc.fillStyle=this.pattern(oc,name,x,y);oc.fillRect(0,0,side,side);
   oc.globalCompositeOperation='destination-in';oc.drawImage(small,0,0,side,side);
   ctx.drawImage(overlay,0,0);
  }
  this.cache.set(key,canvas);while(this.cache.size>LIMIT)this.cache.delete(this.cache.keys().next().value);
  this.buildMS+=performance.now()-start;return canvas;
 }
 draw(ctx,bounds,config){
  this.configure(config);this.buildMS=0;let count=0;
  let c0=Math.max(0,Math.floor(bounds.left/CHUNK)),c1=Math.min(Math.ceil(WORLD.width/CHUNK)-1,Math.floor(bounds.right/CHUNK));
  let r0=Math.max(0,Math.floor(bounds.top/CHUNK)),r1=Math.min(Math.ceil(WORLD.height/CHUNK)-1,Math.floor(bounds.bottom/CHUNK));
  // Draw the full opaque padded chunk. Overlap the identical world-lattice guard
  // pixels to prevent subpixel gaps at fractional camera zoom (not just matching edges).
  ctx.save();ctx.beginPath();ctx.rect(0,0,WORLD.width,WORLD.height);ctx.clip();
  for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
   ctx.drawImage(this.get(c,r,config),c*CHUNK-GUARD,r*CHUNK-GUARD);count++;
  }
  ctx.restore();return count;
 }
 get memoryMiB(){return this.cache.size*(CHUNK+2*GUARD)**2*4/1048576}
}
