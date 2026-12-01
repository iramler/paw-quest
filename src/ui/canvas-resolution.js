export const logicalWidth=768;
export const logicalHeight=432;

export function canvasResolution(width,dpr) {
  // Retain a responsive 16:9 backing store, with a deliberate memory ceiling.
  const units=Math.round(Math.min(logicalWidth*2,Math.max(logicalWidth,width*Math.min(dpr||1,2)))/16);
  return {width:units*16,height:units*9};
}

export async function decodeImage(url) {
  const image=new Image();
  image.src=url;
  await image.decode();
  return image;
}
