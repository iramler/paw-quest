// Dev-only pixel test: a contiguous ground reference from four native source
// chunks compared with legacy guard overlap and registered backing-pixel clips.
import {TerrainRenderer,CHUNK,GUARD,drawRegisteredChunk} from './terrain.js';
const canvas=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
export function compareTerrainSeams(assets,config,sx,sy,ox,oy){
 const t=new TerrainRenderer(assets),source=canvas(CHUNK*2,CHUNK*2),sg=source.getContext('2d');
 const w=320,h=240,cutX=w/2+ox,cutY=h/2+oy,m={a:sx,d:sy,e:cutX-CHUNK*2*sx,f:cutY-CHUNK*2*sy};
 const chunks=[];
 for(let row=1;row<=2;row++)for(let col=1;col<=2;col++){
  const c=t.get(col,row,config);chunks.push({c,col,row});
  sg.drawImage(c,GUARD,GUARD,CHUNK,CHUNK,(col-1)*CHUNK,(row-1)*CHUNK,CHUNK,CHUNK);
 }
 const output=Object.fromEntries(['reference','overlap','registered'].map(k=>[k,canvas(w,h)]));
 for(const [mode,c] of Object.entries(output)){
  const ctx=c.getContext('2d');ctx.fillStyle='#ff00ff';ctx.fillRect(0,0,w,h);ctx.setTransform(m.a,0,0,m.d,m.e,m.f);
  if(mode==='reference')ctx.drawImage(source,CHUNK,CHUNK);
  else for(const {c:tile,col,row} of chunks){
   if(mode==='overlap')ctx.drawImage(tile,col*CHUNK-GUARD,row*CHUNK-GUARD);
   else drawRegisteredChunk(ctx,tile,col,row,m);
  }
 }
 const pixels=Object.fromEntries(Object.entries(output).map(([k,c])=>[k,c.getContext('2d').getImageData(0,0,w,h).data]));
 const compare=k=>{
  let seamSum=0,seamN=0,seamMax=0,backgroundPixels=0,otherSum=0,otherN=0;
  for(let y=4;y<h-4;y++)for(let x=4;x<w-4;x++){
   const p=(y*w+x)*4,near=Math.abs(x-cutX)<4||Math.abs(y-cutY)<4;
   if(pixels[k][p]===255&&pixels[k][p+1]===0&&pixels[k][p+2]===255)backgroundPixels++;
   for(let c=0;c<3;c++){
    const delta=Math.abs(pixels[k][p+c]-pixels.reference[p+c]);
    if(near){seamN++;seamSum+=delta;seamMax=Math.max(seamMax,delta)}else{otherN++;otherSum+=delta}
   }
  }
  return {seamMean:seamSum/seamN,seamMax,offSeamMean:otherSum/otherN,backgroundPixels};
 };
 const triptych=canvas(w*3,h),g=triptych.getContext('2d');
 ['reference','overlap','registered'].forEach((k,i)=>g.drawImage(output[k],w*i,0));
 const result={scaleX:sx,scaleY:sy,offsetX:ox,offsetY:oy,overlap:compare('overlap'),registered:compare('registered'),png:triptych.toDataURL('image/png')};
 t.clear();source.width=source.height=0;for(const c of Object.values(output))c.width=c.height=0;triptych.width=triptych.height=0;
 return result;
}
