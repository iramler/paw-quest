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
