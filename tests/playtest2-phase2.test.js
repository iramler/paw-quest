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
