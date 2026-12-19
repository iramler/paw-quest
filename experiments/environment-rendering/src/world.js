export const TILE=48, WORLD={width:3072,height:2304};
export const START={x:420,y:1100};
export const REGIONS=['meadow','hardwood','upland','riparian'];
export const SPECIES=['oak','maple','birch','pine','spruce','willow','sycamore','beech'];
export const COLORS=['#c4a55b','#d38948','#e4e7d5','#53877b','#4e78a8','#b3c957','#e6a8b1','#a2a1db'];
export const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
export const smooth=(a,b,v)=>{let t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
export function hash(seed,x,y=0,z=0){
 let h=(seed|0)^Math.imul(x|0,0x9e3779b1)^Math.imul(y|0,0x85ebca6b)^Math.imul(z|0,0xc2b2ae35);
 h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return ((h^(h>>>16))>>>0)/4294967296;
}
export function noise(seed,x,y,range=200){
 let X=x/range,Y=y/range,i=Math.floor(X),j=Math.floor(Y),u=smooth(0,1,X-i),v=smooth(0,1,Y-j);
 let a=hash(seed,i,j),b=hash(seed,i+1,j),c=hash(seed,i,j+1),d=hash(seed,i+1,j+1);
 return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;
}
export function pathY(x){return 1100+155*Math.sin((x-250)/410)+65*Math.sin(x/178)}
export function pathX(y){return 1760+160*Math.sin(y/330)}
export function pathDistance(x,y){
 // Implicit winding centerline distances; derivative term approximates perpendicular distance.
 const a=Math.abs(y-pathY(x))/Math.hypot(1,0.378*Math.cos((x-250)/410)+0.365*Math.cos(x/178));
 const b=Math.abs(x-pathX(y))/Math.hypot(1,0.485*Math.cos(y/330));
 return Math.min(a,b);
}
export function pavingDistance(x,y){return Math.hypot((x-655)/1.25,(y-1300)/.9)-125}
export function clearingDistance(x,y){return Math.min(Math.hypot(x-2250,y-800)-235,Math.hypot(x-2570,y-1660)-180)}
export function woodlandDistance(x,y){return 980+135*Math.sin(y/350)+68*Math.sin(y/137)-x}
export function habitat(x,y){
 const woodland=smooth(150,-150,woodlandDistance(x,y)); // reversed edges valid
 const wet=smooth(220,850,y-1430);
 const upland=smooth(1100,350,y)*smooth(1450,2400,x);
 const edge=1-smooth(40,300,Math.abs(woodlandDistance(x,y)));
 return {woodland,wet,upland,edge,region:x<1000?'meadow':wet>.55?'riparian':upland>.55?'upland':'hardwood'};
}
export const SCENES={meadow:{x:460,y:1060},path:{x:1400,y:pathY(1400)},woodland:{x:2460,y:420},clearing:{x:2250,y:780},paving:{x:655,y:1300},riparian:{x:2490,y:1900}};
export const MANUAL=SPECIES.map((species,i)=>({id:'fixture-'+species,species,x:185+i*112,y:760+45*Math.sin(i*1.3),heightIndex:1,manual:true}));
export function excluded(x,y,padding=0){
 return x<90+padding||x>WORLD.width-90-padding||y<150+padding||y>WORLD.height-65-padding||
 pathDistance(x,y)<82+padding||pavingDistance(x,y)<45+padding||clearingDistance(x,y)<padding||
 Math.hypot(x-START.x,y-START.y)<140+padding;
}
export function terrainAt(x,y,config){
 const n=(noise(27,x,y,105)-.5)*config.irregularity+(noise(99,x,y,29)-.5)*config.irregularity*.38;
 const w=config.transitionWidth;
 let woodland=1-smooth(-w,w,woodlandDistance(x,y)+n);
 woodland*=smooth(-w,w,clearingDistance(x,y)+n);
 let dirt=1-smooth(44-w*.35,44+w*.35,pathDistance(x,y)+n*.24);
 let paving=1-smooth(-w*.35,w*.35,pavingDistance(x,y)+n*.22);
 return {woodland,dirt,paving};
}
export function cameraBounds(camera,w,h,zoom){
 return {left:camera.x-w/(2*zoom),top:camera.y-h/(2*zoom),right:camera.x+w/(2*zoom),bottom:camera.y+h/(2*zoom)};
}
export function worldToScreen(x,y,camera,w,h,zoom){return {x:(x-camera.x)*zoom+w/2,y:(y-camera.y)*zoom+h/2}}
export function screenToWorld(x,y,camera,w,h,zoom){return {x:(x-w/2)/zoom+camera.x,y:(y-h/2)/zoom+camera.y}}
