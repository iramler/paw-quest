import {fallenTreeDisplacement} from '../data/woodland-phase1.js';
import {boundaryTrailSegments} from '../data/woodland-boundaries.js';
import {elevationEdge} from '../engine/elevation.js';
import {drawElevationGround} from './elevation-art.js';
import {springAppearance} from '../engine/woodland.js';
import {eligibleEventVariant} from '../engine/proximity-events.js';
import {scriptedStep} from '../engine/scripted-movement.js';
import {entranceId,gatheringId,hollowId} from '../data/woodland-phase1.js';
import {drawChapter1Bridges} from './chapter1-bridges.js';
import {drawModeDWoodlandSurface} from './mode-d-ground.js';
import {paintHollowSpring} from './recovery-spring-art.js';

const key=(x,y)=>((x*73856093)^(y*19349663))>>>0;
const isTrail=tile=>'p=s'.includes(tile??'#');
export {boundaryTrailSegments};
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
const groundCache=new WeakMap();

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

function paintFoothillsStone(ctx,map,tile,images) {
  const {terrain,elevations}=map;
  const rim=traceEdges(terrain,tile,kind=>kind==='#');
  ctx.fillStyle='#777965';
  ctx.fill(rim.fill);
  stroke(ctx,rim.edge,'#77796580',tile*.29);
  ctx.save();
  // Broad, connected slabs weather into gravel at lower elevations. Trail
  // and passage paint is applied on top of the rock, as in the rest of the woodland.
  for(let y=4;y<terrain.length;y+=3)for(let x=3;x<terrain[0].length;x+=4){
    const seed=key(x,y);
    const cx=x+(seed%7-3)*.24,cy=y+(seed%9-4)*.17;
    const level=elevations[y]?.[x]??0;
    if(terrain[y]?.[x]==='#'&&seed%3!==0||level===0&&seed%5<2)continue;
    const radius=(2.6+(seed%4)*.25)*tile;
    const wash=ctx.createRadialGradient(cx*tile,cy*tile,0,cx*tile,cy*tile,radius);
    wash.addColorStop(0,level>0?'#9e9087c9':'#a59b827d');
    wash.addColorStop(1,'#a49b8300');
    ellipse(ctx,cx*tile,cy*tile,radius,radius,wash);
    const image=images[seed%2?'foothills-bedrock-a':'foothills-bedrock-b'];
    const width=(3.1+(seed%7)*.25)*tile;
    ctx.globalAlpha=level>0?.92:terrain[y]?.[x]==='#'?.34:.72;
    drawIllustration(ctx,image,cx*tile,(cy+1.12)*tile,width,tile*2.93);
    ctx.globalAlpha=1;
  }
  ctx.restore();
}

function paintOverlook(ctx,point,tile,images) {
  const x=(point.x+.43)*tile,y=(point.y+.14)*tile;
  // The cliff looks down over two distant canopy layers. Nothing here is
  // reflective water, and the lip stays inside the authored overlook shoulder.
  const haze=ctx.createRadialGradient(x,y+tile*.75,0,x,y+tile*.75,tile*2.15);
  haze.addColorStop(0,'#698478');
  haze.addColorStop(1,'#69847800');
  ellipse(ctx,x,y+tile*.82,tile*2.18,tile*1.29,haze);
  ctx.save();
  ctx.globalAlpha=.62;
  ctx.filter='saturate(.42) brightness(.82)';
  for(const [dx,dy,w] of [[-.97,.89,.91],[-.30,.65,.81],[.45,.98,.98],[1.09,.77,.82],
    [-1.18,1.32,.96],[-.53,1.48,1.01],[.12,1.33,.86],[.87,1.43,1.08]]){
    drawIllustration(ctx,images.oak,x+dx*tile,y+dy*tile,w*tile,.87*tile);
  }
  ctx.restore();
  ellipse(ctx,x,y+tile*1.08,tile*1.78,tile*.65,'#71867a35');
  drawIllustration(ctx,images['foothills-cliff'],x,y+tile*.61,2.16*tile,1.06*tile);
}

