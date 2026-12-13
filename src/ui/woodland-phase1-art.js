import {elevationEdge} from '../engine/elevation.js';
import {drawElevationGround} from './elevation-art.js';
import {springAppearance} from '../engine/woodland.js';
import {eligibleEventVariant} from '../engine/proximity-events.js';
import {scriptedStep} from '../engine/scripted-movement.js';
import {entranceId,gatheringId,hollowId} from '../data/woodland-phase1.js';
import {drawModeDWoodlandSurface} from './mode-d-ground.js';

const key=(x,y)=>((x*73856093)^(y*19349663))>>>0;
const isTrail=tile=>'p=s'.includes(tile??'#');
export function boundaryTrailSegments(map) {
  const width=map.terrain[0].length, height=map.terrain.length;
  return map.doors.flatMap(({x,y})=>{
    if(!isTrail(map.terrain[y]?.[x]))return [];
    const dx=x===0?-1:x===width-1?1:0;
    const dy=y===0?-1:y===height-1?1:0;
    if(!dx&&!dy)return [];
    // The transition occupies one tile. Continue each neighboring lane of
    // a broad approach through the field edge using the inboard dirt band.
    // A side trail that turns into the approach contributes no extra lane.
    const lanes=[0];
    for(const side of [-1,1]){
      for(let offset=side;Math.abs(offset)<=2;offset+=side){
        const lx=x-dy*offset,ly=y+dx*offset;
        const near={x:lx-dx,y:ly-dy}, far={x:lx-2*dx,y:ly-2*dy};
        if(map.terrain[near.y]?.[near.x]!=='p'||map.terrain[far.y]?.[far.x]!=='p'||
          !elevationEdge(map,far,near))break;
        lanes.push(offset);
      }
    }
    return [{x,y,dx,dy,lanes}];
  });
}
const paths=[[1,0],[0,1]];
const diagonals=[[1,1],[-1,1]];
const entranceFerns=[
  [4,15.30,.78],[2,21.16,1.06],[5,20.02,.74],[8,21.00,1.17],
  [13,15.10,1.06],[14,8.13,.81],[18,3.28,1.10],[20,11.10,.96],
  [26,10.20,1.10],[28,21.31,.83],[30,23.10,1.15],[35,16.30,.76],
  [34,22.21,.95],[37,22.12,1.02],[40,18.30,1.10],[44,17.15,.86],
  [43,23.10,1.16],[42,30.12,1.07],
];
const gatheringFerns=[[18,7.15,.78],[34,8.10,.93],[36,11.15,.73],[38,11.26,1.04],
  [32,16.16,.83],[33,16.23,1.05],[25,18.14,.87]];
const hollowFerns=[[9,8.21,.85],[10,8.12,1.08],[14,8.22,.91],[5,9.19,.96],
  [16,9.15,1.05],[18,11.29,.85]];
const understoryByMap={
  [entranceId]:entranceFerns,[gatheringId]:gatheringFerns,[hollowId]:hollowFerns,
};
const groundCache=new WeakMap(), dryGroundCache=new WeakMap();

