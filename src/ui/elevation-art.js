import {elevationAt,elevationEdge} from '../engine/elevation.js';

const rampCache=new WeakMap();

// Keep the look of the same top-down camera. Height is shown through a
// shallow projected lift, face hatching and a continuous slope profile.
export function elevationLift(map,x,y) {
  if(!map.elevations)return 0;
  let ramps=rampCache.get(map.elevations);
  if(!ramps){
    ramps=new Map();
    for(const {a,b,visual_ramp_tiles:tiles} of map.slopes??[]){
      if(!tiles||tiles.length<2)continue;
      const levels=[elevationAt(map,...a),elevationAt(map,...b)];
      const distance=([x,y])=>Math.abs(tiles[0][0]-x)+Math.abs(tiles[0][1]-y);
      if(distance(b)<distance(a))levels.reverse();
      for(const [index,[x,y]] of tiles.entries()){
        ramps.set(x+','+y,levels[0]+(levels[1]-levels[0])*index/(tiles.length-1));
      }
    }
    rampCache.set(map.elevations,ramps);
  }
  return (ramps.get(x+','+y)??elevationAt(map,x,y))*.19;
}

export function drawElevationGround(ctx,map,tile) {
  if(!map.elevations)return;
  for(const [y,row] of map.elevations.entries())for(const [x,level] of row.entries()){
    if(!Number.isInteger(level))continue;
    const terrain=map.terrain[y][x];
    if(terrain!=='#'){
      ctx.fillStyle=level===2?'#d9ca963a':level===1?'#a6a59926':'#34493a24';
      if(terrain!=='p'&&terrain!=='s')ctx.fillRect(x*tile,y*tile,tile,tile);
    }
    const point={x,y};
    for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
      const neighbor=map.elevations[y+dy]?.[x+dx];
      if(!Number.isInteger(neighbor)||neighbor>=level||elevationEdge(map,point,{x:x+dx,y:y+dy}))continue;
      const left=(x+(dx===1||dy!==0?0:.02))*tile, top=y*tile;
      if(dx){
        const edge=left+(dx===1?tile:0);
        ctx.fillStyle='#544d43';ctx.fillRect(edge-tile*.14,top,tile*.24,tile);
        ctx.fillStyle='#a69b7b';ctx.fillRect(edge-tile*.16,top,tile*.07,tile);
        ctx.fillStyle='#756a5d';ctx.fillRect(edge-tile*.02,top+tile*.42,tile*.085,tile*.48);
      }else{
        const edge=top+(dy===1?tile:0);
        ctx.fillStyle='#504a43';ctx.fillRect(left,edge-tile*.12,tile,tile*.23);
        ctx.fillStyle='#aa9d80';ctx.fillRect(left,edge-tile*.16,tile,tile*.09);
        ctx.fillStyle='#756a5d';ctx.fillRect(left+tile*.27,edge-tile*.01,tile*.61,tile*.08);
      }
    }
  }
  for(const {visual_ramp_tiles:tiles=[]} of map.slopes??[])for(const [x,y] of tiles){
    ctx.strokeStyle='#8b765057';
    ctx.lineWidth=tile*.056;
    ctx.beginPath();
    ctx.moveTo((x+.34)*tile,(y+.19)*tile);
    ctx.quadraticCurveTo((x+.61)*tile,(y+.5)*tile,(x+.34)*tile,(y+.83)*tile);
    ctx.stroke();
  }
}

export function drawElevationDiagnostics(ctx,map,tile) {
  if(!map.elevations)return;
  ctx.save();
  ctx.font='bold 7px sans-serif';
  for(const [y,row] of map.elevations.entries())for(const [x,level] of row.entries()){
    if(!Number.isInteger(level)||map.terrain[y][x]==='#')continue;
    ctx.fillStyle=['#a9eebd','#eaffba','#f5e1ac'][level]??'#e2eaff';
    ctx.fillText(level,(x+.13)*tile,(y+.24)*tile);
  }
  ctx.restore();
}