function paintGround(ground,map,tile,mapId,images) {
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
  if(map.elevations)paintFoothillsStone(ground,map,tile,images);
  else stroke(ground,forest.edge,entrance?'#6486499e':'#4a7549',tile*.35);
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
  if(entrance){
    // Keep the original encounter classes. This continuation paints the
    // walkable shoulder in front of the roots and joins the old trail ends.
    trail.moveTo(18.42*tile,6.5*tile);
    trail.bezierCurveTo(18.89*tile,6.50*tile,18.71*tile,7.54*tile,19.39*tile,7.68*tile);
    trail.quadraticCurveTo(19.87*tile,7.80*tile,20.5*tile,7.51*tile);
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
    [entrance?'#9fa861':map.elevations?'#898474':'#94a25e',1.22],
    [entrance?'#bea66f':map.elevations?'#a89a83':'#bca775',1.08],
    [entrance?'#d9bf87':map.elevations?'#baac91':'#d3bb86',.97],
  ]){
    stroke(ground,trail,color,tile*width);
    for(const {path,span} of extensions)stroke(ground,path,color,tile*(width+span));
  }

  const river=traceEdges(terrain,tile,kind=>kind==='~'&&!map.spring||kind==='b'||kind==='='||kind==='s'&&!map.secondaryTrails);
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
    if(kind==='p'&&seed%4===0)ellipse(ground,cx+tile*.13,cy-tile*.09,tile*.095,tile*.032,map.elevations?'#d4c5aa':'#e4ca95');
    if(entrance&&kind==='p'&&seed%3===0){
      const offset=(seed%9-4)*.07*tile;
      ellipse(ground,cx-offset,cy+tile*.20,tile*.08,tile*.025,'#9f81414d');
      ellipse(ground,cx+tile*.16,cy+offset,tile*.06,tile*.026,'#f2dd9c88');
    }
    if(!plants&&!map.elevations&&kind==='#'&&seed%3===0){
      ellipse(ground,cx+tile*.06,cy-tile*.08,tile*.48,tile*.30,'#50804a70');
      ellipse(ground,cx-tile*.21,cy+tile*.18,tile*.46,tile*.30,'#294e3b44');
    }
    if(kind==='r'){
      const rock=images[seed%3===0?'trail-rock-b':'trail-rock-a'];
      drawRock(ground,rock,cx,cy+tile*.43,tile*.99,tile*.85);
    }
    if(kind==='~'&&!map.spring&&seed%4<2){
      const offset=(seed%9-4)*tile*.065;
      ground.strokeStyle='#afe0c58f';
      ground.lineWidth=.8;
      ground.beginPath();
      ground.moveTo(cx-tile*.29,cy+offset);
      ground.quadraticCurveTo(cx,cy+offset-tile*.10,cx+tile*.26,cy+offset);
      ground.stroke();
    }
    if(kind==='s'&&!map.secondaryTrails){
      const rock=images[seed%2===0?'stepping-stone-a':'stepping-stone-b'];
      const shift=(seed%3-1)*tile*.027;
      const contactX=cx+shift,contactY=cy+tile*.07;
      ellipse(ground,contactX,contactY,tile*.42,tile*.19,'#76b0a99c');
      drawIllustration(ground,rock,contactX,contactY+tile*.11,tile*.77,tile*.48);
      ground.strokeStyle='#c4e3d4bb';
      ground.lineWidth=tile*.024;
      for(const [rx,ry] of [[.43,.20],[.51,.27]]){
        ground.beginPath();
        ground.ellipse(contactX,contactY,tile*rx,tile*ry,0,Math.PI*.18,Math.PI*.79);
        ground.stroke();
      }
    }
    if(kind==='i'){
      ellipse(ground,cx,cy,tile*.60,tile*.50,'#789b76');
      if(seed%3===0)ellipse(ground,cx-tile*.15,cy+tile*.17,tile*.27,tile*.15,'#557c59');
    }
  }
  drawChapter1Bridges(ground,mapId,tile,{deck:images['bridge-deck'],rail:images['bridge-rail']});
  if(entrance){
    ellipse(ground,19.56*tile,6.79*tile,tile*1.37,tile*.40,'#414a2b42',-.08);
    ellipse(ground,19.62*tile,6.91*tile,tile*.95,tile*.26,'#3a422b59',-.05);
  }
  drawElevationGround(ground,map,tile,images['foothills-cliff']);
  const overlook=map.plants.find(point=>point.kind==='overlook-view');
  if(overlook)paintOverlook(ground,overlook,tile,images);
}