function ellipse(ctx,x,y,w,h,color,rotation=0) {
  ctx.fillStyle=color;
  ctx.beginPath();
  ctx.ellipse(x,y,w,h,rotation,0,Math.PI*2);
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

function drawIllustration(ctx,image,cx,base,width,height){
  const scale=Math.min(width/image.width,height/image.height);
  const w=image.width*scale,h=image.height*scale;
  ctx.drawImage(image,cx-w/2,base-h,w,h);
}

function drawRock(ctx,image,cx,base,width,height){
  ellipse(ctx,cx,base-1,width*.45,height*.17,'#262f285a');
  drawIllustration(ctx,image,cx,base,width,height);
}

// The Entrance pilot uses the same wall and trail masks as the base field.
function paintEntranceLight(ctx,terrain,tile){
  const grass=traceEdges(terrain,tile,kind=>'ogX'.includes(kind));
  ctx.save();
  ctx.clip(grass.fill);
  for(const [x,y,r] of [[7,16,3.8],[19,6,4.2],[21,19,3.4],[32,19,5],[41,26,4]]){
    const px=x*tile,py=y*tile,rad=r*tile;
    const light=ctx.createRadialGradient(px,py,0,px,py,rad);
    light.addColorStop(0,'#e8d2715c');
    light.addColorStop(.45,'#d6c76827');
    light.addColorStop(1,'#cbaa4b00');
    ctx.fillStyle=light;
    ctx.fillRect(px-rad,py-rad,rad*2,rad*2);
  }
  ctx.restore();
}

function paintForestUnderstory(ctx,terrain,tile,forest,fern,placements){
  ctx.save();
  ctx.clip(forest.fill);
  stroke(ctx,forest.edge,'#54794b42',tile*1.04);
  const leafShade=['#64894d3d','#79a15c28','#263f2d3d','#2b533d47'];
  for(const [y,row] of terrain.entries())for(const [x,kind] of Array.from(row).entries()){
    const seed=key(x,y);
    if(kind!=='#'||seed%7>3)continue;
    const cx=(x+.15+(seed%8)*.10)*tile,cy=(y+.26+(seed%5)*.14)*tile;
    const r=tile*(.38+seed%9*.06);
    ctx.beginPath();
    ctx.moveTo(cx-r,cy+r*.15);
    ctx.bezierCurveTo(cx-r*.83,cy-r*.60,cx-r*.44,cy-r*.71,cx-r*.15,cy-r*.50);
    ctx.quadraticCurveTo(cx+r*.29,cy-r*.77,cx+r*.56,cy-r*.25);
    ctx.bezierCurveTo(cx+r*1.29,cy-r*.04,cx+r*.84,cy+r*.49,cx+r*.30,cy+r*.47);
    ctx.quadraticCurveTo(cx-r*.46,cy+r*.81,cx-r,cy+r*.15);
    ctx.fillStyle=leafShade[seed%4];
    ctx.fill();
    if(seed%5===0){
      ellipse(ctx,cx+tile*.18,cy-tile*.12,tile*.13,tile*.05,'#9ab57060',-.57);
      ellipse(ctx,cx-tile*.04,cy-tile*.01,tile*.11,tile*.045,'#89a55c59',.39);
    }
  }
  ctx.globalAlpha=.65;
  for(const [x,y,size] of placements){
    if(terrain[Math.floor(y)]?.[x]==='#'){
      drawIllustration(ctx,fern,(x+.52)*tile,(y+.74)*tile,tile*size,tile*.75*size);
    }
  }
  ctx.restore();
}

function paintGround(ground,map,tile,dry,mapId,images) {
  const entrance=mapId===entranceId,plants=understoryByMap[mapId];
  const {terrain}=map;
  const width=terrain[0].length*tile,height=terrain.length*tile;
  drawModeDWoodlandSurface(ground,terrain,tile,entrance?'entrance':map.elevations?'rocky':'forest');
  const forest=traceEdges(terrain,tile,kind=>kind==='#');
  const shade=ground.createLinearGradient(0,0,width,height);
  shade.addColorStop(0,entrance?'#355a37':map.elevations?'#4f6347':'#315a42');
  shade.addColorStop(1,entrance?'#466b3c':map.elevations?'#66734d':'#426a48');
  ground.fillStyle=shade;
  ground.fill(forest.fill);
  stroke(ground,forest.edge,entrance?'#6486499e':'#4a7549',tile*.35);
  if(entrance)paintEntranceLight(ground,terrain,tile);
  if(plants)paintForestUnderstory(ground,terrain,tile,forest,images.fern,plants);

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
  // Draw short diagonal joins where two authored dirt patches touch across
  // walkable grass. Water, rock edges and ramps retain their own profiles.
  if(!map.elevations){
    const dirtAt=(x,y)=>{
      const kind=terrain[y]?.[x];
      return kind==='p'||kind==='s'&&map.secondaryTrails;
    };
    for(const [y,row] of terrain.entries())for(const x of Array.from(row).keys()){
      if(!dirtAt(x,y))continue;
      for(const [dx,dy] of diagonals){
        if(!dirtAt(x+dx,y+dy)||!['.','g'].includes(map.tiles[y]?.[x+dx])||
          !['.','g'].includes(map.tiles[y+dy]?.[x])||trailAt(x+dx,y)||trailAt(x,y+dy))continue;
        trail.moveTo((x+.5)*tile,(y+.5)*tile);
        trail.lineTo((x+.5+dx)*tile,(y+.5+dy)*tile);
      }
    }
  }
  const extensions=boundaryTrailSegments(map).map(({x,y,dx,dy,lanes})=>{
    const low=Math.min(...lanes),high=Math.max(...lanes),center=(low+high)/2;
    const cx=x+.5-dy*center,cy=y+.5+dx*center;
    const path=new Path2D();
    path.moveTo((cx-dx)*tile,(cy-dy)*tile);
    path.lineTo((cx+dx)*tile,(cy+dy)*tile);
    return {path,span:high-low};
  });
  for(const [color,width] of [
    [entrance?'#9fa861':'#94a25e',1.22],
    [entrance?'#bea66f':'#bca775',1.08],
    [entrance?'#d9bf87':'#d3bb86',.97],
  ]){
    stroke(ground,trail,color,tile*width);
    for(const {path,span} of extensions)stroke(ground,path,color,tile*(width+span));
  }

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
    if(entrance&&kind==='p'&&seed%3===0){
      const offset=(seed%9-4)*.07*tile;
      ellipse(ground,cx-offset,cy+tile*.20,tile*.08,tile*.025,'#9f81414d');
      ellipse(ground,cx+tile*.16,cy+offset,tile*.06,tile*.026,'#f2dd9c88');
    }
    if(!plants&&kind==='#'&&seed%3===0){
      ellipse(ground,cx+tile*.06,cy-tile*.08,tile*.48,tile*.30,'#50804a70');
      ellipse(ground,cx-tile*.21,cy+tile*.18,tile*.46,tile*.30,'#294e3b44');
    }
    if(kind==='r'){
      const rock=images[seed%3===0?'trail-rock-b':'trail-rock-a'];
      drawRock(ground,rock,cx,cy+tile*.43,tile*.99,tile*.85);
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

export function drawWoodlandGround(ctx,map,state,tile,now,reduced,images) {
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
    paintGround(ground,map,tile,dry,state.mapId,images);
    cache.set(map.terrain,canvas);
  }
  ctx.drawImage(canvas,0,0,canvas.width/2,canvas.height/2);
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
  const exitShoulders=new Set(boundaryTrailSegments(map).flatMap(({x,y,dx,dy,lanes})=>
    lanes.map(lane=>[x-dy*lane,y+dx*lane].join(','))));
  for(const [y,row] of map.terrain.entries())for(const [x,kind] of Array.from(row).entries()){
    if(kind!=='#'||key(x,y)%3!==0||exitShoulders.has(x+','+y)||
      !'.g'.includes(map.tiles[y+1]?.[x]??'#'))continue;
    const w=1.6+(key(x,y)%3)*.18;
    const art=map.elevations&&key(x,y)%4!==0?'gray-boulder':'oak';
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
    const width=5.08,height=3.82,groundScale=.64;
    const center=map.fallenTree.x+.5-4.25*slide;
    const base=map.fallenTree.y+1.05+.24*slide;
    props.push({art:'fallen-log',x:center-width/2,y:base-height*groundScale,w:width,h:height,
      depth:base,tilt:-.16*slide,groundScale});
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
    else if(kind==='rock')props.push({art:'sun-boulder',x:x-.31,y:y-.37,w:1.62,h:1.23,depth:y+.87});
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

export function drawWoodlandProp(ctx,point,x,y,state,tile,images) {
  const cx=(x+.5)*tile,cy=(y+.61)*tile;
  if(point.decorative){
    drawWorkshopProp(ctx,point.kind,x,y,tile);
  } else if(point.kind==='moss-rock'){
    drawRock(ctx,images['trail-rock-b'],cx,cy+tile*.2,tile*.74,tile*.46);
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
    ellipse(ctx,cx,cy+tile*.23,tile*.43,tile*.12,'#26392966');
    drawIllustration(ctx,images['berry-bush'],cx,cy+tile*.27,tile*.99,tile*.75);
    if(!state.woodland.harvested.includes(point.id)){
      const berries=images['berry-cluster'];
      drawIllustration(ctx,berries,cx-tile*.15,cy+tile*.10,tile*.36,tile*.33);
      drawIllustration(ctx,berries,cx+tile*.22,cy-tile*.03,tile*.32,tile*.30);
    }
  } else if(point.kind==='stone'){
    const dialogue=state.dialogue;
    if(dialogue?.woodlandScene?.id==='spiritstone'&&dialogue.lines.slice(0,dialogue.page+1)
      .some(line=>line[2]==='upgrade:spiritstone:dissolve'))return;
    ellipse(ctx,cx,cy+tile*.34,tile*.38,tile*.12,'#28483f66');
    drawIllustration(ctx,images.spiritstone,cx,cy+tile*.35,tile*.64,tile*.91);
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
    const cap=point.kind==='nest-overhang';
    const art=cap?'gray-boulder':key(point.x,point.y)%3===0?'trail-rock-b':'sun-boulder';
    const rock=images[art];
    drawRock(ctx,rock,cx,cy+tile*(cap?.57:.31),tile*(cap?1.98:1.04),tile*(cap?1.38:.75));
  } else if(point.kind==='overlook-view'){
    for(let i=0;i<6;i++){
      const offset=(i-2)*.19;
      ellipse(ctx,cx+tile*offset,cy+tile*(.58+(i%2)*.15),tile*.40,tile*.25,
        i%2?'#759777':'#7e9e78');
    }
    ctx.strokeStyle='#d5dfa6';ctx.lineWidth=tile*.065;
    ctx.beginPath();ctx.moveTo(cx-tile*.54,cy+tile*.09);
    ctx.quadraticCurveTo(cx,cy+tile*.44,cx+tile*.58,cy+tile*.04);ctx.stroke();
  } else if(point.kind==='mightstone'){
    // The quartz remains as a dull, inspectable mineral bed after collection.
    ellipse(ctx,cx,cy+tile*.32,tile*.49,tile*.14,'#38443c66');
    const mineral=(points,color)=>drawPanel(ctx,
      points.map(([u,v])=>[cx+tile*u,cy+tile*v]),color);
    mineral([[-.49,.22],[-.40,-.12],[-.23,-.22],[-.10,-.10],[-.01,-.30],
      [.14,-.36],[.29,-.10],[.45,-.14],[.54,.20],[.34,.35],[-.30,.37]],'#645f58');
    mineral([[-.42,.18],[-.34,-.10],[-.22,-.17],[-.15,.08],[-.23,.27]],'#c5bca5');
    mineral([[-.14,.13],[.02,-.26],[.13,-.30],[.23,-.02],[.12,.25]],'#ded2b3');
    mineral([[.16,.27],[.29,-.04],[.40,-.08],[.47,.16],[.32,.27]],'#b5ad98');
    mineral([[-.33,.30],[-.19,.18],[.04,.28],[.33,.21],[.23,.32],[-.15,.34]],'#948977');
    const spent=state.treasures.includes(point.id)||state.dialogue?.lines.slice(0,state.dialogue.page+1)
      .some(line=>line[2]==='upgrade:mightstone:dissolve');
    if(!spent)drawIllustration(ctx,images.mightstone,cx,cy+tile*.21,tile*.76,tile*.72);
  } else if(point.kind==='cave-gate'){
    drawPanel(ctx,[[cx-tile*.23,cy+tile*.66],[cx-tile*.26,cy-tile*.21],
      [cx-tile*.12,cy-tile*.67],[cx+tile*.18,cy-tile*.91],[cx+tile*.51,cy-tile*.83],
      [cx+tile*.51,cy+tile*.74]],'#6e6455');
    drawPanel(ctx,[[cx-tile*.21,cy-tile*.23],[cx-tile*.09,cy-tile*.61],
      [cx+tile*.19,cy-tile*.84],[cx+tile*.50,cy-tile*.76],
      [cx+tile*.46,cy-tile*.52],[cx+tile*.16,cy-tile*.59]],'#9a8a70');
    ellipse(ctx,cx+tile*.29,cy+tile*.02,tile*.37,tile*.63,'#3b3731');
    ellipse(ctx,cx+tile*.37,cy+tile*.055,tile*.27,tile*.52,'#22282a');
    ellipse(ctx,cx+tile*.15,cy+tile*.66,tile*.40,tile*.10,'#333b315e');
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
