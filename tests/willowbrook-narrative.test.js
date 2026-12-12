import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scripts} from '../src/data/willowbrook-dialogue.js';
import {renderDialogueText} from '../src/ui/dialogue.js';
import {enhancementFrame,enhancementDuration} from '../src/ui/stat-enhancement-art.js';

test('runtime narration and spoken dialogue match the approved sequence',()=>{
  const doc=readFileSync(new URL('../design/dialogue/chapter-1.md',import.meta.url),'utf8');
  const authorNotes=new Map([
    ["INT. LYRA'S HOUSE — MORNING. Fade in from black. Gentle morning music; birds chirp. Lyra wakes, climbs out of bed, and stretches.",
      'Lyra wakes, climbs out of bed, and stretches.'],
    ['Mirror briefly sparkles. Player control begins. New game only; parents optional; exit immediately accessible.',
      'The mirror briefly sparkles.'],
    ['Bush rustles; interaction indicator appears; objective investigate bush.','The bush rustles.'],
    ['Halo moves beside Lyra. Fanfare.','Halo moves beside Lyra.'],
  ]);
  const source=doc.split('## Scene 01')[1].split('## Approved narrative presentation')[0];
  const approved=source.split('\n').flatMap(line=>{
    const narrator=/^\*([^*]+)\*$/.exec(line);
    if(narrator)return [[true,authorNotes.get(narrator[1])??narrator[1]]];
    const spoken=/^\*\*[^*]+:\*\* (.+)$/.exec(line);
    return spoken ? [[false,spoken[1]]] : [];
  });
  const implemented=Object.entries(scripts).filter(([name])=>!['hazelRepeat','foxStraighten'].includes(name))
    .flatMap(([,pages])=>pages.map(([speaker,text])=>[speaker===null,text]));
  assert.deepEqual(implemented,approved);
});

test('narration uses semantic italics, then spoken dialogue reuses the same box',()=>{
  const spans=[];
  const box={
    ownerDocument:{createElement:tag=>({tag})},
    set textContent(text){this.text=text;spans.length=0;},
    append(child){spans.push(child);},
  };
  renderDialogueText(box,scripts.wake[0]);
  assert.deepEqual(spans,[{tag:'em',textContent:'Lyra wakes, climbs out of bed, and stretches.'}]);
  renderDialogueText(box,scripts.wake[1]);
  assert.equal(box.text,"I wonder what adventures I'll have today!");
  assert.equal(spans.length,0);
  assert.equal(box.hidden,false);
});

test('stat enhancement holds the item through dialogue and fades before the cue and award',()=>{
  const lines=scripts.heartstone;
  const at=(phase,elapsed)=>enhancementFrame({
    lines,page:lines.findIndex(line=>line[2]==='upgrade:heartstone:'+phase),
  },elapsed,false);
  assert.equal(at('present',300).giver,'elder');
  assert.equal(at('receive',300).recipient,'lyra');
  assert.equal(at('dissolve',0).progress,0);
  assert.equal(at('dissolve',enhancementDuration('dissolve',false)/2).progress,.5);
  assert.equal(at('dissolve',1400).progress,1);
  assert.equal(at('celebrate',0),null);
  assert.equal(at('award',0),null);
  assert.ok(enhancementDuration('dissolve',true)<enhancementDuration('dissolve',false));
});
