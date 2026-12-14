// Environment-only drawing. Paths and rock ledges use existing map geometry;
// their illustrated footprints never change movement or interaction tiles.
export const modeDProps = new Set([
  'lyra-house','elder-house','rose-house','blue-house','oak','amber-tree','shrub','flowers',
  'well','bank-rocks','sign','reeds','bed','hearth','counter','table','books','desk',
  'portrait','mirror','garden-flower','rug','sofa','crates','plant','threshold','blue-rug',
  'fallen-log','chest','chest-open','crag','spring','spring-used','spring-dry','cave-mouth',
  'fern','scree','crystals','cave-rock','cave-mushrooms','lantern',
]);

export const modeDUrl = name => new URL('../../assets/mode-d/'+name+'.webp', import.meta.url).href;

const grass = {vegetated:true,field:'#94b95c', edge:'#8bab4f', light:'#afd06a', shade:'#739c48', detail:'#526d30'};
const forest = {vegetated:true,field:'#5e934f', edge:'#407747', light:'#87b552', shade:'#497f46', detail:'#365b34'};
const woodlandEntrance = {vegetated:true,field:'#79a456',edge:'#456d3b',light:'#b3c96f',shade:'#5d8b4a',detail:'#496b39'};
const rockyMeadow = {vegetated:true,field:'#83905f',edge:'#647750',light:'#a4aa72',shade:'#667e54',detail:'#505f40'};
const foothills = {field:'#aba18b',edge:'#837c75',light:'#c0b397',shade:'#91867b',detail:'#70675b'};
const cave = {field:'#9d8b9e',edge:'#2d2b45',light:'#bfacac',shade:'#836c88',detail:'#624e69'};
const naturalCave = {field:'#998e85',edge:'#2e3036',light:'#c2b5a5',shade:'#797171',detail:'#645d58'};
const corrupted = {field:'#7c5896',edge:'#271c3c',light:'#aa76b6',shade:'#644280',detail:'#8547a2'};

function noise(x,y,salt=0) {
  const n=Math.sin((x+17)*12.9898+(y+5)*78.233+salt*41.7)*43758.5453;
  return n-Math.floor(n);
}
function ellipse(ctx,x,y,rx,ry,fill,rotation=0) {
  ctx.fillStyle=fill;
  ctx.beginPath();
  ctx.ellipse(x,y,rx,ry,rotation,0,2*Math.PI);
  ctx.fill();
}
function surface(ctx,tiles,tile,palette) {
  for(let y=0;y<tiles.length;y++) for(let x=0;x<tiles[y].length;x++){
    const roll=noise(x,y);
    const px=(x+.12+noise(x,y,1)*.76)*tile,py=(y+.12+noise(x,y,2)*.76)*tile;
    if (roll<.24) {
      const alpha=roll<.12?'44':'27';
      const width=tile*(.17+roll),height=tile*.115;
      ctx.beginPath();
      ctx.moveTo(px-width,py);
      ctx.quadraticCurveTo(px-width*.57,py-height*1.8,px+width*.27,py-height);
      ctx.quadraticCurveTo(px+width*1.34,py-height*.39,px+width,py+height*.49);
      ctx.quadraticCurveTo(px,py+height*1.6,px-width,py);
      ctx.fillStyle=(roll<.12?palette.light:palette.shade)+alpha;
      ctx.fill();
    }
    if (roll>.89) {
      ctx.strokeStyle=palette.detail+'72';
      ctx.lineWidth=.8;
      ctx.lineCap='round';
      if (palette.vegetated) {
        ctx.beginPath();
        ctx.moveTo(px-2,py-2);
        ctx.quadraticCurveTo(px,py-3,px,py);
        ctx.quadraticCurveTo(px+1,py-3,px+3,py-4);
        ctx.stroke();
      } else {
        ellipse(ctx,px,py,tile*.13,tile*.065,palette.shade+'a8',.24);
      }
    }
  }
}
function fillField(ctx,width,height,palette) {
  const wash=ctx.createLinearGradient(0,0,0,height);
  wash.addColorStop(0,palette.shade);
  wash.addColorStop(.48,palette.field);
  wash.addColorStop(1,palette.field);
  ctx.fillStyle=wash;
  ctx.fillRect(0,0,width,height);
}
export function drawModeDWoodlandSurface(ctx,tiles,tile,region) {
  const palette=region==='entrance'?woodlandEntrance:region==='rocky'?rockyMeadow:forest;
  fillField(ctx,tiles[0].length*tile,tiles.length*tile,palette);
  surface(ctx,tiles,tile,palette);
}

