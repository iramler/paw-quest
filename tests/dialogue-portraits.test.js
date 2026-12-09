import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';
import {dialoguePortraitSets,resolveDialoguePortrait} from '../src/data/dialogue-portraits.js';
import {narrate,speak} from '../src/data/dialogue.js';
import {scripts} from '../src/data/willowbrook-dialogue.js';
import {finaleScenes} from '../src/data/chapter-finale.js';
import {createDialoguePortrait} from '../src/ui/dialogue-portrait.js';

test('every approved expression resolves to its own PNG at its supplied dimensions',()=>{
  const counts={lyra:10,halo:8,angel:8,gaunt_corrupted:3,gaunt_purified:4,elder:6,father:6,mother:6,buck:6};
  assert.deepEqual(Object.keys(dialoguePortraitSets),Object.keys(counts));
  const distinct=new Set();
  for(const [actor,count] of Object.entries(counts)){
    const assetRoot=new URL(`../assets/dialogue/${actor}/`,import.meta.url);
    const manifest=JSON.parse(readFileSync(new URL(`../assets/source-art/chapter-1-dialogue/${actor}/manifest.json`,import.meta.url)));
    assert.equal(manifest.portraits.length,count);
    assert.equal(dialoguePortraitSets[actor].fallback,manifest.default_expression??'neutral');
    const entries=manifest.portraits.map(({expression})=>expression).sort();
    assert.deepEqual([...dialoguePortraitSets[actor].expressions].sort(),entries);
    assert.deepEqual(readdirSync(assetRoot).sort(),entries.map(expression=>expression+'.png'));
    for(const {expression,size,width,height} of manifest.portraits){
      const portrait=resolveDialoguePortrait(speak(actor,'',expression));
      assert.equal(portrait.expression,expression);
      assert.equal(portrait.url,new URL(expression+'.png',assetRoot).href);
      distinct.add(portrait.url);
      const png=readFileSync(new URL(portrait.url));
      assert.equal(png.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
      assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],size??[width,height]);
    }
  }
  assert.equal(distinct.size,57);
});

test('fallbacks are per character and unillustrated pages reserve no image',()=>{
  for (const [actor,context,fallback] of [
    ['lyra',{},'neutral'],['gaunt',{},'defensive'],['gaunt',{purified:true},'neutral'],
  ]){
    const normal=resolveDialoguePortrait([actor,'Test'],context);
    assert.equal(normal.expression,fallback);
    assert.deepEqual(resolveDialoguePortrait(speak(actor,'Test','nonexistent'),context),normal);
  }
  for(const page of [['unknown','Wibble!'],['hazel','Hello!'],['','Choose.'],['notification','Saved.'],
      ['constructor','Unknown actor'],narrate('Lyra beams.')]){
    assert.equal(resolveDialoguePortrait(page),undefined);
  }
});

test('authored expressions are valid for their scenes and the captive stays unnamed until the reveal',()=>{
  for(const [scene,pages] of [...Object.entries(scripts),...Object.entries(finaleScenes)]){
    const context={purified:['purification','cleansed'].includes(scene)};
    for(const page of pages){
      const actor=page[3]?.character??page[0];
      const expression=page[3]?.expression;
      if(expression)assert.equal(resolveDialoguePortrait(page,context)?.expression,expression,scene);
      if(['halo','angel'].includes(actor)&&page[0]!==null)assert.match(page[1],/^(?:wibble[ !?.…]*)+$/i);
    }
  }
  const corrupted=resolveDialoguePortrait(finaleScenes.frantic[0]);
  const purified=resolveDialoguePortrait(finaleScenes.purification[0],{purified:true});
  assert.deepEqual([corrupted.character,corrupted.expression],['gaunt_corrupted','pained']);
  assert.deepEqual([purified.character,purified.expression],['gaunt_purified','confused']);
  assert.equal(resolveDialoguePortrait(finaleScenes.purification[1],{purified:true}).expression,'remorseful');
  assert.notEqual(corrupted.url,purified.url);
  const reveal=finaleScenes.purification.findIndex(([,text])=>text.includes('call you Angel?'));
  const before=[...finaleScenes.confrontation,...finaleScenes.forcedHealing,...finaleScenes.frantic,
    ...finaleScenes.awakening,...finaleScenes.purification.slice(0,reveal)];
  assert.ok(before.every(page=>resolveDialoguePortrait(page)?.character!=='angel'&&!/\bAngel\b/.test(page[1])));
  const action=finaleScenes.purification[reveal+1];
  assert.equal(action[0],null);
  assert.equal(action[2],'angel-joins');
  assert.notEqual(resolveDialoguePortrait(action).url,resolveDialoguePortrait(speak('halo','Wibble!','happy')).url);
});

test('portrait changes ignore stale image loads and a failed asset uses the same actor baseline',async t=>{
  const original=globalThis.Image;
  t.after(()=>{globalThis.Image=original;});
  const pending=new Map();
  globalThis.Image=class {
    decode(){return new Promise((resolve,reject)=>pending.set(this.src,{resolve,reject}));}
    cloneNode(){return {src:this.src};}
  };
  const slot={hidden:true,dataset:{},replaceChildren(image){this.art=image;}};
  const show=createDialoguePortrait(slot);
  const earlier=show(speak('lyra','Wait!','worried'));
  const later=show(speak('father','Waffles?','playful'));
  pending.get(resolveDialoguePortrait(speak('father','','playful')).url).resolve();
  await later;
  assert.match(slot.art.src,/father\/playful\.png$/);
  pending.get(resolveDialoguePortrait(speak('lyra','','worried')).url).resolve();
  await earlier;
  assert.match(slot.art.src,/father\/playful\.png$/);
  const differentExpression=show(speak('father','All right.','serious_firm'));
  assert.match(slot.art.src,/father\/playful\.png$/);
  pending.get(resolveDialoguePortrait(speak('father','','serious_firm')).url).reject();
  await Promise.resolve();
  await Promise.resolve();
  pending.get(resolveDialoguePortrait(['father','']).url).resolve();
  await differentExpression;
  assert.match(slot.art.src,/father\/neutral\.png$/);
  await show(narrate('Dad grins.'));
  assert.equal(slot.art,undefined);
  assert.equal(slot.hidden,true);
  assert.deepEqual(slot.dataset,{});
});
