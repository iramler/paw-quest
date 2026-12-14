import {caveSpring} from '../data/gaunt-cave.js';
import {springAppearance} from '../engine/woodland.js';
import {paintSpringGlints} from './recovery-spring-art.js';

// Provisional terrain. The floor mask is exactly the collision map.
export function paintCaveGround(ctx,map,rock,tile) {
  const {tiles,corruption}=map;
  const width=tiles[0].length*tile,height=tiles.length*tile;
  ctx.fillStyle='#221e26';
  ctx.fillRect(0,0,width,height);
  const floor=new Path2D();
  for (let y=0;y<tiles.length;y++) for (let x=0;x<tiles[y].length;x++) {
    if (tiles[y][x]!=='#') floor.rect(x*tile,y*tile,tile,tile);
  }
  ctx.strokeStyle='#413541';
  ctx.lineWidth=7;
  ctx.stroke(floor);
  ctx.save();
  ctx.clip(floor);
  ctx.fillStyle=ctx.createPattern(rock,'repeat');
  ctx.fillRect(0,0,width,height);
  ctx.fillStyle=`rgba(68,30,99,${corruption*.57})`;
  ctx.fillRect(0,0,width,height);
  for (let y=0;y<tiles.length;y++) for (let x=0;x<tiles[y].length;x++) {
    if (tiles[y][x]!=='#'&&(x*17+y*11)%17<Math.ceil(corruption*5)) {
      ctx.save();
      ctx.translate((x+.5)*tile,(y+.5)*tile);
      ctx.rotate((x%3-1)*.45);
      const wisp=ctx.createRadialGradient(0,0,0,0,0,tile*.68);
      wisp.addColorStop(0,`rgba(44,17,65,${corruption*.62})`);
      wisp.addColorStop(1,'rgba(93,48,130,0)');
      ctx.scale(1,.43);
      ctx.fillStyle=wisp;
      ctx.fillRect(-tile,-tile,tile*2,tile*2);
      ctx.restore();
    }
  }
  ctx.restore();
  ctx.fillStyle='#392f3dbb';
  for (let y=0;y<tiles.length;y++) for (let x=0;x<tiles[y].length;x++) {
    if (tiles[y][x]!=='#'&&tiles[y-1]?.[x]==='#') ctx.fillRect(x*tile,y*tile,tile,4);
  }
}