function lines(ctx,paths,tile,offset=.5) {
  const trail=new Path2D();
  for (const [start,...stops] of paths) {
    const at=([x,y])=>[(x+offset)*tile,(y+offset)*tile];
    trail.moveTo(...at(start));
    for (let i=0;i<stops.length;i++) {
      const [x,y]=at(stops[i]);
      if (i===stops.length-1) trail.lineTo(x,y);
      else {
        const [nextX,nextY]=at(stops[i+1]);
        trail.quadraticCurveTo(x,y,(x+nextX)/2,(y+nextY)/2);
      }
    }
  }
  return trail;
}
function stroke(ctx,path,color,width) {
  ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';
  ctx.stroke(path);
}
function floorMask(tiles,tile) {
  const fill=new Path2D(), rim=new Path2D();
  const open=(x,y)=>!!tiles[y]?.[x]&&tiles[y][x]!=='#';
  for (let y=0;y<tiles.length;y++) for (let x=0;x<tiles[y].length;x++){
    if(!open(x,y)) continue;
    const px=x*tile,py=y*tile;
    fill.rect(px,py,tile,tile);
    for (const [dx,dy,sx,sy,ex,ey] of [
      [0,-1,0,0,1,0],[1,0,1,0,1,1],[0,1,1,1,0,1],[-1,0,0,1,0,0],
    ]) {
      if(open(x+dx,y+dy)) continue;
      rim.moveTo(px+sx*tile,py+sy*tile);
      rim.lineTo(px+ex*tile,py+ey*tile);
    }
  }
  return {fill,rim};
}

function caveLedges(ctx,tiles,tile,palette) {
  const open=(x,y)=>Boolean(tiles[y]?.[x]&&tiles[y][x]!=='#');
  const face=(points,color)=>{
    ctx.fillStyle=color;
    ctx.beginPath();ctx.moveTo(...points[0]);
    for(const xy of points.slice(1))ctx.lineTo(...xy);
    ctx.closePath();ctx.fill();
  };
  for (let y=0;y<tiles.length;y++) for(let x=0;x<tiles[y].length;x++){
    if(open(x,y)||![open(x+1,y),open(x-1,y),open(x,y+1),open(x,y-1)].some(Boolean))continue;
    const px=x*tile,py=y*tile,split=tile*(.35+noise(x,y,3)*.31);
    const inset=tile*(.13+noise(x,y,1)*.21);
    const left=[px-1,py+inset],top=[px+tile*.42,py+2],right=[px+tile+1,py+inset*.83];
    const bottom=[px+tile*.56,py+tile+2],seam=[px+split,py+tile*.67];
    face([left,top,right,seam],palette.shade+'bb');
    face([left,seam,bottom,[px,py+tile]],palette.edge);
    face([seam,right,[px+tile,py+tile],bottom],palette.light+'43');
    ctx.strokeStyle='#26243986';ctx.lineWidth=.8;
    ctx.beginPath();ctx.moveTo(...top);ctx.lineTo(...seam);ctx.lineTo(...bottom);ctx.stroke();
  }
}

