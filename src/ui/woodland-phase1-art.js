import {elevationEdge} from '../engine/elevation.js';
import {drawElevationGround} from './elevation-art.js';
import {springAppearance} from '../engine/woodland.js';
import {eligibleEventVariant} from '../engine/proximity-events.js';
import {scriptedStep} from '../engine/scripted-movement.js';
import {drawModeDWoodlandSurface} from './mode-d-ground.js';

const key=(x,y)=>((x*73856093)^(y*19349663))>>>0;
const isTrail=tile=>'p=s'.includes(tile??'#');
export function boundaryTrailSegments(map) {
  const width=map.terrain[0].length, height=map.terrain.length;
  return map.doors.flatMap(({x,y})=>{
    if(!isTrail(map.terrain[y]?.[x]))return [];
    const dx=x===0?-1:x===width-1?1:0;
    const dy=y===0?-1:y===height-1?1:0;
    return dx||dy?[{x,y,dx,dy}]:[];
  });
}
const paths=[[1,0],[0,1]];
const groundCache=new WeakMap(), dryGroundCache=new WeakMap();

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

function paintGround(ground,map,tile,dry) {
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
  const approach=new Set((map.trailApproachPaint??[]).map(([x,y])=>x+','+y));
  const trailAt=(x,y)=>isTrail(terrain[y]?.[x])||approach.has(x+','+y);
  for(const [y,row] of terrain.entries())for(const x of Array.from(row).keys()){
    if(!trailAt(x,y))continue;
    const cx=(x+.5)*tile,cy=(y+.5)*tile;
    trail.moveTo(cx-.1,cy);trail.lineTo(cx+.1,cy);
    for(const [dx,dy] of paths)if(trailAt(x+dx,y+dy)&&
      elevationEdge(map,{x,y},{x:x+dx,y:y+dy})){
      trail.moveTo(cx,cy);trail.lineTo(cx+dx*tile,cy+dy*tile);
    }
  }
  for(const {x,y,dx,dy} of boundaryTrailSegments(map)){
    trail.moveTo((x+.5)*tile,(y+.5)*tile);
    trail.lineTo((x+.5+dx)*tile,(y+.5+dy)*tile);
  }
  stroke(ground,trail,'#94a25e',tile*1.22);
  stroke(ground,trail,'#bca775',tile*1.08);
  stroke(ground,trail,'#d3bb86',tile*.97);

  const river=traceEdges(terrain,tile,kind=>kind==='~'||kind==='b'||kind==='='||kind==='s'&&!map.secondaryTrails);
  const water=ground.createLinearGradient(0,0,width,height);
  water.addColorStop(0,dry?'#969087':'#3f8593');
  water.addColorStop(.7,dry?'#888579':'#519a9b');
  water.addColorStop(1,dry?'#b8a683':'#76ada2');
  stroke(ground,river.edge,'#768c5d',tile*.47);
  stroke(ground,river.edge,'#acaa79',tile*.28);
  ground.fillStyle=water;
  ground.fill(river.fill);
  stroke(ground,river.edge,dry?'#d2bd9266':'#afd0ae99',tile*.09);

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
    if(kind==='~'&&seed%4<2&&!dry){
      const offset=(seed%9-4)*tile*.065;
      ground.strokeStyle='#afe0c58f';
      ground.lineWidth=.8;
      ground.beginPath();
      ground.moveTo(cx-tile*.29,cy+offset);
      ground.quadraticCurveTo(cx,cy+offset-tile*.10,cx+tile*.26,cy+offset);
      ground.stroke();
    }
    if(kind==='~'&&dry&&seed%3!==0)ellipse(ground,cx,cy,tile*.17,tile*.11,'#b3ac9a');
    if(kind==='s'&&!map.secondaryTrails){
      ellipse(ground,cx,cy+tile*.08,tile*.37,tile*.29,'#3e7276');
      ellipse(ground,cx,cy,tile*.33,tile*.23,'#aeb19c');
      ellipse(ground,cx-tile*.08,cy-tile*.05,tile*.18,tile*.10,'#d0cdb5');
    }
    if(kind==='b'){
      for(const offset of [.25,.69]){
        ground.fillStyle='#78583e';
        ground.fillRect(x*tile,(y+offset)*tile,tile*.88,tile*.11);
        ellipse(ground,(x+.84)*tile,(y+offset)*tile,tile*.069,tile*.08,'#ae895d');
      }
    }
    if(kind==='i'){
      ellipse(ground,cx,cy,tile*.60,tile*.50,'#789b76');
      if(seed%3===0)ellipse(ground,cx-tile*.15,cy+tile*.17,tile*.27,tile*.15,'#557c59');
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
  drawElevationGround(ground,map,tile);
}

export function drawWoodlandGround(ctx,map,state,tile,now,reduced) {
  const appearance=map.spring&&springAppearance(state,map.spring.id);
  const dry=appearance==='spring-dry';
  const cache=dry?dryGroundCache:groundCache;
  let canvas=cache.get(map.terrain);
  if(!canvas){
    const density=2;
    canvas=document.createElement('canvas');
    canvas.width=map.tiles[0].length*tile*density;
    canvas.height=map.tiles.length*tile*density;
    const ground=canvas.getContext('2d');
    ground.scale(density,density);
    paintGround(ground,map,tile,dry);
    cache.set(map.terrain,canvas);
  }
  ctx.drawImage(canvas,0,0,canvas.width/2,canvas.height/2);
  if(map.outdoorRegion){
    const shade=ctx.createLinearGradient(0,0,canvas.width/2,0);
    const clear=state.radiantUnlocked;
    shade.addColorStop(0,clear?'#e7e0a50a':'#2a31591c');
    shade.addColorStop(1,clear?'#f4d9a219':map.elevations?'#45304f4e':'#3630583b');
    ctx.fillStyle=shade;
  }else ctx.fillStyle=state.radiantUnlocked?'#2c365509':'#2c36551e';
  ctx.fillRect(0,0,canvas.width/2,canvas.height/2);
  if(appearance==='spring'){
    for(const [index,[x,y]] of map.spring.footprint.entries()){
      if(index%3!==1)continue;
      const alpha=reduced?.5:.35+Math.sin(now/520+index)*.22;
      ellipse(ctx,(x+.46)*tile,(y+.49)*tile,tile*.045,tile*.08,'rgba(223,255,222,'+alpha+')');
    }
  }
}

const decorations=new WeakMap();
export function woodlandDecorations(map) {
  if(decorations.has(map.terrain))return decorations.get(map.terrain);
  const props=[];
  for(const [y,row] of map.terrain.entries())for(const [x,kind] of Array.from(row).entries()){
    if(kind!=='#'||key(x,y)%3!==0||!'.g'.includes(map.tiles[y+1]?.[x]??'#'))continue;
    const w=1.6+(key(x,y)%3)*.18;
    const art=map.elevations&&key(x,y)%4!==0?'crag':'oak';
    props.push({art,x:x+(1-w)/2,y:y-1.25,w,h:2.11,depth:y+.85,ground:[x,y]});
  }
  if(map.spring)props.push({art:'oak',x:15.26,y:7.4,w:2.55,h:2.65,depth:10.05});
  for(const point of map.plants)props.push({...point,depth:point.y+.72,woodlandProp:point});
  for(const [x,y] of map.herbs)props.push({x,y,depth:y+.8,woodlandProp:{kind:'herbs'}});
  for(const boundary of map.boundaries)props.push({
    x:boundary.x,y:boundary.y,depth:boundary.y+.8,woodlandProp:{kind:'boundary'},
  });
  decorations.set(map.terrain,props);
  return props;
}

export function woodlandProps(map,treeSlide=0) {
  const props=[...woodlandDecorations(map)];
  if(map.fallenTree){
    const slide=map.fallenTreeCleared?1:treeSlide;
    const x=map.fallenTree.x-4.05*slide, y=map.fallenTree.y+.24*slide;
    props.push({x,y,depth:y+.83,woodlandProp:{kind:'trunk',roll:-.16*slide}});
  }
  for(const point of map.inspections.filter(point=>point.kind==='damaged-trees')){
    const {x,y}=point;
    props.push({art:'oak',x:x-.54,y:y-1.63,w:1.85,h:2.57,depth:y+.68});
    props.push({x,y,depth:y+.92,woodlandProp:point});
  }
  for(const point of [...map.npcs,...map.scenery]){
    if(!point.object||point.kind==='spring')continue;
    const {x,y,kind}=point;
    if(kind==='oak')props.push({art:'oak',x:x-1.15,y:y-2.25,w:3.3,h:3.1,depth:y+.88});
    else if(kind==='sign')props.push({art:'sign',x:x-.10,y:y-.31,w:1.20,h:1.17,depth:y+.88,ground:[x,y]});
    else if(kind==='timber')props.push({art:'fallen-log',x,y:y-.18,w:2,h:1.95,depth:y+1.70});
    else if(point.decorative)props.push({x,y,w:3,h:2,depth:y+.86,woodlandProp:point});
    else if(kind==='station')props.push({x,y,w:3,h:2,depth:y+1.86,woodlandProp:point});
    else if(kind==='tent')props.push({x,y,w:3,h:3,depth:y+2.86,woodlandProp:point});
    else if(kind==='map-table')props.push({x,y,w:2,h:1,depth:y+.85,woodlandProp:point});
    else if(kind==='rock')props.push({art:'crag',x:x-.31,y:y-.37,w:1.62,h:1.23,depth:y+.87});
    else if(kind!=='tree')props.push({x,y,depth:y+.86,woodlandProp:point});
  }
  return props;
}

function drawPanel(ctx,vertices,color) {
  ctx.beginPath();
  ctx.moveTo(...vertices[0]);
  for(const vertex of vertices.slice(1))ctx.lineTo(...vertex);
  ctx.closePath();
  ctx.fillStyle=color;
  ctx.fill();
}

function drawTent(ctx,x,y,tile,ranger) {
  ctx.save();
  ctx.translate(x*tile,y*tile);
  ctx.scale(tile,tile);
  ellipse(ctx,1.5,2.58,1.46,.32,'#26362850');
  const cloth=ranger?'#729492':'#bf9a6b';
  const ridge=ranger?'#a1b7a8':'#e1bb83';
  const shade=ranger?'#456c6e':'#8f684b';
  const seam=ranger?'#b8c8ac':'#ecd2a1';
  drawPanel(ctx,[[.12,2.50],[.57,.47],[1.92,.24],[2.87,1.93],[2.81,2.57],[.26,2.76]],shade);
  drawPanel(ctx,[[.12,2.50],[.57,.47],[1.92,.24],[2.87,1.93],[1.20,2.10]],cloth);
  drawPanel(ctx,[[.12,2.50],[.57,.47],[1.20,2.10],[1.39,2.61],[.26,2.76]],ridge);
  drawPanel(ctx,[[.42,2.64],[.65,1.25],[.99,2.55]],shade);
  drawPanel(ctx,[[.53,2.63],[.67,1.65],[.88,2.58]],'#37463b');
  ctx.beginPath();
  ctx.moveTo(.57,.47);ctx.lineTo(1.92,.24);ctx.moveTo(1.20,2.10);ctx.lineTo(2.87,1.93);
  ctx.strokeStyle=seam;ctx.lineWidth=.052;ctx.stroke();
  ctx.restore();
}

function drawCampfire(ctx,cx,cy,tile) {
  ctx.save();
  ctx.translate(cx,cy);
  ctx.scale(tile,tile);
  ellipse(ctx,0,.15,.46,.28,'#575a40');
  for(let i=0;i<7;i++){
    const angle=i*Math.PI*2/7;
    ellipse(ctx,Math.cos(angle)*.36,Math.sin(angle)*.19+.16,.10,.072,'#a4a189');
  }
  ellipse(ctx,0,.15,.22,.12,'#654931');
  ctx.beginPath();
  ctx.moveTo(-.21,.13);
  ctx.bezierCurveTo(-.30,-.01,-.09,-.10,-.14,-.28);
  ctx.bezierCurveTo(-.04,-.24,.03,-.13,.04,-.40);
  ctx.bezierCurveTo(.14,-.29,.26,-.15,.23,.05);
  ctx.bezierCurveTo(.19,.22,-.10,.24,-.21,.13);
  ctx.fillStyle='#e78443';
  ctx.fill();
  ellipse(ctx,.01,.02,.12,.14,'#ffd281');
  ctx.restore();
}

function drawMapTable(ctx,x,y,tile) {
  ctx.save();
  ctx.translate(x*tile,y*tile);
  ctx.scale(tile,tile);
  ellipse(ctx,1,.79,.94,.18,'#26362850');
  ctx.fillStyle='#6a4933';
  for(const leg of [.21,1.63])ctx.fillRect(leg,.42,.15,.39);
  drawPanel(ctx,[[.10,.43],[1.89,.43],[1.87,.56],[.10,.56]],'#805639');
  drawPanel(ctx,[[.10,.43],[.34,.01],[1.69,.01],[1.89,.43]],'#b4814e');
  drawPanel(ctx,[[.50,.36],[.66,.08],[1.39,.08],[1.65,.34]],'#ead5a5');
  ctx.beginPath();
  ctx.moveTo(.66,.29);ctx.lineTo(.87,.24);ctx.lineTo(.96,.15);ctx.lineTo(1.18,.19);ctx.lineTo(1.36,.12);
  ctx.moveTo(1.19,.20);ctx.lineTo(1.24,.29);ctx.lineTo(1.49,.30);
  ctx.lineWidth=.024;ctx.lineCap='round';ctx.strokeStyle='#8f7752';ctx.stroke();
  ctx.restore();
}

function drawCrate(ctx,x,y,tile) {
  ctx.save();
  ctx.translate(x*tile,y*tile);
  ctx.scale(tile,tile);
  ellipse(ctx,.49,.78,.44,.13,'#26362850');
  drawPanel(ctx,[[.14,.29],[.64,.29],[.65,.76],[.14,.76]],'#b2804e');
  drawPanel(ctx,[[.64,.29],[.85,.11],[.85,.59],[.65,.76]],'#846044');
  drawPanel(ctx,[[.14,.29],[.37,.11],[.85,.11],[.64,.29]],'#d1a36b');
  ctx.strokeStyle='#705039';ctx.lineWidth=.044;ctx.lineJoin='round';
  ctx.strokeRect(.16,.31,.46,.43);
  ctx.beginPath();ctx.moveTo(.21,.69);ctx.lineTo(.57,.36);ctx.stroke();
  ctx.restore();
}

function drawGatheringStation(ctx,x,y,tile) {
  ctx.save();
  ctx.translate(x*tile,y*tile);
  ctx.scale(tile,tile);
  ellipse(ctx,1.48,1.48,1.42,.28,'#26362846');
  for(const [left,top,w] of [[.22,.25,2.4],[1.36,1.38,1.37]]){
    ctx.fillStyle='#63472f';
    ctx.fillRect(left+.13,top+.18,.10,.41);
    ctx.fillRect(left+w-.23,top+.18,.10,.41);
    drawPanel(ctx,[[left,top+.24],[left+.12,top],[left+w-.06,top],[left+w,top+.24]],'#b18657');
    ctx.fillStyle='#835f42';ctx.fillRect(left,top+.24,w,.13);
  }
  for(const [cx,cy,rotation] of [[.63,1.17,0],[1.01,1.64,-.38]]){
    ctx.save();ctx.translate(cx,cy);ctx.rotate(rotation);
    ellipse(ctx,0,.10,.26,.17,'#916439');
    ellipse(ctx,0,0,.27,.15,'#cd9c56');
    ellipse(ctx,0,-.01,.22,.10,'#785437');
    ctx.strokeStyle='#e1b975';ctx.lineWidth=.024;
    for(const y of [0,.07,.13]){ctx.beginPath();ctx.moveTo(-.21,y);ctx.lineTo(.21,y);ctx.stroke();}
    ctx.restore();
  }
  for(const [cx,cy] of [[1.82,.37],[2.20,.30],[1.20,1.57]]){
    for(let n=0;n<3;n++)ellipse(ctx,cx+n*.09,cy-n*.035,.14,.053,n%2?'#83a15d':'#607c48');
    ellipse(ctx,cx+.09,cy-.045,.038,.075,'#c7af80');
  }
  ctx.restore();
}

function drawWorkshopProp(ctx,kind,x,y,tile) {
  ctx.save();
  ctx.translate(x*tile,y*tile);
  ctx.scale(tile,tile);
  if(kind==='workbench'||kind==='tool-rack'){
    const width=kind==='workbench'?2.76:.76;
    ellipse(ctx,width/2,.78,width*.51,.15,'#26362850');
    ctx.fillStyle='#6b4b34';
    for(const leg of [.16,width-.26])ctx.fillRect(leg,.35,.13,.46);
    drawPanel(ctx,[[.03,.41],[.21,.14],[width-.14,.14],[width,.41]],'#ae8050');
    ctx.fillStyle='#775537';ctx.fillRect(.03,.41,width-.03,.11);
    ctx.strokeStyle='#56605d';ctx.lineWidth=.047;
    for(const offset of [.29,.48,width-.28]){
      ctx.beginPath();ctx.moveTo(offset,.24);ctx.lineTo(offset+.15,.35);ctx.stroke();
    }
  } else {
    const frame=kind==='bridge-components';
    const width=frame?1.80:2.68;
    ellipse(ctx,width*.52,.80,width*.51,.22,'#26362855');
    for(let n=0;n<3;n++){
      const top=.33+n*.15;
      drawPanel(ctx,[[.08,top],[width,top-.08],[width,top+.06],[.08,top+.14]],n%2?'#b58c60':'#9d734d');
    }
    if(frame){
      ctx.fillStyle='#846344';
      ctx.fillRect(.27,.15,.13,1.16);
      ctx.fillRect(1.51,.15,.13,1.16);
    }
  }
  ctx.restore();
}

export function drawWoodlandProp(ctx,point,x,y,state,tile) {
  const cx=(x+.5)*tile,cy=(y+.61)*tile;
  if(point.decorative){
    drawWorkshopProp(ctx,point.kind,x,y,tile);
  } else if(point.kind==='moss-rock'){
    ellipse(ctx,cx,cy,tile*.39,tile*.24,'#6d7765');
    ellipse(ctx,cx-tile*.05,cy-tile*.08,tile*.28,tile*.12,'#889c63');
  } else if(point.kind==='station'){
    drawGatheringStation(ctx,x,y,tile);
  } else if(point.kind==='mushrooms'||point.kind==='flowers'){
    const mushroom=point.kind==='mushrooms';
    for(const [dx,dy] of [[-.18,.09],[.12,-.10],[.23,.13]]){
      const px=cx+dx*tile,py=cy+dy*tile;
      ellipse(ctx,px,py,tile*.037,tile*.11,mushroom?'#cfbf99':'#4a7547');
      ellipse(ctx,px,py-tile*.08,tile*(mushroom?.11:.055),tile*.052,mushroom?'#b07b53':'#eee1a9');
    }
  } else if(point.kind==='tent'){
    drawTent(ctx,x,y,tile,point.id==='TENT1'||point.id==='TENT2');
  } else if(point.kind==='crate'){
    drawCrate(ctx,x,y,tile);
  } else if(point.kind==='map-table'){
    drawMapTable(ctx,x,y,tile);
  } else if(point.kind==='campfire'){
    drawCampfire(ctx,cx,cy,tile);
  } else if(point.kind==='berry'){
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
    const width=5.25*tile;
    ctx.save();
    ctx.translate(cx,cy);
    ctx.rotate(point.roll);
    ctx.translate(-cx,-cy);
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
    ctx.restore();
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
  } else if(point.kind==='root-arch'){
    ctx.strokeStyle='#614d37';
    ctx.lineWidth=tile*.22;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(cx-tile*.56,cy+tile*.31);
    ctx.quadraticCurveTo(cx-tile*.2,cy-tile*1.14,cx+tile*.61,cy+tile*.22);ctx.stroke();
    ctx.strokeStyle='#987952';ctx.lineWidth=tile*.07;ctx.stroke();
  } else if(point.kind==='damaged-trees'){
    drawPanel(ctx,[[cx-tile*.29,cy+tile*.16],[cx+tile*.82,cy+.24*tile],
      [cx+tile*.77,cy+.40*tile],[cx-tile*.31,cy+.35*tile]],'#8c694b');
    ctx.strokeStyle='#cca17c';ctx.lineWidth=tile*.045;
    for(let i=0;i<3;i++){
      ctx.beginPath();ctx.moveTo(cx+tile*(i*.10-.17),cy-tile*.62);
      ctx.lineTo(cx+tile*(i*.10-.23),cy-tile*.35);ctx.stroke();
    }
  } else if(point.kind==='foothills-rock'||point.kind==='nest-overhang'){
    const size=point.kind==='nest-overhang'?1.43:.77;
    const shape=(points)=>points.map(([a,b])=>[cx+a*tile*size,cy+b*tile*size]);
    drawPanel(ctx,shape([[-.7,.33],[-.55,-.3],[-.21,-.54],[.39,-.42],[.69,.19],[.49,.42]]),'#797568');
    drawPanel(ctx,shape([[-.55,-.3],[-.21,-.54],[.39,-.42],[.31,-.12],[-.22,-.03]]),'#a6a08c');
    drawPanel(ctx,shape([[.31,-.12],[.39,-.42],[.69,.19],[.49,.42],[-.16,.32]]),'#625e55');
  } else if(point.kind==='overlook-view'){
    const bright=state.radiantUnlocked;
    for(let i=0;i<6;i++){
      const offset=(i-2)*.19;
      ellipse(ctx,cx+tile*offset,cy+tile*(.58+(i%2)*.15),tile*.40,tile*.25,
        bright?(i%2?'#759777':'#7e9e78'):(i%2?'#617c6d':'#63796c'));
    }
    ctx.strokeStyle=bright?'#dce4a8':'#a3ae93';ctx.lineWidth=tile*.065;
    ctx.beginPath();ctx.moveTo(cx-tile*.54,cy+tile*.09);
    ctx.quadraticCurveTo(cx,cy+tile*.44,cx+tile*.58,cy+tile*.04);ctx.stroke();
  } else if(point.kind==='mightstone'){
    for(let i=0;i<3;i++){
      const left=cx+(i-1)*tile*.22, top=cy-tile*(i===1?.42:.18);
      drawPanel(ctx,[[left-tile*.14,cy+tile*.33],[left-tile*.13,top+tile*.10],[left,top],
        [left+tile*.14,top+tile*.12],[left+tile*.14,cy+tile*.33]],i===1?'#e1d9c2':'#c6bfac');
    }
    const spent=state.treasures.includes(point.id)||state.dialogue?.lines.slice(0,state.dialogue.page+1)
      .some(line=>line[2]==='upgrade:mightstone:dissolve');
    if(!spent){
      ellipse(ctx,cx,cy-tile*.12,tile*.33,tile*.24,'#ffd77765');
      drawPanel(ctx,[[cx,cy-tile*.34],[cx+tile*.16,cy-tile*.13],[cx,cy+tile*.09],[cx-tile*.14,cy-tile*.12]],'#ffd86f');
    }
  } else if(point.kind==='cave-gate'){
    ellipse(ctx,cx+tile*.44,cy,tile*.46,tile*1.10,'#796b57');
    ellipse(ctx,cx+tile*.50,cy,tile*.32,tile*.76,'#35312e');
    ellipse(ctx,cx+tile*.54,cy,tile*.22,tile*.52,'#242525');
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

export function drawWoodlandDiagnostics(ctx,map,state,tile) {
  if(!map.events.length)return;
  ctx.save();
  ctx.font='7px sans-serif';
  for(const event of map.events){
    const active=eligibleEventVariant(state,event);
    ctx.fillStyle=active?'#ffe29366':'#b8cee653';
    for(const [x,y] of event.tiles)ctx.fillRect(x*tile,y*tile,tile,tile);
    const [x,y]=event.tiles[0];
    ctx.fillStyle='#ffffdf';
    ctx.fillText(active?.id??'inactive',(x+.12)*tile,(y+.36)*tile);
  }
  const event=state.scriptedEvent;
  if(event){
    let projected=state;
    for(const instruction of event.steps.slice(event.index)){
      projected=scriptedStep(projected,map,instruction);
      if(!projected)break;
      const actor=instruction.actor;
      const point=actor==='lyra'?projected:projected.followers.find(f=>f.id===actor)??projected.npcPositions?.[projected.mapId]?.[actor];
      ellipse(ctx,(point.x+.5)*tile,(point.y+.5)*tile,2,2,actor==='lyra'?'#fff0a3':'#bce8ff');
    }
  }
  ctx.restore();
}
