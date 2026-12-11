import {drawModeDWoodlandSurface} from './mode-d-ground.js';

const key=(x,y)=>((x*73856093)^(y*19349663))>>>0;
const isTrail=tile=>'p=s'.includes(tile??'#');
const paths=[[1,0],[0,1]];
const groundCache=new WeakMap();

function ellipse(ctx,x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.ellipse(x,y,w,h,0,0,Math.PI*2);
  ctx.fill();
}

function traceEdges(terrain,tile,accept) {
  const fill=new Path2D(), edge=new Path2D();
  const sides=[
    [0,-1,0,0,1,0],[1,0,1,0,1,1],[0,1,1,1,0,1],[-1,0,0,1,0,0],
  ];
  for(const [y,row] of terrain.entries())for(const [x,kind] of Array.from(row).entries()){
    if(!accept(kind))continue;
    fill.rect(x*tile,y*tile,tile,tile);
    for(const [dx,dy,sx,sy,ex,ey] of sides){
      if(accept(terrain[y+dy]?.[x+dx]))continue;
      edge.moveTo((x+sx)*tile,(y+sy)*tile);
      edge.lineTo((x+ex)*tile,(y+ey)*tile);
    }
  }
  return {fill,edge};
}

function stroke(ctx,path,color,width) {
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.stroke(path);
}

function paintGround(ground,map,tile) {
  const {terrain}=map;
  const width=terrain[0].length*tile,height=terrain.length*tile;
  drawModeDWoodlandSurface(ground,terrain,tile);
  const forest=traceEdges(terrain,tile,kind=>kind==='#');
  const shade=ground.createLinearGradient(0,0,width,height);
  shade.addColorStop(0,'#315a42');
  shade.addColorStop(1,'#426a48');
  ground.fillStyle=shade;
  ground.fill(forest.fill);
  stroke(ground,forest.edge,'#4a7549',tile*.35);

  const trail=new Path2D();
  const exits=[...map.doors,...map.boundaries];
  for(const [y,row] of terrain.entries())for(const [x,kind] of Array.from(row).entries()){
    if(!isTrail(kind))continue;
    const cx=(x+.5)*tile,cy=(y+.5)*tile;
    trail.moveTo(cx-.1,cy);trail.lineTo(cx+.1,cy);
    for(const [dx,dy] of paths)if(isTrail(terrain[y+dy]?.[x+dx])){
      trail.moveTo(cx,cy);trail.lineTo(cx+dx*tile,cy+dy*tile);
    }
    if(exits.some(exit=>exit.x===x&&exit.y===y)){
      trail.moveTo(cx,cy);
      trail.lineTo(cx+(x===0?-.75:x===row.length-1?.75:0)*tile,
        cy+(y===0?-.75:y===terrain.length-1?.75:0)*tile);
    }
  }
  stroke(ground,trail,'#94a25e',tile*1.22);
  stroke(ground,trail,'#bca775',tile*1.08);
  stroke(ground,trail,'#d3bb86',tile*.97);

  const river=traceEdges(terrain,tile,kind=>kind==='~'||kind==='s'||kind==='=');
  const water=ground.createLinearGradient(0,0,width,height);
  water.addColorStop(0,'#3f8593');
  water.addColorStop(.7,'#519a9b');
  water.addColorStop(1,'#76ada2');
  stroke(ground,river.edge,'#768c5d',tile*.47);
  stroke(ground,river.edge,'#acaa79',tile*.28);
  ground.fillStyle=water;
  ground.fill(river.fill);
  stroke(ground,river.edge,'#afd0ae99',tile*.09);

  for(const [y,row] of terrain.entries())for(const [x,kind] of Array.from(row).entries()){
    const seed=key(x,y), cx=(x+.5)*tile,cy=(y+.5)*tile;
    if(kind==='p'&&seed%4===0)ellipse(ground,cx+tile*.13,cy-tile*.09,tile*.095,tile*.032,'#e4ca95');
    if(kind==='#'&&seed%3===0){
      ellipse(ground,cx+tile*.06,cy-tile*.08,tile*.48,tile*.30,'#50804a70');
      ellipse(ground,cx-tile*.21,cy+tile*.18,tile*.46,tile*.30,'#294e3b44');
    }
    if(kind==='r'){
      ellipse(ground,cx,cy+tile*.11,tile*.49,tile*.40,'#535e51');
      ellipse(ground,cx-tile*.04,cy-tile*.02,tile*.43,tile*.33,'#858975');
      ellipse(ground,cx-tile*.10,cy-tile*.14,tile*.24,tile*.13,'#acaa8b');
    }
    if(kind==='~'&&seed%4<2){
      const offset=(seed%9-4)*tile*.065;
      ground.strokeStyle='#afe0c58f';
      ground.lineWidth=.8;
      ground.beginPath();
      ground.moveTo(cx-tile*.29,cy+offset);
      ground.quadraticCurveTo(cx,cy+offset-tile*.10,cx+tile*.26,cy+offset);
      ground.stroke();
    }
    if(kind==='s'){
      ellipse(ground,cx,cy+tile*.08,tile*.37,tile*.29,'#3e7276');
      ellipse(ground,cx,cy,tile*.33,tile*.23,'#aeb19c');
      ellipse(ground,cx-tile*.08,cy-tile*.05,tile*.18,tile*.10,'#d0cdb5');
    }
    if(kind==='='){
      ground.fillStyle='#8d6345';
      ground.fillRect(x*tile,y*tile,tile,tile);
      const vertical=terrain.length===42&&y<9;
      for(let plank=0;plank<4;plank++){
        ground.fillStyle=plank%2?'#be996b':'#cca473';
        const offset=(plank/4+.018)*tile;
        if(vertical)ground.fillRect(x*tile,y*tile+offset,tile,tile*.216);
        else ground.fillRect(x*tile+offset,y*tile,tile*.216,tile);
      }
    }
  }
}

