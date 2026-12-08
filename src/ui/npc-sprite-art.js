export const npcSpriteUrl = id => new URL('../../assets/npc/'+id.replaceAll('-', '_')+'_walk.png', import.meta.url).href;

export function npcSpriteFrame(template, facing, elapsed = null) {
  const {directions, idleFrame, walkSequence, frameDurationMs, frameWidth, frameHeight} = template;
  const row = Math.max(0, directions.indexOf(facing));
  const column = elapsed === null ? idleFrame : walkSequence[Math.floor(elapsed/frameDurationMs)%walkSequence.length];
  return [column*frameWidth, row*frameHeight, frameWidth, frameHeight];
}

export function drawNpcSprite(ctx, image, template, {x, y, facing, moving, walkElapsed, tilt=0}, tile) {
  const [footX, footY] = template.foot;
  const {frameWidth, frameHeight} = template;
  const scale = template.scale*tile;
  const frame=npcSpriteFrame(template, facing, moving ? walkElapsed : null);
  const gx=(x+.5)*tile, gy=(y+.89)*tile;
  if(tilt){
    ctx.save();
    ctx.translate(gx,gy);
    ctx.rotate(tilt);
    ctx.drawImage(image,...frame,-footX*scale,-footY*scale,frameWidth*scale,frameHeight*scale);
    ctx.restore();
  }else ctx.drawImage(image,...frame,gx-footX*scale,gy-footY*scale,frameWidth*scale,frameHeight*scale);
}

export function styleNpcPortrait(element, id, template) {
  element.style.aspectRatio = template.frameWidth+'/'+template.frameHeight;
  element.style.backgroundImage = `url("${npcSpriteUrl(id)}")`;
  element.style.backgroundSize = `${template.columns*100}% ${template.directions.length*100}%`;
  element.style.backgroundPosition = `${100*template.idleFrame/(template.columns-1)}% ${100*template.directions.indexOf('down')/(template.directions.length-1)}%`;
}
