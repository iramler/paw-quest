import {WORLD,MANUAL,SPECIES,hash,noise,habitat,excluded,clamp} from './world.js';
export const PRESETS={
 balanced:[1,1,1,1,1,1,1,1],
 hardwood:[1.5,2,1,.45,.35,.45,.7,2],
 conifer:[.5,.6,.7,2.6,2.5,.3,.4,.6],
 riparian:[.8,.8,.9,.5,.4,2.6,2.7,.7]
};
export const DEFAULTS={seed:426,density:1,preset:'balanced',weights:[...PRESETS.balanced],strength:2.3,range:380,sizeVariation:.75,transitionWidth:30,irregularity:44,shadowOpacity:.65,shadowSoftness:2,shadowScale:1,shadowOffset:8,canopyTransparency:.19,zoom:.9,diagnostics:false,anchors:false,collisions:false,grid:false};
const REGIONAL={
 meadow:[2,1.2,1.2,.65,.5,1.1,1,.8],
 hardwood:[1.6,1.8,1,.6,.5,.35,.65,1.6],
 upland:[.6,.65,1.2,2.5,2.5,.18,.3,.7],
 riparian:[.7,.85,1,.5,.4,2.7,2.2,.85]
};
// Habitat scores: wet, upland, edge. Synthetic covariates, no actual hydrology or elevation.
const BETA=[[0,-.1,.2],[-.2,-.3,0],[.1,.2,1.1],[-.5,1.15,-.1],[-.55,1.3,-.1],[2,-.6,.25],[1.8,-.55,.15],[-.2,-.35,-.45]];
export function generateAnchors(c){
 const out=MANUAL.map(p=>({...p}));
 const gap=86,seed=c.seed|0;
 for(let j=1;j<Math.ceil(WORLD.height/gap);j++)for(let i=1;i<Math.ceil(WORLD.width/gap);i++){
  let x=Math.round((i+.8*(hash(seed,i,j,1)-.5))*gap),y=Math.round((j+.8*(hash(seed,i,j,2)-.5))*gap);
  let h=habitat(x,y);
  const p=clamp((.032+.39*h.woodland)*c.density,0,.98);
  if(hash(seed,i,j,3)>p||excluded(x,y,13)||out.some(o=>Math.hypot(x-o.x,y-o.y)<58))continue;
  out.push({id:'tree-'+i+'-'+j,x:Math.round(x),y:Math.round(y),cell:[i,j]});
 }
 return out;
}
export function assignSpecies(c,anchors,manifest){
 return anchors.map((p,index)=>{
  let h=habitat(p.x,p.y),scores=SPECIES.map((k,i)=>{
   let w=c.weights[i]*REGIONAL[h.region][i];if(w<=0)return -Infinity;
   let latent=(noise(c.seed+1337+i*47,p.x,p.y,c.range)-.5)*3.5+(noise(c.seed+2000+i*51,p.x,p.y,c.range/2)-.5)*1.15;
   return Math.log(w)+BETA[i][0]*h.wet+BETA[i][1]*h.upland+BETA[i][2]*h.edge+c.strength*latent;
  });
  let max=Math.max(...scores),pr=scores.map(v=>Math.exp(v-max)),sum=pr.reduce((a,b)=>a+b,0);
  let u=hash(c.seed,index,123,4)*sum,si=0;
  while(si<pr.length-1 && (u-=pr[si])>0)si++;
  let species=p.species??SPECIES[si],a=manifest[species],z=hash(c.seed,index,321,5),heights=a.visible_heights_px;
  let height=p.heightIndex!=null?heights[p.heightIndex]:heights[1]+c.sizeVariation*(z<.5?(heights[1]-heights[0])*(z*2-1):(heights[2]-heights[1])*(z*2-1));
  let scale=height/(a.visible_bbox[3]-a.visible_bbox[1]);
  return {...p,species,height,scale,region:h.region,radius:a.collision_radius_at_standard*height/heights[1]};
 });
}
export const generate=(c,m)=>assignSpecies(c,generateAnchors(c),m);
export function diagnostics(placements){
 const p=placements.filter(t=>!t.manual),counts=Object.fromEntries(SPECIES.map(s=>[s,0])),regions={};
 for(let t of p){counts[t.species]++;let r=regions[t.region]??={n:0,counts:Object.fromEntries(SPECIES.map(s=>[s,0]))};r.n++;r.counts[t.species]++}
 const entropy=(counts,n)=>Object.values(counts).reduce((s,k)=>k?s-(k/n)*Math.log(k/n):s,0);
 let bins=[{lo:0,hi:144,n:0,same:0},{lo:144,hi:288,n:0,same:0},{lo:288,hi:576,n:0,same:0}];
 for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){
  let d=Math.hypot(p[i].x-p[j].x,p[i].y-p[j].y),b=bins.find(b=>d>=b.lo&&d<b.hi);
  if(b){b.n++;b.same+=Number(p[i].species===p[j].species)}
 }
 let n=p.length,expected=n>1?Object.values(counts).reduce((s,k)=>s+k*(k-1),0)/(n*(n-1)):0;
 for(let b of bins){b.rate=b.n?b.same/b.n:0;b.excess=b.rate-expected}
 for(let r of Object.values(regions)){r.shannon=entropy(r.counts,r.n)}
 return {n,counts,regions,shannon:entropy(counts,n),expected,bins};
}