export function drawWoodlandGround(ctx,map,state,tile) {
  let canvas=groundCache.get(map.terrain);
  if(!canvas){
    const density=2;
    canvas=document.createElement('canvas');
    canvas.width=map.tiles[0].length*tile*density;
    canvas.height=map.tiles.length*tile*density;
    const ground=canvas.getContext('2d');
    ground.scale(density,density);
    paintGround(ground,map,tile);
    groundCache.set(map.terrain,canvas);
  }
  ctx.drawImage(canvas,0,0,canvas.width/2,canvas.height/2);
  ctx.fillStyle=state.radiantUnlocked?'#2c365509':'#2c36551e';
  ctx.fillRect(0,0,canvas.width/2,canvas.height/2);
}

const decorations=new WeakMap();
export function woodlandDecorations(map) {
  if(decorations.has(map.terrain))return decorations.get(map.terrain);
  const props=[];
  for(const [y,row] of map.terrain.entries())for(const [x,kind] of Array.from(row).entries()){
    if(kind!=='#'||key(x,y)%3!==0||!'.g'.includes(map.tiles[y+1]?.[x]??'#'))continue;
    const w=1.6+(key(x,y)%3)*.18;
    props.push({art:'oak',x:x+(1-w)/2,y:y-1.25,w,h:2.11,depth:y+.85});
  }
  for(const [x,y] of map.herbs)props.push({x,y,depth:y+.8,woodlandProp:{kind:'herbs'}});
  for(const boundary of map.boundaries)props.push({
    x:boundary.x,y:boundary.y,depth:boundary.y+.8,woodlandProp:{kind:'boundary'},
  });
  decorations.set(map.terrain,props);
  return props;
}

export function woodlandProps(map) {
  const props=[...woodlandDecorations(map)];
  for(const point of map.npcs){
    if(!point.object)continue;
    const {x,y,kind}=point;
    if(kind==='oak')props.push({art:'oak',x:x-1.15,y:y-2.25,w:3.3,h:3.1,depth:y+.88});
    else if(kind==='sign')props.push({art:'sign',x:x-.10,y:y-.31,w:1.20,h:1.17,depth:y+.88});
    else if(kind==='rock')props.push({art:'crag',x:x-.31,y:y-.37,w:1.62,h:1.23,depth:y+.87});
    else if(kind==='tree')props.push(
      {x,y,depth:y+.83,woodlandProp:{kind:'trunk'}},
      {art:'fallen-log',x:x+.03,y:y-.27,w:2.65,h:1.30,depth:y+.88},
    );
    else props.push({x,y,depth:y+.86,woodlandProp:point});
  }
  return props;
}

