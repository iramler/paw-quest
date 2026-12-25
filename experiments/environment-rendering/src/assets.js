import {QUALITY,validQuality} from './quality.js';
async function image(path){
 let im=new Image();im.src=new URL('../'+path,import.meta.url).href;await im.decode();return im;
}
async function json(path){
 const r=await fetch(new URL('../'+path,import.meta.url));if(!r.ok)throw Error('Asset manifest unavailable: '+path);return r.json();
}
async function atlas(path){
 // Explicitly close old ImageBitmaps on resolution-pack changes where supported.
 // Fallback Image objects are released by dropping references (GC/browser cache).
 if(typeof createImageBitmap==='function'){
  const r=await fetch(new URL('../'+path,import.meta.url));if(!r.ok)throw Error('Atlas unavailable: '+path);
  try{return await createImageBitmap(await r.blob())}catch{ /* engine decode fallback */ }
 }
 return image(path);
}
const bytes=i=>i.width*i.height*4;
export async function loadAssets(quality='balanced'){
 let start=performance.now(),[manifest,runtime,sprite,lyra]=await Promise.all([json('assets/manifest.json'),json('assets/runtime/manifest.json'),json('assets/lyra/sprites.json'),image('assets/lyra/overworld_walk.png')]);
 const terrain=Object.fromEntries(await Promise.all(Object.entries(manifest.terrain).map(async ([k,v])=>[k,{...v,image:await image(v.path)}])));
 const shared={manifest,runtime,terrain,lyra,sprite,staticMiB:(bytes(lyra)+Object.values(terrain).reduce((s,v)=>s+bytes(v.image),0))/1048576};
 const result=await changePack(shared,quality);result.loadMS=performance.now()-start;return result;
}
export async function changePack(old,quality){
 const pack=QUALITY[validQuality(quality)].pack;
 if(old.pack===pack)return old;
 const start=performance.now(),trees={},created=[];
 try{
  // Sequential loads bound concurrent decode and allow a complete failure cleanup.
  for(const t of old.manifest.trees){
   const entry=old.runtime.packs[pack][t.id],im=await atlas(entry.path);created.push(im);
   if(im.width!==entry.dimensions[0]||im.height!==entry.dimensions[1])throw Error('Atlas size mismatch: '+t.id);
   const raw=atob(old.runtime.occupancy[t.id]),occupancy=Uint8Array.from(raw,c=>c.charCodeAt(0));
   trees[t.id]={...t,atlas:im,parts:entry.parts,occupancy};
  }
 }catch(error){for(const im of created)im.close?.();throw error}
 return {...old,trees,pack,loadMS:performance.now()-start,decodedMiB:old.staticMiB+created.reduce((s,i)=>s+bytes(i),0)/1048576};
}
export function releasePack(old){for(const t of Object.values(old.trees))t.atlas.close?.()}
