import {elevationAt,elevationEdge} from '../engine/elevation.js';

const rampCache=new WeakMap();

// Keep the look of the same top-down camera. Height is shown through a
// shallow projected lift, exposed rock faces and a continuous slope profile.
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

export function drawElevationGround(ctx,map,tile,cliff) {
  if(!map.elevations)return;
  const sides=[[1,0],[0,1],[-1,0],[0,-1]];
  const hasDrop=(x,y,dx,dy)=>{
    const level=map.elevations[y]?.[x],neighbor=map.elevations[y+dy]?.[x+dx];
    return Number.isInteger(level)&&Number.isInteger(neighbor)&&neighbor<level&&
      !elevationEdge(map,{x,y},{x:x+dx,y:y+dy});
  };
  for(const [y,row] of map.elevations.entries())for(const [x,level] of row.entries()){
    if(!Number.isInteger(level))continue;
    for(const [dx,dy] of sides){
      if(!hasDrop(x,y,dx,dy)||hasDrop(x-Math.abs(dy),y-Math.abs(dx),dx,dy))continue;
      let length=1;
      while(hasDrop(x+length*Math.abs(dy),y+length*Math.abs(dx),dx,dy))length++;
      const segments=Math.ceil(length/2.8),span=length/segments;
      ctx.save();
      ctx.translate((x+Math.max(0,dx))*tile,(y+Math.max(0,dy))*tile);
      if(dx)ctx.rotate(Math.PI/2);
      for(let i=0;i<segments;i++){
        const start=i*span*tile;
        ctx.drawImage(cliff,start,-tile*.21,span*tile+.03*tile,tile*(.38+.06*(i%2)));
      }
      ctx.restore();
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
