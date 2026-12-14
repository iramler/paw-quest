// Normalized to a 100 × 100 pool. Slightly different positions suit the two
// shorelines, while the color and silhouette identify an available spring.
const glints = {
  hollow: [[24,55,3.6],[35,36,2.8],[50,51,4.4],[65,34,3.3],[75,56,3.5],[51,69,2.8]],
  cave: [[23,32,3.1],[38,43,3.7],[59,31,4.5],[73,53,3.4],[51,65,3.6],[61,80,2.7]],
};

export function paintSpringGlints(ctx, spring, now, reduced) {
  const points=glints[spring];
  ctx.save();
  ctx.strokeStyle='#b4e5d8';
  ctx.fillStyle='#fff3c9';
  for(const [i,[x,y,size]] of points.entries()){
    const phase=reduced?.64:(1+Math.sin(now/490+i*2.4))/2;
    const cy=y-(reduced?0:phase*4);
    const radius=size*(.81+phase*.23);
    ctx.globalAlpha=.29+phase*.29;
    ctx.lineWidth=1.1;
    ctx.beginPath();
    ctx.ellipse(x,y+2,radius*1.4,radius*.5,0,.20,Math.PI-.20);
    ctx.stroke();
    ctx.globalAlpha=.54+phase*.44;
    ctx.beginPath();
    ctx.moveTo(x,cy-radius*1.47);
    ctx.quadraticCurveTo(x+radius*.17,cy-radius*.22,x+radius,cy);
    ctx.quadraticCurveTo(x+radius*.15,cy+radius*.28,x,cy+radius*1.47);
    ctx.quadraticCurveTo(x-radius*.15,cy+radius*.28,x-radius,cy);
    ctx.quadraticCurveTo(x-radius*.17,cy-radius*.22,x,cy-radius*1.47);
    ctx.fill();
  }
  ctx.restore();
}

export function paintHollowSpring(ctx, tile, point, appearance, images, now, reduced) {
  const width=5.40*tile,height=3.25*tile;
  const left=(point.x+1.5)*tile-width/2,top=(point.y-.12)*tile;
  const dry=appearance==='spring-dry',active=appearance==='spring';
  ctx.save();
  if(appearance==='spring-used')ctx.filter='saturate(0.46) brightness(0.82)';
  ctx.drawImage(images[dry?'hollow-spring-dry':'hollow-spring'],left,top,width,height);
  ctx.filter='none';
  ctx.translate(left,top);
  ctx.scale(width/100,height/100);
  if(!dry){
    ctx.strokeStyle=active?'#abcfc3a8':'#a4aca881';
    ctx.lineWidth=1;
    for(const [i,[x,y,w]] of [[32,57,15],[55,41,14],[62,66,12],[38,74,9]].entries()){
      const lift=reduced?0:Math.sin(now/720+i)*1.7;
      ctx.beginPath();
      ctx.moveTo(x,y+lift);
      ctx.quadraticCurveTo(x+w/2,y+lift-2,x+w,y+lift);
      ctx.stroke();
    }
    if(active)paintSpringGlints(ctx,'hollow',now,reduced);
  }
  ctx.restore();
}
