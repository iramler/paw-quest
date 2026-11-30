import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {walkCell,lyraBattlePoses} from '../src/ui/lyra-art.js';
const manifest=JSON.parse(readFileSync(new URL('../assets/lyra/overworld/sprites.json',import.meta.url)));

test('Lyra’s approved three-pose walk uses frame 2 for idle',()=>{
  assert.deepEqual([0,150,300,450,600].map(ms=>walkCell(manifest,'right',ms)),[[0,3],[2,3],[1,3],[2,3],[0,3]]);
  assert.deepEqual(walkCell(manifest,'up',null),[2,1]);
});

test('battle poses follow Lyra’s resolved actions and hits only',()=>{
  assert.deepEqual(lyraBattlePoses([
    {type:'action',actor:'halo',skill:'halo_heal'},
    {type:'damage',actor:'lyra'},
    {type:'action',actor:'lyra',skill:'power_slash'},
    {type:'damage',actor:'enemy_0'},
    {type:'action',actor:'lyra',skill:'radiant_blade'},
  ]),['hurt','heavy','slash','raise','heavy','slash']);
});