function drawEasternCliff(ctx,map,tile) {
  const {tiles}=map,width=tiles[0].length;
  const face=24;
  for(let y=0;y<tiles.length;y++)for(let x=face;x<width;x++){
    if(tiles[y][x]!=='#')continue;
    const px=x*tile,py=y*tile;
    ctx.fillStyle=['#686270','#77707a','#807784'][Math.floor(noise(x,y)*3)];
    ctx.fillRect(px,py,tile,tile);
    ctx.fillStyle='#9c9295';
    ctx.beginPath();
    ctx.moveTo(px,py+tile*.22);ctx.lineTo(px+tile*.67,py);
    ctx.lineTo(px+tile,py+tile*.25);ctx.lineTo(px+tile*.32,py+tile*.43);
    ctx.fill();
    ctx.fillStyle='#554e60';
    ctx.beginPath();
    ctx.moveTo(px,py+tile*.82);ctx.lineTo(px+tile*.43,py+tile*.52);
    ctx.lineTo(px+tile,py+tile*.69);ctx.lineTo(px+tile,py+tile);
    ctx.lineTo(px,py+tile);ctx.fill();
  }
  // A recessed, walkable aperture. The dark floor continues off-map to
  // the tunnel, with solid cliff cells visible on both sides.
  const shade=ctx.createLinearGradient(face*tile,0,width*tile,0);
  shade.addColorStop(0,'#33293900');
  shade.addColorStop(.35,'#33293983');
  shade.addColorStop(1,'#241d2ee8');
  ctx.fillStyle=shade;
  ctx.fillRect(face*tile,tile*8,(width-face)*tile,3*tile);
}

export function drawModeDZone(ctx,map,tile,{cavern=false,cleansed=false}={}) {
  const {tiles}=map,width=tiles[0].length*tile,height=tiles.length*tile;
  const cavePalette=map.caveLayout?naturalCave:map.corruption>.45&&!cleansed?corrupted:cave;
  const palette=cavern?cavePalette:map.rocky?foothills:forest;
  const {fill,rim}=floorMask(tiles,tile);
  for(const door of map.doors){
    if(cavern)continue; // Cavern openings are already built out of real doorway tiles.
    if(door.x===0||door.x===tiles[0].length-1){
      fill.rect((door.x===0?0:door.x)*tile,(door.y-.52)*tile,tile,2.04*tile);
    }else if(door.y===0||door.y===tiles.length-1){
      fill.rect((door.x-.52)*tile,door.y*tile,2.04*tile,tile);
    }
  }
  ctx.fillStyle=palette.edge;
  ctx.fillRect(0,0,width,height);
  if (cavern) {
    // The outer strokes add thickness on the blocked side of the boundary.
    stroke(ctx,rim,'#393347',tile*.74);
    caveLedges(ctx,tiles,tile,palette);
    stroke(ctx,rim,palette.shade,tile*.21);
  } else {
    surface(ctx,tiles,tile,palette);
  }
  ctx.save();
  ctx.clip(fill);
  fillField(ctx,width,height,palette);
  if(!cavern) {
    const join=(end)=>{
      const [x,y]=end;
      if(!map.doors.some(door=>door.x===x&&door.y===y))return end;
      return [x===0?x-2:x===tiles[0].length-1?x+2:x,y===0?y-2:y===tiles.length-1?y+2:y];
    };
    const road=lines(ctx,map.roads.map(points=>[join(points[0]),...points.slice(1,-1),join(points.at(-1))]),tile);
    stroke(ctx,road,map.rocky?'#dac8aa':'#9ab55e',tile*3.65);
    stroke(ctx,road,map.rocky?'#d4bf9d':'#d9c581',tile*2.88);
    stroke(ctx,road,map.rocky?'#decba9':'#e2ce93',tile*2.43);
  }
  surface(ctx,tiles,tile,palette);
  if(cavern) {
    stroke(ctx,rim,'#30273e55',5);
    if(!cleansed&&map.corruption>.15){
      for(let y=0;y<tiles.length;y++) for(let x=0;x<tiles[y].length;x++){
        if(tiles[y][x]!=='#'&&noise(x,y,6)<map.corruption*.15) {
          const px=(x+.5)*tile,py=(y+.68)*tile;
          ctx.beginPath();
          ctx.moveTo(px-13,py+1);ctx.quadraticCurveTo(px-5,py-7,px+2,py-3);
          ctx.quadraticCurveTo(px+9,py+1,px+14,py-6);
          ctx.strokeStyle='#46265565';ctx.lineWidth=2;ctx.stroke();
        }
      }
    }
  } else {
    stroke(ctx,rim,palette.shade+'54',2);
  }
  ctx.restore();
  if(map.rocky)drawEasternCliff(ctx,map,tile);
  if(map.pond){
    const {x,y,rx,ry}=map.pond;
    ellipse(ctx,x*tile,y*tile,(rx+.22)*tile,(ry+.16)*tile,'#847b59');
    ellipse(ctx,x*tile,y*tile,rx*tile,ry*tile,'#659b94');
    ellipse(ctx,x*tile,(y-.13)*tile,rx*.83*tile,ry*.73*tile,'#8bb9a6');
    for(const [dx,dy] of [[-1.5,.4],[.2,-.53],[1.48,.59]]){
      ctx.beginPath();
      ctx.moveTo((x+dx)*tile,(y+dy)*tile);
      ctx.quadraticCurveTo((x+dx+.3)*tile,(y+dy+.14)*tile,(x+dx+.62)*tile,(y+dy)*tile);
      ctx.strokeStyle='#d3e7c2';ctx.lineWidth=1.2;ctx.stroke();
    }
  }

}

