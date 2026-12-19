// Presentation policy only. No quality field is consumed by the spatial model.
export const QUALITY=Object.freeze({
 performance:Object.freeze({pack:'compact',maxDPR:1,maxPixels:900000,maxSide:1600,groundCache:10,shadowScale:.375}),
 balanced:Object.freeze({pack:'compact',maxDPR:1.15,maxPixels:1100000,maxSide:1920,groundCache:14,shadowScale:.5}),
 high:Object.freeze({pack:'high',maxDPR:1.5,maxPixels:1700000,maxSide:2200,groundCache:24,shadowScale:.5}),
});
export const validQuality=q=>Object.hasOwn(QUALITY,q)?q:'balanced';
export function backingSize(width,height,nativeDPR,quality){
 const p=QUALITY[validQuality(quality)];
 const w=Math.max(1,width),h=Math.max(1,height);
 const ratio=Math.min(nativeDPR||1,p.maxDPR,Math.sqrt(p.maxPixels/(w*h)),p.maxSide/w,p.maxSide/h);
 return {width:Math.max(1,Math.floor(w*ratio)),height:Math.max(1,Math.floor(h*ratio))};
}
export function partRect(part,origin,scale){
 const [x,y,w,h]=part.rect;
 return [origin.x+x*scale,origin.y+y*scale,w*scale,h*scale];
}
