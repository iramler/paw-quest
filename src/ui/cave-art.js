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