function paintLegacyBrook(ctx,tiles,tile,width,height) {
  const bank=new Path2D();
  const edge=y=>{
    let east=8;
    while(tiles[y][east]==='~') east++;
    return east*tile;
  };
  bank.moveTo(8*tile,0);bank.lineTo(8*tile,height);
  bank.lineTo(edge(30),height);
  for(let y=30;y>0;y--) {
    bank.quadraticCurveTo(edge(y),(y+.5)*tile,(edge(y)+edge(y-1))*.5,y*tile);
  }
  bank.lineTo(edge(1),0);
  bank.closePath();
  stroke(ctx,bank,'#718b49',14);
  stroke(ctx,bank,'#beb27b',9);
  stroke(ctx,bank,'#acc5a1',3);
  ctx.save();
  ctx.clip(bank);
  const water=ctx.createLinearGradient(8*tile,0,15*tile,0);
  water.addColorStop(0,'#408d97');
  water.addColorStop(.52,'#4facad');
  water.addColorStop(1,'#62b6ac');
  ctx.fillStyle=water;ctx.fillRect(0,0,width,height);
  for(let y=0;y<tiles.length;y++) for(let x=8;x<16;x++){
    if(noise(x,y,3)>.42)continue;
    const px=(x+.15+noise(x,y)*.65)*tile,py=(y+.35)*tile;
    ctx.beginPath();
    ctx.moveTo(px-6,py);ctx.quadraticCurveTo(px,py+3,px+7,py);
    ctx.lineWidth=.85;ctx.strokeStyle='#c2e5d190';ctx.stroke();
  }
  ctx.restore();
}

const brookContours=new WeakMap();

// The banks derive from the water cells. Bends soften the painted edge
// within a fraction of a cell without moving the crossing or walk mask.
export function chapter1Brook(tiles,tile) {
  let cached=brookContours.get(tiles);
  if(cached)return cached;
  const bands=tiles.map((row,y)=>{
    const wet=tiles[Math.max(1,Math.min(y,tiles.length-2))];
    const west=wet.indexOf('~'),east=wet.lastIndexOf('~')+1;
    return [west+.17*Math.sin(y*.43)+.065*Math.sin(y*1.09),
      east+.14*Math.sin(y*.65+.8)+.055*Math.sin(y*1.47)];
  });
  const path=new Path2D();
  function trace(side,indices){
    const first=indices[0],last=indices.at(-1),step=first<last?1:-1;
    path.lineTo(bands[first][side]*tile,(first+.5-step)*tile);
    for(const row of indices){
      const next=row+step;
      if(!bands[next])continue;
      path.quadraticCurveTo(bands[row][side]*tile,(row+.5)*tile,
        (bands[row][side]+bands[next][side])*tile*.5,(row+.5+step*.5)*tile);
    }
    path.quadraticCurveTo(bands[last][side]*tile,(last+.5)*tile,
      bands[last][side]*tile,(last+.5+step)*tile);
  }
  path.moveTo(bands[0][0]*tile,-tile*.5);
  trace(0,[...bands.keys()]);
  trace(1,[...bands.keys()].reverse());
  path.closePath();
  cached={path,bands};
  brookContours.set(tiles,cached);
  return cached;
}

