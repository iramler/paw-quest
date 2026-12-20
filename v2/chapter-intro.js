// Continue only after a fresh, deliberate press and click on the introduction.
// Waiting for click keeps the entire pointer gesture on the overlay.
export function bindChapterIntro(overlay,button,eligible,advance){
  let press;
  const ready=()=>!overlay.hidden&&!button.hidden&&!button.disabled&&eligible();
  const moved=e=>Math.hypot(e.clientX-press.x,e.clientY-press.y)>10;
  overlay.addEventListener('pointerdown',e=>{
    press=null;
    if(ready()&&e.isPrimary&&e.button===0)press={id:e.pointerId,x:e.clientX,y:e.clientY,released:false};
  });
  overlay.addEventListener('pointermove',e=>{
    if(press&&e.pointerId===press.id&&moved(e))press=null;
  });
  overlay.addEventListener('pointerup',e=>{
    if(!press||e.pointerId!==press.id||moved(e)||!ready()){press=null;return;}
    const r=overlay.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom){press=null;return;}
    press.released=true;
  });
  overlay.addEventListener('pointercancel',()=>{press=null;});
  // Touch pointers leave/lose capture after release, before their click.
  for(const event of ['pointerleave','lostpointercapture'])overlay.addEventListener(event,()=>{if(!press?.released)press=null;});
  overlay.addEventListener('click',e=>{
    const valid=ready()&&((press?.released&&!moved(e)&&e.button===0)||
      (e.detail===0&&e.target===button&&!e.pointerType));
    press=null;
    if(!valid)return;
    e.preventDefault();e.stopPropagation();
    advance();
  });
}