export function drawWoodlandProp(ctx,point,x,y,state,tile) {
  const cx=(x+.5)*tile,cy=(y+.61)*tile;
  if(point.kind==='berry'){
    ellipse(ctx,cx,cy+tile*.24,tile*.42,tile*.12,'#43503878');
    ellipse(ctx,cx,cy,tile*.37,tile*.31,'#375f44');
    ellipse(ctx,cx-tile*.14,cy-tile*.09,tile*.22,tile*.21,'#618843');
    ellipse(ctx,cx+tile*.13,cy-tile*.05,tile*.23,tile*.19,'#6e9650');
    const picked=state.woodland.harvested.includes(point.id);
    const berries=picked?[]:[[-.18,-.11],[.06,-.24],[.23,-.03],[-.02,.1],[.15,.16]];
    for(const [dx,dy] of berries){
      ellipse(ctx,cx+dx*tile,cy+dy*tile,tile*.062,tile*.066,'#a44466');
      ellipse(ctx,cx+(dx-.016)*tile,cy+(dy-.025)*tile,tile*.026,tile*.024,'#f6b2aa');
    }
    if(picked)ellipse(ctx,cx+tile*.07,cy+tile*.07,tile*.15,tile*.035,'#b7a478');
  } else if(point.kind==='trunk'){
    const width=4.75*tile;
    ellipse(ctx,cx,cy+tile*.22,width*.5,tile*.20,'#343d2c62');
    for(const [offset,lineWidth,color] of [[0,.61,'#604332'],[-.05,.42,'#805b3f'],[-.14,.13,'#a27a51']]){
      ctx.beginPath();
      ctx.moveTo(cx-width*.45,cy+offset*tile);
      ctx.quadraticCurveTo(cx,cy-tile*.22+offset*tile,cx+width*.45,cy+offset*tile);
      ctx.strokeStyle=color;ctx.lineWidth=tile*lineWidth;ctx.lineCap='round';
      ctx.stroke();
    }
    ellipse(ctx,cx-width*.45,cy,tile*.19,tile*.28,'#c09b6c');
    ellipse(ctx,cx-width*.46,cy,tile*.11,tile*.19,'#a47d57');
    for(const [dx,dy] of [[-.9,-.11],[-.32,-.22],[.18,-.13],[1.4,-.12]]){
      ellipse(ctx,cx+dx*tile,cy+dy*tile,tile*.29,tile*.085,'#7a934c');
    }
  } else if(point.kind==='stone'){
    const dialogue=state.dialogue;
    if(dialogue?.woodlandScene?.id==='spiritstone'&&dialogue.lines.slice(0,dialogue.page+1)
      .some(line=>line[2]==='upgrade:spiritstone:dissolve'))return;
    ellipse(ctx,cx,cy+tile*.22,tile*.37,tile*.16,'#737d70');
    ellipse(ctx,cx,cy,tile*.38,tile*.34,'#abe8cd56');
    ctx.fillStyle='#b9f3e1';
    ctx.beginPath();ctx.moveTo(cx,cy-tile*.30);ctx.lineTo(cx+tile*.19,cy-.02*tile);
    ctx.lineTo(cx,cy+tile*.23);ctx.lineTo(cx-tile*.17,cy+.04*tile);ctx.closePath();ctx.fill();
  } else if(point.kind==='herbs'){
    for(let i=-1;i<=1;i++){
      ellipse(ctx,cx+i*tile*.17,cy+Math.abs(i)*tile*.07,tile*.13,tile*.18,'#416f50');
      ellipse(ctx,cx+i*tile*.17,cy+Math.abs(i)*tile*.07-tile*.12,tile*.054,tile*.061,'#dbd4ac');
    }
  } else if(point.kind==='boundary'){
    ctx.fillStyle='#5f4c35';
    ctx.fillRect(cx-tile*.29,cy-tile*.30,tile*.58,tile*.25);
    ctx.fillStyle='#deb989';
    ctx.fillRect(cx-tile*.23,cy-tile*.25,tile*.46,tile*.15);
  }
}

export function drawWoodlandReflections(ctx,map,cast,drawActor,now,tile) {
  const reflected=cast.filter(actor=>actor.reflection);
  if(!reflected.length)return;
  ctx.save();
  ctx.beginPath();
  for(let y=25;y<=29;y++)for(let x=22;x<=25;x++)if(map.terrain[y]?.[x]==='~')ctx.rect(x*tile,y*tile,tile,tile);
  ctx.clip();
  for(const actor of reflected){
    const y=(actor.y+.56)*tile;
    ctx.save();
    ctx.globalAlpha=.33;
    ctx.translate(0,2*y);
    ctx.scale(1,-1);
    const x=actor.id==='lyra'?actor.x-.59:actor.x;
    drawActor({...actor,x,reflectionOnly:true},now);
    ctx.restore();
  }
  ctx.restore();
}