function paintChapter1Brook(ctx,map,tile,width,height) {
  const {path,bands}=chapter1Brook(map.tiles,tile);
  stroke(ctx,path,'#758d4d',tile*.68);
  stroke(ctx,path,'#a1a168',tile*.48);
  stroke(ctx,path,'#bead7a',tile*.28);
  ctx.save();
  ctx.clip(path);
  const wash=ctx.createLinearGradient(8*tile,0,14*tile,height*.11);
  wash.addColorStop(0,'#589b99');
  wash.addColorStop(.25,'#3e8790');
  wash.addColorStop(.61,'#4c9c9f');
  wash.addColorStop(1,'#61a8a1');
  ctx.fillStyle=wash;
  ctx.fillRect(0,0,width,height);
  stroke(ctx,path,'#8bb9a465',tile*.39);
  stroke(ctx,path,'#c4c99b87',tile*.11);
  for(let y=2;y<bands.length-2;y++){
    const [west,east]=bands[y];
    if(y%3===0)ellipse(ctx,(west+(east-west)*.37)*tile,(y+.52)*tile,tile*.35,tile*.06,'#a0c8b332',.15);
    if(y%5===0)ellipse(ctx,(west+(east-west)*.71)*tile,(y+.16)*tile,tile*.29,tile*.04,'#b8dbc735',-.08);
  }
  ctx.restore();

  // Small, static grass clusters soften the dry side of the bank.
  for(const [index,[left,right]] of bands.entries()){
    if(index<2||index>bands.length-3||index%3!==1)continue;
    const side=index%2?-1:1,bank=side<0?left:right;
    const x=(bank+side*(.30+noise(index,3)*.18))*tile,y=(index+.38)*tile;
    ellipse(ctx,x,y,tile*.19,tile*.078,'#5e783a61');
    ctx.strokeStyle='#5e7c48';
    ctx.lineWidth=1.1;
    ctx.beginPath();
    ctx.moveTo(x-2,y);ctx.quadraticCurveTo(x-2,y-4,x-4,y-6);
    ctx.moveTo(x,y);ctx.quadraticCurveTo(x+1,y-5,x+2,y-7);
    ctx.moveTo(x+2,y);ctx.quadraticCurveTo(x+3,y-3,x+5,y-4);
    ctx.stroke();
  }
}

export function drawModeDVillage(ctx,map,tile) {
  const {tiles}=map,width=tiles[0].length*tile,height=tiles.length*tile;
  fillField(ctx,width,height,grass);
  surface(ctx,tiles,tile,grass);
  if(map.redesignVillage)paintChapter1Brook(ctx,map,tile,width,height);
  else paintLegacyBrook(ctx,tiles,tile,width,height);
  const streets=lines(ctx,[
    [[14.7,14.88],[20,14.95],[27,15.12],[38,14.99],...(map.redesignVillage?
      [[44.5,14.8],[46.5,14.5],[49,14.5]]:[[50,14.76]])],
    [[20.5,7.42],[20.25,10.1],[19.88,13.2],[20,15],[19.95,18.65]],
    [[map.redesignVillage?37.22:37.5,7.42],[map.redesignVillage?37:37.18,10.5],
      [36.8,13.3],[37,15],[39.1,18.8]],
  ],tile,0);
  stroke(ctx,streets,'#a3ad60',tile*2.14);
  stroke(ctx,streets,'#d6bc83',tile*1.92);
  stroke(ctx,streets,'#e5cb94',tile*1.66);
  // The masonry is centered on the well and stays clear of doorways.
  ellipse(ctx,29.05*tile,15*tile,3.85*tile,3.14*tile,'#aca77b');
  ellipse(ctx,29.05*tile,14.97*tile,3.69*tile,2.99*tile,'#d8c5a1');
  ctx.save();
  ctx.beginPath();ctx.ellipse(29.05*tile,14.97*tile,3.69*tile,2.99*tile,0,0,Math.PI*2);ctx.clip();
  for(let row=11;row<19;row++) for(let col=24;col<34;col++) {
    const x=(col+(row%2)*.45)*tile,y=(row+.19)*tile;
    ctx.fillStyle=['#e2d0ad','#cbb995','#d9c6a4'][Math.floor(noise(col,row)*3)];
    ctx.beginPath();ctx.roundRect(x+1,y, tile-2,tile-3,3);ctx.fill();
  }
  ctx.restore();
}

