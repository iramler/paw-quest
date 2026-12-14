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
  ctx.restore();
}

function shape(ctx,points,fill,stroke) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for(const point of points.slice(1))ctx.lineTo(...point);
  ctx.closePath();
  ctx.fillStyle=fill;
  ctx.fill();
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=1.1;ctx.stroke();}
}

const ellipse=(ctx,x,y,rx,ry,color)=>{
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
  ctx.fillStyle=color;
  ctx.fill();
};

export function paintRedesignedCaveProp(ctx,item,state,tile,now,cleared,reduced) {
  ctx.save();
  ctx.translate(item.x*tile,item.y*tile);
  ctx.scale(item.w*tile/100,item.h*tile/100);
  if(item.art==='cave-pool'){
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
  }
  if(item.art==='cave-ledge'){
    shape(ctx,[[1,37],[13,14],[30,10],[46,3],[70,8],[95,20],[99,46],[87,78],[48,95],[19,81]],'#4c454d','#302a35');
    shape(ctx,[[1,37],[13,14],[30,10],[46,3],[70,8],[95,20],[99,46],[77,64],[45,72],[15,61]],'#807778','#a49893');
    shape(ctx,[[15,61],[45,72],[77,64],[87,78],[48,95],[19,81]],'#64585d');
  }
  if(item.art==='cave-supplies'){
    shape(ctx,[[6,57],[35,48],[54,65],[47,81],[21,86],[5,75]],'#805949','#513b37');
    ellipse(ctx,39,65,11,5,'#3f3333');
    shape(ctx,[[53,25],[79,21],[92,39],[92,68],[75,75],[58,65],[48,40]],'#88715a','#514742');
    ellipse(ctx,65,30,12,6,'#483d38');
    for(const [x,y] of [[57,79],[80,86],[91,77],[28,39]]){
      ellipse(ctx,x,y,6,3,'#58453e');
      ellipse(ctx,x-1,y-2,5,3,'#ac8663');
    }
  }
  if(item.art==='cave-shrine'){
    ellipse(ctx,51,85,48,12,'#2d2836ad');
    shape(ctx,[[7,76],[17,66],[12,45],[17,23],[37,12],[58,10],[80,22],[88,43],[82,67],[94,77],[88,91],[15,93]],'#585361','#37313f');
    shape(ctx,[[14,75],[28,67],[21,48],[24,26],[41,18],[60,17],[76,29],[82,48],[72,69],[87,77],[83,85],[20,88]],'#817780','#a19499');
    shape(ctx,[[17,74],[27,70],[52,73],[74,71],[86,77],[74,83],[30,84]],'#a0939a');
    ctx.strokeStyle='#524957a0';ctx.lineWidth=1.6;
    for(const [x,y,orientation] of [[32,28,1],[33,59,-1],[65,28,-1],[70,60,1]]){
      ctx.beginPath();ctx.moveTo(x-5,y-3);ctx.lineTo(x+3,y);ctx.lineTo(x,y+7*orientation);ctx.stroke();
    }
    const pulse=reduced?0:(1+Math.sin(now/600))/2;
    const glow=ctx.createRadialGradient(50,45,1,50,45,cleared?22:43);
    glow.addColorStop(0,cleared?'#be95da66':`rgba(200,141,244,${.6+pulse*.2})`);
    glow.addColorStop(1,'#a35ad900');
    ctx.fillStyle=glow;
    ctx.fillRect(0,0,100,95);
    shape(ctx,[[50,25],[62,42],[56,62],[44,63],[39,45]],cleared?'#9a7cae':'#a077d1','#644b81');
    shape(ctx,[[50,25],[54,46],[44,63],[39,45]],cleared?'#bc9bd3':'#d0a1ed');
  }
  ctx.restore();
}