export function drawWoodlandGround(ctx,map,state,tile,now,reduced,images) {
  let canvas=groundCache.get(map.terrain);
  if(!canvas){
    const density=2;
    canvas=document.createElement('canvas');
    canvas.width=map.tiles[0].length*tile*density;
    canvas.height=map.tiles.length*tile*density;
    const ground=canvas.getContext('2d');
    ground.scale(density,density);
    paintGround(ground,map,tile,state.mapId,images);
    groundCache.set(map.terrain,canvas);
  }
  ctx.drawImage(canvas,0,0,canvas.width/2,canvas.height/2);
  if(map.spring)paintHollowSpring(ctx,tile,map.spring,springAppearance(state,map.spring.id),images,now,reduced);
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
    if(map.elevations&&key(x,y)%19!==0)continue;
    const w=1.6+(key(x,y)%3)*.18;
    const art='oak';
    props.push({art,x:x+(1-w)/2,y:y-1.25,w,h:2.11,depth:y+.85,ground:[x,y]});
  }
  if(map.spring)props.push({art:'oak',x:15.26,y:7.4,w:2.55,h:2.65,depth:10.05});
  for(const point of map.plants){
    const {x,y,kind}=point;
    if(kind==='cave-gate'){
      props.push({art:'gaunt-cave-entrance',x:x-1.76,y:y-2.89,w:5.78,h:3.44,depth:y+.44,ground:[x,y]});
    } else if(kind!=='overlook-view'&&(kind!=='foothills-rock'||key(x,y)%5===0)){
      props.push({...point,depth:y+.72,woodlandProp:point});
    }
  }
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
    const center=map.fallenTree.x+.5+fallenTreeDisplacement.x*slide;
    const base=map.fallenTree.y+1.05+fallenTreeDisplacement.y*slide;
    props.push({art:'fallen-log',x:center-width/2,y:base-height*groundScale,w:width,h:height,
      depth:base,tilt:-.16*slide,groundScale});
  }
  for(const point of map.inspections.filter(point=>point.kind==='damaged-trees')){
    const {x,y}=point;
    props.push({art:'damaged-grove',x:x-.89,y:y-2.26,w:3.05,h:3.15,depth:y+.88});
  }
  for(const point of [...map.npcs,...map.scenery]){
    if(!point.object||point.kind==='spring')continue;
    const {x,y,kind}=point;
    if(kind==='oak')props.push({art:'ancient-oak',x:x-2.69,y:y-3.25,w:6.38,h:4.20,depth:y+.92});
    else if(kind==='sign')props.push({art:'sign',x:x-.10,y:y-.31,w:1.20,h:1.17,depth:y+.88,ground:[x,y]});
    else if(kind==='timber')props.push({art:'fallen-log',x,y:y-.18,w:2,h:1.95,depth:y+1.70});
    else if(point.decorative)props.push({x,y,w:3,h:2,depth:y+.86,woodlandProp:point});
    else if(kind==='station')props.push({x,y,w:3,h:2,depth:y+1.86,woodlandProp:point});
    else if(kind==='tent'){
      props.push({x,y,w:3,h:3,depth:y+2.86,woodlandProp:point});
      if(point.id==='TENT2'||point.id==='TENT3'){
        props.push({x:x+2.12,y:y+2.08,w:.78,h:.54,depth:y+2.91,woodlandProp:{kind:'ranger-bedroll'}});
      }
    }
    else if(kind==='map-table')props.push({x,y,w:2,h:1,depth:y+.85,woodlandProp:point});
    else if(kind==='rock')props.push({art:'sun-warmed-rock',x:x-.55,y:y-.40,w:2.10,h:1.27,depth:y+.87});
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

function drawRangerFurnishing(ctx,image,x,base,width,height){
  const shadow=ctx.createRadialGradient(x,base,0,x,base,width*.48);
  shadow.addColorStop(0,'#303a285e');
  shadow.addColorStop(1,'#303a2800');
  ellipse(ctx,x,base,width*.55,Math.min(height,width)*.22,shadow);
  drawIllustration(ctx,image,x,base,width,height);
}

function paintCampfireEmbers(ctx,cx,base,tile,now){
  for(let i=0;i<3;i++){
    const life=(now/920+i/3)%1;
    ellipse(ctx,cx+Math.sin(life*3+i)*tile*.08,base-tile*(.54+life*.38),
      tile*.025*(1-life*.5),tile*.029,'rgba(253,198,115,'+((1-life)*.78)+')');
  }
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

export function drawWoodlandProp(ctx,point,x,y,state,tile,images,now=0,reduced=false) {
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
    const art=point.id==='TENT1'||point.id==='TENT2'?'ranger-tent':'gatherer-tent';
    drawRangerFurnishing(ctx,images[art],(x+1.52)*tile,(y+2.84)*tile,2.95*tile,2.69*tile);
  } else if(point.kind==='crate'){
    drawRangerFurnishing(ctx,images['ranger-crate'],cx,(y+.85)*tile,.95*tile,.92*tile);
  } else if(point.kind==='map-table'){
    drawRangerFurnishing(ctx,images['ranger-map-table'],(x+.99)*tile,(y+.91)*tile,2.02*tile,1.47*tile);
  } else if(point.kind==='campfire'){
    drawRangerFurnishing(ctx,images['ranger-campfire'],cx,(y+.87)*tile,1.10*tile,1.00*tile);
    if(!reduced)paintCampfireEmbers(ctx,cx,(y+.87)*tile,tile,now);
  } else if(point.kind==='ranger-bedroll'){
    drawRangerFurnishing(ctx,images['ranger-bedroll'],(x+.35)*tile,(y+.46)*tile,.78*tile,.47*tile);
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
  } else if(point.kind==='foothills-rock'||point.kind==='nest-overhang'){
    const cap=point.kind==='nest-overhang';
    const art=cap?'gray-boulder':key(point.x,point.y)%3===0?'trail-rock-b':'sun-boulder';
    const rock=images[art];
    drawRock(ctx,rock,cx,cy+tile*(cap?.57:.31),tile*(cap?1.98:1.04),tile*(cap?1.38:.75));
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
