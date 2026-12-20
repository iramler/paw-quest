// Use the last painted camera rather than assuming a particular aspect ratio.
export async function point(page,x,y){
  return page.locator('#world').evaluate((canvas,{x,y})=>{
    const rect=canvas.getBoundingClientRect(),view=canvas.fieldView;
    const u=(x+.5-view.x)/view.width,v=(y+.5-view.y)/view.height;
    if(u<0||u>=1||v<0||v>=1)throw Error('Test tile outside current view');
    return [rect.left+u*rect.width,rect.top+v*rect.height];
  },{x,y});
}
