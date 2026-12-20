// Only the development entry opts into these keys. Keep the Chapter 1
// payload schema for explicit import/export and isolate dev fixtures too.
export function namespace(developer) {
  return 'paw-quest.v2.'+(developer?'dev.':'');
}

export function observeViewport(canvas) {
  const root=document.documentElement;
  const coarse=matchMedia('(any-pointer: coarse)');
  function refresh(){
    const rect=canvas.getBoundingClientRect();
    if(!rect.width||!rect.height)return;
    const ratio=Math.min(devicePixelRatio||1,2,1800/Math.max(rect.width,rect.height));
    const width=Math.round(rect.width*ratio),height=Math.round(rect.height*ratio);
    if(canvas.width!==width||canvas.height!==height){
      canvas.width=width;
      canvas.height=height;
    }
    root.dataset.orientation=innerHeight>innerWidth?'portrait':'landscape';
    root.toggleAttribute('data-touch',coarse.matches||navigator.maxTouchPoints>0);
  }
  new ResizeObserver(refresh).observe(canvas);
  addEventListener('resize',refresh);
  coarse.addEventListener('change',refresh);
  refresh();
}

// Preserve the original field of view at 16:9. At narrower ratios, gain
// vertical tiles while keeping characters legible on a phone.
export function framing(canvas) {
  const aspect=canvas.width/canvas.height;
  const width=Math.max(9,Math.min(22,12*Math.sqrt(aspect)));
  return {width,height:width/aspect};
}

export function tileAt(rect,view,clientX,clientY) {
  if(!view||!rect.width||!rect.height)return;
  const u=(clientX-rect.left)/rect.width,v=(clientY-rect.top)/rect.height;
  if(u<0||v<0||u>=1||v>=1)return;
  return {x:Math.floor(view.x+u*view.width),y:Math.floor(view.y+v*view.height)};
}
