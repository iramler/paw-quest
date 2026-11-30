// Shared mint-green recovery pulse, based on the approved Halo preview.
export function drawHealing(ctx, targets, progress, wave) {
  const radius=wave?36:16;
  ctx.save();
  ctx.globalAlpha=1-progress;
  for (const {x,y} of targets) {
    ctx.fillStyle=wave?'#aaffbd55':'#aaffbd22';
    ctx.beginPath();
    ctx.arc(x,y,radius,0,Math.PI*2);
    ctx.fill();
    ctx.fillStyle='#baffc8';
    for (let i=0;i<(wave?12:3);i++) {
      const angle=i*2.399+progress*2;
      const distance=radius*(.35+.65*((i*7%11)/10));
      const px=x+Math.cos(angle)*distance,py=y+Math.sin(angle)*distance-progress*12;
      ctx.fillRect(px-1,py-3,2,6);
      ctx.fillRect(px-3,py-1,6,2);
    }
  }
  if (wave&&targets.length) {
    const center=targets.reduce((point,target)=>({x:point.x+target.x/targets.length,y:point.y+target.y/targets.length}),{x:0,y:0});
    ctx.strokeStyle='#8cf5b5';
    ctx.lineWidth=3;
    ctx.beginPath();
    ctx.ellipse(center.x,center.y,30+progress*125,20+progress*90,0,0,Math.PI*2);
    ctx.stroke();
  }
  ctx.restore();
}
