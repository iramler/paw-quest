import {test} from 'node:test';
import assert from 'node:assert/strict';
import {celebratoryDialoguePortrait,dialoguePortraitSets,resolveDialoguePortrait} from '../src/data/dialogue-portraits.js';

test('party detail portraits resolve the complete approved expression sets',()=>{
  for(const id of ['lyra','halo','angel']){
    const set=dialoguePortraitSets[id];
    assert.equal(resolveDialoguePortrait([id]).expression,'neutral');
    assert.equal(new Set(set.expressions.map(expression=>
      resolveDialoguePortrait([id,,, {expression}]).url)).size,set.expressions.length);
    assert.match(celebratoryDialoguePortrait(id),new RegExp('/'+id+'/happy[.]png$'));
  }
  assert.match(celebratoryDialoguePortrait('buck'),/proud_approving[.]png$/);
  assert.equal(celebratoryDialoguePortrait('unillustrated'),undefined);
});

import {chapterOneJournal} from '../src/data/chapter1-journal.js';

test('journal discloses optional quests only after discovery and records completed stages',()=>{
  const village=chapterOneJournal({quest:'tipped'},'Investigate the bush.');
  assert.deepEqual(village.optional,[]);
  assert.deepEqual(village.completed,[]);
  assert.equal(village.active[0].title,'Investigate the rustling bush');
  const forest=chapterOneJournal({quest:'ready',woodland:{flags:['rangers','mary-spiritstone','beetle-nest-seen']}},'Find the cave.');
  assert.deepEqual(forest.optional.map(({id})=>id),['spiritstone','beetles']);
  assert.deepEqual(forest.completed.map(({id})=>id),['halo','rangers']);
  const oldSave={quest:'ready',treasures:['spiritstone'],scriptedDefeats:['beetle_nest']};
  assert.deepEqual(chapterOneJournal(oldSave,'Find the rangers.').completed.map(({id})=>id),['halo','spiritstone','beetles']);
  const complete=chapterOneJournal({...oldSave,finale:'complete'},'Chapter 1 complete.');
  assert.deepEqual(complete.active,[]);
  assert.deepEqual(complete.completed.map(({id})=>id),['halo','rescue','escort','report','home','bedtime','spiritstone','beetles']);
});
