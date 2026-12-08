import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gauntArtUrl,gauntBattlePoses,gauntBattlePose} from '../src/ui/gaunt-art.js';
import {enemySprite} from '../src/ui/enemy-art.js';
import {characterPortrait} from '../src/ui/character-portrait.js';
import {stageFinale} from '../src/ui/chapter-finale-art.js';
import {caveMaps} from '../src/data/gaunt-cave.js';

test('Angel sheets match Halo’s frame geometry and have their own production art and UI sprite',()=>{
  for(const path of ['overworld/overworld_walk.png','overworld/portrait.png','battle/battle.png']){
    const image=id=>readFileSync(new URL('../assets/'+id+'/'+path,import.meta.url));
    const angel=image('angel'), halo=image('halo');
    assert.deepEqual(angel.subarray(16,26),halo.subarray(16,26));
    assert.equal(angel[25],6);
    assert.notDeepEqual(angel,halo);
  }
  assert.equal(enemySprite('angel'),characterPortrait('angel'));
});

test('Gaunt separates corruption, action poses, collapse and purification',()=>{
  const actor={id:'enemy_0'},action=skill=>({actor:actor.id,skill});
  for(const [skill,pose] of [['attack','attack'],['heal','drain'],['wing_buffet','buffet']]){
    assert.equal(gauntBattlePose(actor,action(skill)),pose);
  }
  assert.equal(gauntBattlePose(actor,null),'idle');
  assert.equal(gauntBattlePose(actor,null,{sceneCue:'gaunt-stirs'}),'frantic');
  assert.equal(gauntBattlePose(actor,null,{hurt:true}),'hurt');
  assert.equal(gauntBattlePose({...actor,collapsed:true},null),'collapsed');
  assert.equal(gauntBattlePose({...actor,collapsed:true,purified:true},null),'purified');
  for(const path of [...gauntBattlePoses.map(pose=>gauntArtUrl('battle',pose)),characterPortrait('gaunt'),
    characterPortrait('gaunt',{purified:true})]){
    const header=readFileSync(new URL(path)).toString('ascii',8,12);
    assert.equal(header,'WEBP');
  }
});

test('exploration staging changes Gaunt’s artwork on the existing purification cue',()=>{
  const map=caveMaps.gaunt_room;
  for(const state of [{},{dialogue:{lines:[[null,'','gaunt-cleansed']],page:0,next:'purification'}},{radiantUnlocked:true}]){
    const cast=[];
    stageFinale(map,state,cast,null,1);
    assert.equal(cast.find(actor=>actor.id==='gaunt').cleared,Boolean(state.dialogue||state.radiantUnlocked));
    assert.equal(cast.some(actor=>actor.id==='angel'),!state.radiantUnlocked);
  }
});
