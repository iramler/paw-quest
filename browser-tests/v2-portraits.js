// Controlled real dialogue markup and styles, without playing through Chapter 1.
// Use the production portrait resolver/decoder, not substitute test graphics.
export async function portraitGeometry(page,viewport){
  await page.setViewportSize(viewport);
  await page.route('**/src/ui/willowbrook.js',route=>route.fulfill({contentType:'text/javascript',body:''}));
  await page.goto('/v2/');
  return page.evaluate(async()=>{
    const {dialoguePortraitSets}=await import('/src/data/dialogue-portraits.js');
    const {createDialoguePortrait}=await import('/src/ui/dialogue-portrait.js');
    const byId=id=>document.getElementById(id);
    document.querySelector('main').dataset.touchControls=matchMedia('(pointer:coarse)').matches?'visible':'hidden';
    byId('panel').hidden=true;
    byId('dialogue').hidden=false;
    const slot=byId('portrait'),show=createDialoguePortrait(slot);
    byId('speaker').textContent='Lyra';
    byId('line').textContent='What a lovely day!';
    const rect=el=>{const {x,y,width,height}=el.getBoundingClientRect();return {x,y,width,height};};
    const anchor=rect(byId('next'));
    const results=[];
    for(const [character,{expressions,fallback}] of Object.entries(dialoguePortraitSets)){
      for(const expression of expressions){
        byId('speaker').textContent=character;
        byId('line').textContent=expression===fallback?'A longer dialogue message. '.repeat(25):'What a lovely day!';
        await show([character,'',null,{expression}]);
        const img=slot.querySelector('img');
        await img.decode();
        const bounds=rect(img),style=getComputedStyle(img);
        const scale=Math.min(bounds.width/img.naturalWidth,bounds.height/img.naturalHeight);
        const visibleWidth=img.naturalWidth*scale,visibleHeight=img.naturalHeight*scale;
        const artwork={x:bounds.x+(bounds.width-visibleWidth)/2,y:bounds.y+(bounds.height-visibleHeight)/2,width:visibleWidth,height:visibleHeight};
        const boxClips=box=>artwork.x<box.x-1||artwork.y<box.y-1||artwork.x+artwork.width>box.x+box.width+1||artwork.y+artwork.height>box.y+box.height+1;
        // Ensure the actual contained artwork fits the slot AND every clipping
        // ancestor (not just the potentially oversized image element).
        const clipped=[];
        for(let parent=img.parentElement;parent;parent=parent.parentElement){
          const css=getComputedStyle(parent);
          if((parent===slot||/(hidden|clip|auto|scroll)/.test(css.overflow))&&boxClips(rect(parent)))clipped.push(parent.id||parent.tagName);
        }
        results.push({character,expression,fallback:expression===fallback,fit:style.objectFit,clipped,
          bounds,slot:rect(slot),dialogue:rect(byId('dialogue')),next:rect(byId('next')),anchor,
          decoded:img.naturalWidth>0&&img.naturalHeight>0});
      }
    }
    return results;
  });
}

import {expect} from '@playwright/test';
export function assertPortraits(results){
  expect(results.filter(r=>r.fit!=='contain'||r.clipped.length||!r.decoded)).toEqual([]);
  for(const r of results){
    expect(Math.abs(r.next.x-r.anchor.x),r.character+' '+r.expression).toBeLessThanOrEqual(1);
    expect(Math.abs(r.next.y-r.anchor.y),r.character+' '+r.expression).toBeLessThanOrEqual(1);
  }
  expect(new Set(results.map(r=>r.character)).size).toBe(9);
  expect(results.length).toBe(57);
}