export function drawModeDInterior(ctx,map,tile,redesigned=false) {
  const w=map.tiles[0].length*tile,h=map.tiles.length*tile;
  ctx.fillStyle='#443127';ctx.fillRect(0,0,w,h);
  const floor=ctx.createLinearGradient(0,0,0,h);
  floor.addColorStop(0,'#c58d50');floor.addColorStop(.67,'#e4b674');floor.addColorStop(1,'#c69559');
  ctx.fillStyle=floor;ctx.fillRect(.35*tile,.6*tile,w-.7*tile,h-.9*tile);
  ctx.save();
  ctx.beginPath();ctx.rect(.35*tile,.6*tile,w-.7*tile,h-.9*tile);ctx.clip();
  for(let y=1;y<h/(tile*.47);y++){
    const py=y*tile*.47;
    ctx.strokeStyle='#8e5d3d90';ctx.lineWidth=.85;
    ctx.beginPath();ctx.moveTo(0,py);ctx.lineTo(w,py);ctx.stroke();
    for(let x=(y%3)*.53*tile;x<w;x+=2.15*tile){
      ctx.fillStyle=noise(x,y)>.53?'#fff1af18':'#984c2113';
      ctx.fillRect(x,py,2.15*tile-1,tile*.47);
      ctx.fillStyle='#9e704486';ctx.fillRect(x,py,.74,tile*.47);
    }
  }
  ctx.restore();
  const plaster=ctx.createLinearGradient(0,0,0,tile);
  plaster.addColorStop(0,'#f5d69e');plaster.addColorStop(1,'#d3a26b');
  ctx.fillStyle=plaster;ctx.fillRect(.24*tile,.18*tile,w-.48*tile,.71*tile);
  ctx.fillStyle='#815537';ctx.fillRect(0,0,w,tile*.19);
  ctx.fillRect(0,tile*.84,w,tile*.16);
  ctx.fillRect(0,0,tile*.34,h);
  ctx.fillRect(w-tile*.34,0,tile*.34,h);
  if(redesigned){
    const door=map.doors[0].x*tile;
    const sill=h-tile*.28,lip=tile*.09;
    ctx.fillRect(0,sill,door+lip,tile*.28);
    ctx.fillRect(door+tile-lip,sill,w-door-tile+lip,tile*.28);
    ctx.fillStyle='#ac7c4e';
    ctx.fillRect(door+lip,sill,tile-2*lip,tile*.28);
    ctx.fillStyle='#d3a872';
    ctx.fillRect(door+lip,sill,tile-2*lip,tile*.07);
    ctx.fillStyle='#815537';
  }else ctx.fillRect(0,h-tile*.28,w,tile*.28);
  for(let x=3;x<w/tile-1;x+=3) {
    ctx.fillRect((x-.09)*tile,0,tile*.18,tile*.91);
    ctx.fillStyle='#b17a4c';ctx.fillRect(x*tile,.18*tile,tile*.06,tile*.68);
    ctx.fillStyle='#815537';
  }
  for (const x of (w===15*tile?[1.78,7.1]:[4.1,8.18])) {
    const left=x*tile,top=.23*tile,win=tile*.75;
    ctx.fillStyle='#503e31';
    ctx.beginPath();ctx.roundRect(left,top,win,tile*.54,2);ctx.fill();
    ctx.fillStyle='#95c2b2';ctx.fillRect(left+2,top+2,win-4,tile*.54-4);
    ctx.fillStyle='#d3e2ac';ctx.fillRect(left+3,top+3,win-6,3);
    ctx.fillStyle='#76513a';ctx.fillRect(left+win*.48,top,1.5,tile*.54);
  }
  if (w===15*tile) {
    ctx.fillStyle='#76513a';ctx.fillRect(6.12*tile,.9*tile,.76*tile,2.05*tile);
    ctx.fillStyle='#b68256';ctx.fillRect(6.17*tile,.9*tile,.56*tile,1.94*tile);
  }
}
