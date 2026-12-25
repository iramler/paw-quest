import {TerrainRenderer} from '../src/terrain.js';
import {TRAVERSAL,traversalPosition,traversalPhase,summarizeTraversal} from '../src/benchmark.js';
import {DEFAULTS} from '../src/vegetation.js';
import {QUALITY} from '../src/quality.js';
globalThis.DOMMatrix=class{translate(){return this}scale(){return this}};
const method=()=>{},ctx={createPattern:()=>({setTransform:method}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),fillRect:method,putImageData:method,clearRect:method,drawImage:method,save:method,beginPath:method,rect:method,clip:method,restore:method,setTransform:method,getTransform:()=>({a:1,d:1,e:0,f:0})};
globalThis.document={createElement:()=>({getContext:()=>ctx})};
const terrain=Object.fromEntries(['meadow_grass','woodland_grass','willowbrook_dirt','woodland_dirt','paving'].map(name=>[name,{image:{width:288,height:192},world_repeat:[288,192]}]));
let results=[];
for(let quality of Object.keys(QUALITY))for(let rep=0;rep<2;rep++){
 const t=new TerrainRenderer(terrain);t.setLimit(QUALITY[quality].groundCache);let frames=[],evicted=false;
 for(let ms=0;ms<=120000;ms+=1000/60){
  if(ms>=80000&&!evicted){t.clear();evicted=true}
  let {x,y}=traversalPosition(ms);x=Math.max(431,Math.min(3072-431,x));
  const start=performance.now();t.draw(ctx,{left:x-431,right:x+431,top:y-151.5,bottom:y+151.5},DEFAULTS);
  frames.push({elapsedMS:ms,phase:traversalPhase(ms),...t.frame,chunkBuildMS:t.buildMS,drawMS:performance.now()-start,cachedMiB:t.memoryMiB});
 }
 const summary=summarizeTraversal(frames);console.log(JSON.stringify({quality,rep,summary}));results.push({quality,rep,summary,frames:frames.filter(f=>f.chunkBuildMS||f.terrainBuilds||f.terrainEvictions||f.terrainForcedEvictions)});
}
console.log('CPUONLY '+JSON.stringify(results));
