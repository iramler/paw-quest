// World-space navigation. No DOM, renderer, terrain, zoom or graphics dependencies.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const sq=n=>n*n;
export const NAV_DEFAULTS=Object.freeze({radius:9,cell:12,walkSpeed:180,runMultiplier:1.65,doubleTapMS:320,doubleTapPixels:28,nearbyRadius:96,maxNodes:60000,sliceMS:3});
export function clientToWorld(client,rect,camera,viewport,zoom){
 return {x:camera.x+((client.x-rect.left)*viewport.width/rect.width-viewport.width/2)/zoom,
 y:camera.y+((client.y-rect.top)*viewport.height/rect.height-viewport.height/2)/zoom};
}
export class TapSequence{
 constructor(options={}){this.options={...NAV_DEFAULTS,...options};this.reset()}
 reset(){this.previous=null}
 accept(point,time,method){const p=this.previous,run=!!(p&&p.method===method&&time-p.time>=0&&time-p.time<=this.options.doubleTapMS&&dist(p,point)<=this.options.doubleTapPixels);this.previous=run?null:{...point,time,method};return run}
}
export class CollisionWorld{
 constructor(bounds,obstacles,options={}){
  this.bounds={...bounds};this.radius=options.radius??NAV_DEFAULTS.radius;this.bucket=96;this.index=new Map();
  this.obstacles=obstacles.map(o=>({x:o.x,y:o.y,radius:o.radius+this.radius}));
  for(const o of this.obstacles)this.visit(o.x-o.radius,o.y-o.radius,o.x+o.radius,o.y+o.radius,(key)=>{if(!this.index.has(key))this.index.set(key,[]);this.index.get(key).push(o)});
 }
 visit(l,t,r,b,fn){for(let j=Math.floor(t/this.bucket);j<=Math.floor(b/this.bucket);j++)for(let i=Math.floor(l/this.bucket);i<=Math.floor(r/this.bucket);i++)if(fn(i+','+j)===false)return false;return true}
 inBounds(p){const r=this.radius;return Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>r&&p.y>r&&p.x<this.bounds.width-r&&p.y<this.bounds.height-r}
 clear(a,b=a){
  if(!this.inBounds(a)||!this.inBounds(b))return false;
  const dx=b.x-a.x,dy=b.y-a.y,d=dx*dx+dy*dy;
  return this.visit(Math.min(a.x,b.x),Math.min(a.y,b.y),Math.max(a.x,b.x),Math.max(a.y,b.y),key=>{
   for(const o of this.index.get(key)??[]){const t=d?Math.max(0,Math.min(1,((o.x-a.x)*dx+(o.y-a.y)*dy)/d)):0;if(sq(o.x-a.x-t*dx)+sq(o.y-a.y-t*dy)<sq(o.radius))return false}
  });
 }
 get estimatedBytes(){return this.obstacles.length*32+[...this.index.values()].reduce((n,a)=>n+64+a.length*8,0)}
}
class Heap{
 constructor(){this.a=[]}
 push(v){const a=this.a;let i=a.length;a.push(v);while(i){let p=(i-1)>>1;if(a[p].f<=v.f)break;a[i]=a[p];i=p}a[i]=v}
 pop(){const a=this.a,first=a[0],v=a.pop();if(a.length){let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].f<a[j].f)j++;if(a[j].f>=v.f)break;a[i]=a[j];i=j}a[i]=v}return first}
}
const OFFSETS=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
export function smoothPath(world,points){
 const result=[points[0]];
 for(let i=0;i<points.length-1;){let j=Math.min(points.length-1,i+32);while(j>i+1&&!world.clear(points[i],points[j]))j--;result.push(points[j]);i=j}
 return result;
}
// Incremental A*: resume between animation frames; point/segment validity uses exact
// swept circles, not artwork, and only the lattice is used to propose detours.
export class RouteSearch{
 constructor(world,start,target,options={}){
  this.world=world;this.start={x:start.x,y:start.y};this.target={x:target.x,y:target.y};this.options={...NAV_DEFAULTS,...options};this.nodes=0;this.ms=0;
  this.cell=this.options.cell;this.cols=Math.ceil(world.bounds.width/this.cell);this.rows=Math.ceil(world.bounds.height/this.cell);this.records=new Map();this.open=new Heap();this.best=null;this.result=null;this.targetClear=world.clear(this.target);this.nearLimit=this.cell*2;
  if(!world.clear(this.start)){this.finish(null,'invalid-start');return}
  if(world.clear(this.start,this.target)){this.result={status:'exact',requested:this.target,resolved:this.target,raw:[this.start,this.target],path:[this.start,this.target],nodes:0,ms:0};return}
  // Small reverse reachability probe: an enclosed target otherwise makes A*
  // exhaust the entire outside component. Cap the probe for ordinary goals.
  this.sealed=this.targetClear?this.smallComponent():null;
  if(!this.targetClear||this.sealed){
   let nearest=Infinity,cx=Math.floor(target.x/this.cell),cy=Math.floor(target.y/this.cell),range=Math.ceil(this.options.nearbyRadius/this.cell);
   for(let y=cy-range;y<=cy+range;y++)for(let x=cx-range;x<=cx+range;x++){if(!this.validIndex(x,y)||this.sealed?.has(y*this.cols+x))continue;let p=this.point(x,y),d=dist(p,target);if(d<nearest&&world.clear(p))nearest=d}
   this.nearLimit=Math.min(this.options.nearbyRadius,nearest+this.cell);
  }
  const cx=Math.floor(start.x/this.cell),cy=Math.floor(start.y/this.cell);
  for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++){
   if(!this.validIndex(x,y))continue;const p=this.point(x,y);if(world.clear(start,p))this.add(x,y,dist(start,p),null)
  }
  if(!this.open.a.length)this.finish(null,'no-route');
 }
 validIndex(x,y){return x>=0&&y>=0&&x<this.cols&&y<this.rows}
 point(x,y){return {x:(x+.5)*this.cell,y:(y+.5)*this.cell}}
 // Returns the entire small component only when the bounded probe exhausts it.
 smallComponent(){
  const w=this.world,c=this.cell,cx=Math.floor(this.target.x/c),cy=Math.floor(this.target.y/c),seen=new Set(),queue=[];
  const add=(x,y)=>{const id=y*this.cols+x;if(!seen.has(id)){seen.add(id);queue.push([x,y])}};
  for(let y=cy-1;y<=cy+1;y++)for(let x=cx-1;x<=cx+1;x++)if(this.validIndex(x,y)&&w.clear(this.target,this.point(x,y)))add(x,y);
  for(let i=0;i<queue.length;i++){
   if(queue.length>96)return null;
   const [x,y]=queue[i],p=this.point(x,y);
   for(const [dx,dy] of OFFSETS){
    const nx=x+dx,ny=y+dy;if(!this.validIndex(nx,ny)||seen.has(ny*this.cols+nx))continue;
    if(!w.clear(p,this.point(nx,ny)))continue;
    if(dx&&dy&&(!w.clear(p,this.point(nx,y))||!w.clear(p,this.point(x,ny))))continue;
    add(nx,ny)
   }
  }
  return seen
 }
 add(x,y,g,parent){
  const id=y*this.cols+x,old=this.records.get(id);if(old&&old.g<=g)return;
  const p=this.point(x,y),h=dist(p,this.target),node={x,y,p,g,h,f:g+h,parent,id};this.records.set(id,node);this.open.push(node)
 }
 finish(node,status,end=node?.p){
  if(!node){this.result={status,requested:this.target,resolved:null,path:[],raw:[],nodes:this.nodes,ms:this.ms};return}
  const raw=[];for(let n=node;n;n=n.parent)raw.push(n.p);raw.push(this.start);raw.reverse();
  if(dist(raw.at(-1),end)>1e-6)raw.push(end);
  this.result={status,requested:this.target,resolved:end,raw,path:smoothPath(this.world,raw),nodes:this.nodes,ms:this.ms};
 }
 step(budget=this.options.sliceMS){
  if(this.result)return this.result;
  const begin=performance.now(),deadline=begin+budget,world=this.world;
  while(this.open.a.length&&this.nodes<this.options.maxNodes){
   if(performance.now()>=deadline)break;
   const n=this.open.pop();if(this.records.get(n.id)!==n)continue;this.nodes++;
   if(!this.best||n.h<this.best.h)this.best=n;
   if(n.h<=this.cell*2&&world.clear(n.p,this.target)){this.finish(n,'exact',this.target);break}
   // A solid target cannot be reached exactly. The first node close to its edge
   // is usually sufficient; do not flood the entire map for taps on a trunk.
   if((!this.targetClear||this.sealed)&&n.h<=this.nearLimit&&!this.sealed?.has(n.id)){this.finish(n,'nearby');break}
   for(const [dx,dy] of OFFSETS){
    const x=n.x+dx,y=n.y+dy;if(!this.validIndex(x,y))continue;
    const p=this.point(x,y);if(!world.clear(n.p,p))continue;
    if(dx&&dy&&(!world.clear(n.p,this.point(x,n.y))||!world.clear(n.p,this.point(n.x,y))))continue;
    this.add(x,y,n.g+this.cell*(dx&&dy?Math.SQRT2:1),n)
   }
  }
  if(!this.result&&(!this.open.a.length||this.nodes>=this.options.maxNodes)){
   if(this.best&&this.best.h<=this.options.nearbyRadius)this.finish(this.best,'nearby');else this.finish(null,'unreachable')
  }
  this.ms+=performance.now()-begin;if(this.result)this.result.ms=this.ms;return this.result;
 }
 get estimatedBytes(){return this.records.size*112+this.open.a.length*8}
}
export class Navigator{
 constructor(world,options={}){this.options={...NAV_DEFAULTS,...options};this.world=world;this.cancel('initial')}
 setWorld(world){this.cancel('world changed');this.world=world}
 cancel(reason='canceled'){this.search=null;this.route=null;this.index=0;this.target=null;this.interaction=null;this.state='idle';this.reason=reason;this.speed=0}
 request(start,target,{run=false,method='unknown',interaction=null}={}){
  this.cancel('redirected');this.method=method;this.target={x:target.x,y:target.y};this.interaction=interaction;this.running=run;this.state='planning';this.reason=null;
  const begin=performance.now();this.search=new RouteSearch(this.world,start,target,this.options);const r=this.search.result;this.search.ms+=performance.now()-begin;if(r){r.ms=this.search.ms;this.accept(r)}
 }
 accept(result){this.search=null;this.route=result;this.index=1;this.state=result.path.length>1?(this.running?'running':'walking'):'idle';this.reason=result.status;if(this.state==='idle')this.interaction=null}
 update(position,dt){
  if(this.search){const r=this.search.step();if(r)this.accept(r)}
  let movement={x:0,y:0};this.speed=0;
  if(this.interaction&&dist(position,this.interaction.center)<=this.interaction.radius&&this.world.clear(position)){const i=this.interaction;this.interaction=null;this.state='idle';this.search=null;i.complete();return movement}
  if(this.state!=='walking'&&this.state!=='running')return movement;
  this.speed=this.options.walkSpeed*(this.running?this.options.runMultiplier:1);
  let budget=Math.max(0,dt)*this.speed/1000;
  while(budget>0&&this.index<this.route.path.length){
   const p=this.route.path[this.index],d=dist(position,p),amount=Math.min(budget,d),next=d?{x:position.x+(p.x-position.x)*amount/d,y:position.y+(p.y-position.y)*amount/d}:p;
   if(!this.world.clear(position,next)){this.cancel('collision');break}
   movement.x+=next.x-position.x;movement.y+=next.y-position.y;position.x=next.x;position.y=next.y;budget-=amount;
   if(this.interaction&&dist(position,this.interaction.center)<=this.interaction.radius){const i=this.interaction;this.interaction=null;this.state='idle';this.speed=0;i.complete();return movement}
   if(d<=amount+1e-7)this.index++;else break;
  }
  if(this.route&&this.index>=this.route.path.length){
   const interaction=this.interaction;this.interaction=null;this.state='idle';this.speed=0;
   if(interaction&&dist(position,interaction.center)<=interaction.radius&&this.world.clear(position,position))interaction.complete();
  }
  return movement;
 }
 get estimatedBytes(){return this.world.estimatedBytes+(this.search?.estimatedBytes??0)+(this.route?.raw.length??0)*32+(this.route?.path.length??0)*32}
}
