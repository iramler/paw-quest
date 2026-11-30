import {camera} from '../engine/exploration.js';

const tile = 48;
const view = {width:16,height:9};
const props = 'lyra-house elder-house rose-house blue-house oak amber-tree shrub flowers fountain sign grass path water reeds bed hearth counter table books desk portrait difficulty-book rug sofa crates plant floor wall threshold blue-rug';
const actors = 'lyra-down lyra-right lyra-up lyra-left halo-down halo-right halo-up halo-left elder elder-right elder-up elder-left mother father duck rabbit mouse tortoise';
export const spriteUrl = name => new URL('../../assets/willowbrook/' + name + '.webp',import.meta.url).href;

export async function createPainter(canvas) {
  const ctx = canvas.getContext('2d');
  const images = Object.fromEntries(await Promise.all((props+' '+actors).split(' ').map(async name=>{
    const image = new Image();
    image.src = spriteUrl(name);
    await image.decode();
    return [name,image];
  })));
  const textures = Object.fromEntries(['grass','path','water','floor','wall'].map(name=>{
    const swatch = document.createElement('canvas');
    const size = ['floor','wall'].includes(name) ? 144 : 192;
    swatch.width = swatch.height = size*2;
    const paint = swatch.getContext('2d');
    for (let x=0;x<2;x++) for (let y=0;y<2;y++) {
      paint.setTransform(x?-1:1,0,0,y?-1:1,x*2*size,y*2*size);
      paint.drawImage(images[name],0,0,size,size);
    }
    return [name,ctx.createPattern(swatch,'repeat')];
  }));
  const bounds = (x,y,w,h)=>[x*tile,y*tile,w*tile,h*tile];
  function stamp(name,x,y,w,h,mirror=false) {
    ctx.save();
    ctx.translate(x*tile,y*tile);
    if (mirror) {ctx.translate(w*tile,0);ctx.scale(-1,1);}
    ctx.drawImage(images[name],0,0,w*tile,h*tile);
    ctx.restore();
  }
  function surface(name,x,y,w,h) {
    ctx.fillStyle=textures[name];
    ctx.fillRect(...bounds(x,y,w,h));
  }
  function path(stroke,segments,width) {
    ctx.strokeStyle=stroke;
    ctx.lineWidth=width*tile;
    ctx.lineCap='round';
    ctx.lineJoin='round';
    ctx.beginPath();
    for (const [[x,y],...points] of segments) {
      ctx.moveTo(x*tile,y*tile);
      for (const [px,py] of points) ctx.lineTo(px*tile,py*tile);
    }
    ctx.stroke();
  }
  function village(map) {
    surface('grass',0,0,48,32);
    const river = new Path2D();
    river.moveTo(8*tile,-tile);
    river.lineTo(8*tile,33*tile);
    for (let y=30;y>=1;y--) {
      let edge=8;
      while (map.tiles[y][edge]==='~') edge++;
      river.lineTo((edge+.02*Math.sin(y*2))*tile,(y+.5)*tile);
    }
    river.lineTo(12*tile,-tile);
    river.closePath();
    ctx.lineWidth=11;
    ctx.strokeStyle='#b9ab6d';
    ctx.stroke(river);
    ctx.lineWidth=5;
    ctx.strokeStyle='#d2c291';
    ctx.stroke(river);
    ctx.fillStyle=textures.water;
    ctx.fill(river);

    const lanes = [
      [[15,15],[19.9,15],[27,14.9],[35,15.1],[40,14.97],[47,14.7]],
      [[20,7.65],[20,10.4],[19.9,15],[20,19.15]],
      [[37,7.65],[37,10.4],[36.95,15],[39,17.45],[39.13,19.25]],
    ];
    ctx.fillStyle=textures.path;
    for (const [spread,opacity] of [[.25,.2],[.15,.35],[.06,.65],[0,1]]) {
      ctx.globalAlpha=opacity;
      path(textures.path,lanes,1.73+spread*2);
      ctx.beginPath();
      ctx.roundRect(...bounds(25.07-spread,11.14-spread,7.86+spread*2,7.72+spread*2),tile*1.22);
      ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  function interior(map) {
    const w=map.tiles[0].length,h=map.tiles.length;
    ctx.save();
    ctx.shadowColor='#0c0e0d';
    ctx.shadowBlur=28;
    ctx.fillStyle='#241d18';
    ctx.fillRect(...bounds(0,0,w,h));
    ctx.restore();
    surface('floor',0,0,w,h);
    surface('wall',0,0,w,1);
    surface('wall',0,1,.37,h-2);
    surface('wall',w-.37,1,.37,h-2);
    surface('wall',0,h-.47,w,.47);
    stamp('threshold',map.doors[0].x,h-.48,1,.48);
    if (w===15) surface('wall',6.1,1,.76,2);
  }
  function actor({id,x,y,facing,moving},now) {
    const bob = moving ? Math.sin(now/29)*.043 : id==='halo' ? Math.sin(now/210)*.052 : 0;
    const art = ['lyra','halo'].includes(id) ? id+'-'+facing
      : id==='elder' && facing!=='down' ? 'elder-'+facing : id;
    const image=images[art];
    const h=id==='halo' ? .78 : id==='mouse' ? .81 : 1.16;
    const w=h*image.width/image.height;
    ctx.beginPath();
    ctx.ellipse((x+.5)*tile,(y+.84)*tile,tile*.28,tile*.105,0,0,2*Math.PI);
    ctx.fillStyle='#30281f46';
    ctx.fill();
    stamp(art,x+.5-w/2,y+.89-h+bob,w,h,facing==='left' && !['lyra','halo','elder'].includes(id));
  }
  return function paint(map,state,x,y,cast,now) {
    const zoom=state.mapId==='village' ? .8 : 1;
    const w=view.width/zoom,h=view.height/zoom;
    const c=camera(map,x,y,w,h);
    ctx.setTransform(1,0,0,1,0,0);
    ctx.fillStyle='#25241d';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.scale(zoom,zoom);
    ctx.translate(-c.x*tile,-c.y*tile);
    if (state.mapId==='village') village(map); else interior(map);
    for (const item of map.art.filter(item=>item.ground)) stamp(item.art,item.x,item.y,item.w,item.h);
    const depth = [...map.art.filter(item=>!item.ground),...cast.map(a=>({...a,depth:a.y+.84}))];
    depth.sort((a,b)=>a.depth-b.depth);
    for (const item of depth) {
      if (item.x+Math.max(item.w??1,1)<c.x || item.x>c.x+w || item.y+Math.max(item.h??1,1)<c.y || item.y>c.y+h+1) continue;
      if (!item.art) actor(item,now);
      else {
        const shake=item.art==='shrub'&&state.quest==='tipped' && now%1450<460 ? Math.sin(now/29)*.09 : 0;
        stamp(item.art,item.x+shake,item.y,item.w,item.h);
        if (shake && Math.abs(shake)>.035) stamp('flowers',item.x+.03-shake,item.y-.15,.25,.2);
      }
    }
  };
}
