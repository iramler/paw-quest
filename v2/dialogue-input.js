// A fresh tap must begin and end on the same eligible dialogue page.
// Advance on click, not pointerup, so the completed gesture cannot reach
// the field navigation adapter after the last dialogue page is dismissed.
export function bindDialogueInput(screen,button,readPage,advance,events=window){
  let press;
  const clear=()=>{press=null;};
  const control=e=>e.target.closest('button,a,input,select,textarea,[role=button],#dialogue-choices');
  const allowed=e=>screen.contains(e.target)&&(!control(e)||control(e)===button);
  const valid=e=>press&&readPage()===press.page&&allowed(e)&&
    Math.hypot(e.clientX-press.x,e.clientY-press.y)<=10;
  events.addEventListener('pointerdown',e=>{
    clear();
    const page=readPage();
    if(page&&e.isPrimary&&e.button===0&&allowed(e))
      press={page,id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,released:false};
  },true);
  events.addEventListener('pointermove',e=>{
    if(press&&e.pointerId===press.id&&!valid(e))clear();
  },true);
  events.addEventListener('pointerup',e=>{
    if(!valid(e)||e.pointerId!==press.id||!e.isPrimary||e.button!==0||
      e.timeStamp-press.time>=500){clear();return;}
    press.released=true;
  },true);
  events.addEventListener('pointercancel',clear,true);
  events.addEventListener('lostpointercapture',()=>{if(!press?.released)clear();},true);
  screen.addEventListener('pointerleave',()=>{if(!press?.released)clear();});
  events.addEventListener('blur',clear);
  screen.addEventListener('click',e=>{
    const native=e.target===button&&e.detail===0&&!e.pointerType;
    const accepted=readPage()&&allowed(e)&&
      (native||(valid(e)&&press.released&&e.button===0&&!events.getSelection()?.toString()));
    clear();
    if(!accepted)return;
    e.preventDefault();e.stopPropagation();
    advance();
  },true);
}