const stoneFloor=(grid)=>grid.map(row=>row.replace(/[^#]/g,'.'));

export function paintRedesignedCave(ctx,map,tile,drawModeDZone) {
  const grid=map.caveLayout;
  const width=grid[0].length*tile,height=grid.length*tile;
  drawModeDZone(ctx,{...map,tiles:stoneFloor(grid),corruption:0},tile,{cavern:true,cleansed:true});
  const floor=new Path2D();
  grid.forEach((row,y)=>[...row].forEach((area,x)=>{
    if(area==='#')return;
    floor.rect(x*tile,y*tile,tile,tile);
  }));
  ctx.save();
  ctx.clip(floor);
  const light=(x,y,r,colors)=>{
    const glow=ctx.createRadialGradient(x*tile,y*tile,0,x*tile,y*tile,r*tile);
    colors.forEach((c,index)=>glow.addColorStop(index/(colors.length-1),c));
    ctx.fillStyle=glow;
    ctx.fillRect(0,0,width,height);
  };
  // Fixed ambient depth with soft light falloff across connected passages.
  ctx.fillStyle='#22242e49';
  ctx.fillRect(0,0,width,height);
  light(18.5,10,8.8,['#1e243952','#1e24391b','#1e243900']);
  light(29.5,17.5,7.5,['#24263034','#24263010','#24263000']);
  light(12.5,31.7,7.6,['#eddcaf88','#dabb7926','#e4d4aa00']);
  light(4.5,15.5,5.1,['#8cc7aa64','#74a99324','#74a99300']);
  light(18,5,6,['#c3b5a735','#bbaf9d17','#bbaf9d00']);
  light(17.7,2.8,4.4,['#252235a2','#29253335','#29253300']);
  ctx.restore();
}

const corruptionPools=[
  // Shrine core, reflected floor light, then a quieter wash under the ledge.
  {x:29.65,y:17.10,w:5.90,h:4.20,strength:.49},
  {x:27.55,y:18.65,w:3.70,h:2.55,strength:.27},
  {x:17.80,y:3.10,w:7.00,h:4.50,strength:.38},
];

export function paintCaveCorruption(ctx,tile,view,now,reduced) {
  const shift=reduced?.92:.88+Math.sin(now/1030)*.12;
  ctx.save();
  for(const {x,y,w,h,strength} of corruptionPools){
    if(x+w<view.x||x-w>view.x+view.width||y+h<view.y||y-h>view.y+view.height)continue;
    ctx.save();
    ctx.translate(x*tile,y*tile);
    ctx.scale(w*tile,h*tile);
    const wash=ctx.createRadialGradient(0,0,0,0,0,1);
    wash.addColorStop(0,`rgba(172,93,217,${strength*shift})`);
    wash.addColorStop(.47,`rgba(139,71,190,${strength*shift*.68})`);
    wash.addColorStop(1,'#8a4abd00');
    ctx.fillStyle=wash;
    ctx.fillRect(-1,-1,2,2);
    ctx.restore();
  }
  ctx.restore();
}

const ellipse=(ctx,x,y,rx,ry,color)=>{
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle=color;
  ctx.fill();
};

export function paintRedesignedCaveSpring(ctx,item,state,tile,now,reduced) {
  ctx.save();
  ctx.translate(item.x*tile,item.y*tile);
  ctx.scale(item.w*tile/100,item.h*tile/100);
  ctx.beginPath();
  ctx.moveTo(15,16);
  ctx.bezierCurveTo(35,1,72,3,77,25);
  ctx.bezierCurveTo(78,38,102,31,98,63);
  ctx.bezierCurveTo(95,76,77,79,65,92);
  ctx.bezierCurveTo(53,106,36,93,35,81);
  ctx.bezierCurveTo(14,76,-1,63,4,44);
  ctx.bezierCurveTo(8,32,6,24,15,16);
  ctx.closePath();
  const water=ctx.createLinearGradient(0,8,90,93);
  const appearance=springAppearance(state,caveSpring);
  const dry=appearance==='spring-dry',active=appearance==='spring';
  water.addColorStop(0,dry?'#978a72':active?'#82b7a4':'#748b80');
  water.addColorStop(.48,dry?'#716457':active?'#458f8d':'#4d6d68');
  water.addColorStop(1,dry?'#534741':active?'#245a67':'#30484b');
  ctx.fillStyle=water;
  ctx.fill();
  ctx.strokeStyle='#706b58';ctx.lineWidth=8;ctx.stroke();
  ctx.strokeStyle='#aea789';ctx.lineWidth=3;ctx.stroke();
  if(!dry){
    ctx.save();
    ctx.clip();
    const flash=reduced?0:Math.sin(now/580)*3;
    for(const [x,y,length] of [[23,27,26],[54,49,23],[19,53,18],[47,70,22],[46,89,13]]){
      ctx.beginPath();ctx.moveTo(x,y+flash);
      ctx.quadraticCurveTo(x+length*.5,y+flash-3,x+length,y+flash);
      ctx.strokeStyle=active?'#c1e0bdad':'#afc6a866';ctx.lineWidth=1.2;ctx.stroke();
    }
    if(active)paintSpringGlints(ctx,'cave',now,reduced);
    ctx.restore();
  }
  for(const [x,y,r] of [[7,61,5],[13,68,4],[31,13,6],[66,15,4],[79,29,5],[82,81,4],[48,95,6]]){
    ellipse(ctx,x,y,r,r*.52,'#637454');
    ellipse(ctx,x-1,y-1,r*.61,r*.26,'#99a778');
  }
  ctx.restore();
}
