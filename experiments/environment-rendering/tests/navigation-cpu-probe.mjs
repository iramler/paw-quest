// Reproducible Node CPU-only route computation, not browser FPS or device data.
import {readFileSync} from 'node:fs';
import os from 'node:os';
import {CollisionWorld,Navigator} from '../src/navigation.js';
import {LAB_START,LAB_SPOTS,labTrees} from '../src/navigation-lab.js';
import {generate,DEFAULTS} from '../src/vegetation.js';
import {WORLD,hash} from '../src/world.js';
const manifest=Object.fromEntries(JSON.parse(readFileSync(new URL('../assets/manifest.json',import.meta.url))).trees.map(t=>[t.id,t]));
const cases=[];
for(const [name,point] of Object.entries(LAB_SPOTS))for(let i=0;i<10;i++)cases.push({layout:'course',label:name,start:LAB_START,goal:point});
const worlds={course:new CollisionWorld(WORLD,labTrees(manifest)),standard:new CollisionWorld(WORLD,generate(DEFAULTS,manifest)),dense:new CollisionWorld(WORLD,generate({...DEFAULTS,density:2},manifest))};
for(let layout of ['standard','dense'])for(let i=0;i<40;i++){
 const w=worlds[layout];let start={x:150+hash(42,i,0)*2700,y:150+hash(42,i,1)*2000};if(!w.clear(start))start=LAB_START;
 const d=i%2===0?180:1300,angle=hash(43,i,2)*Math.PI*2;
 const goal={x:Math.max(15,Math.min(WORLD.width-15,start.x+d*Math.cos(angle))),y:Math.max(15,Math.min(WORLD.height-15,start.y+d*Math.sin(angle)))};
 cases.push({layout,label:i%2===0?'short':'long',start,goal});
}
const rows=[];
for(let c of cases){
 const n=new Navigator(worlds[c.layout]);let t=performance.now();n.request(c.start,c.goal);const requestMS=performance.now()-t;
 let maxSliceMS=0,peakBytes=n.estimatedBytes,slices=0;
 while(n.search){t=performance.now();const r=n.search.step();maxSliceMS=Math.max(maxSliceMS,performance.now()-t);peakBytes=Math.max(peakBytes,n.estimatedBytes);slices++;if(r)n.accept(r)}
 rows.push({...c,status:n.route.status,ms:n.route.ms,nodes:n.route.nodes,requestMS,maxSliceMS,peakBytes,slices});
}
const quant=(a,p)=>a.sort((x,y)=>x-y)[Math.ceil(a.length*p)-1];
const summary={};for(let layout of Object.keys(worlds))for(let label of [...new Set(rows.filter(r=>r.layout===layout).map(r=>r.label))]){
 const rs=rows.filter(r=>r.layout===layout&&r.label===label);summary[layout+'/'+label]={n:rs.length,exact:rs.filter(x=>x.status==='exact').length,nearby:rs.filter(x=>x.status==='nearby').length,failed:rs.filter(x=>!['exact','nearby'].includes(x.status)).length,meanMS:rs.reduce((s,x)=>s+x.ms,0)/rs.length,p95MS:quant(rs.map(x=>x.ms),.95),maxMS:Math.max(...rs.map(x=>x.ms)),maxRequestMS:Math.max(...rs.map(x=>x.requestMS)),maxSliceMS:Math.max(...rs.map(x=>x.maxSliceMS)),maxBytes:Math.max(...rs.map(x=>x.peakBytes)),maxNodes:Math.max(...rs.map(x=>x.nodes))};
}
console.log(JSON.stringify({method:'Node CPU-only, sequential deterministic requests; no browser frame or GPU measurements',node:process.version,cpu:os.cpus()[0]?.model,logicalCores:os.cpus().length,summary,rows},null,2));
