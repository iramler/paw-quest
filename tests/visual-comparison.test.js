import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {canvasResolution} from '../src/ui/canvas-resolution.js';
import {buildComparisonVisit} from '../src/ui/visual-comparison.js';
import {maps} from '../src/data/willowbrook.js';
import {walkable} from '../src/engine/exploration.js';
import {serializeSave,parseSave} from '../src/engine/willowbrook.js';

test('adaptive resolution keeps 16:9, handles DPR and caps canvas memory',()=>{
  assert.deepEqual(canvasResolution(500,1),{width:768,height:432});
  assert.deepEqual(canvasResolution(960,1),{width:960,height:540});
  assert.deepEqual(canvasResolution(600,3),{width:1200,height:675});
  assert.deepEqual(canvasResolution(1920,3),{width:1536,height:864});
});
test('the comparison visit uses real quest progression and stands on walkable tiles',()=>{
  const get=name=>JSON.parse(readFileSync(new URL('../src/data/'+name+'.json',import.meta.url))).records;
  const data={characters:get('characters'),balance:get('balance')};
  const visit=buildComparisonVisit(data);
  assert.equal(visit.quest,'ready');
  assert.equal(visit.opening.buckCleared,false);
  assert.equal(visit.opening.heartstone,true);
  assert.deepEqual(visit.party.map(hero=>hero.id),['lyra','halo']);
  for(const actor of [visit,...visit.followers])assert.ok(walkable(maps.village,actor.x,actor.y));
  assert.deepEqual(parseSave(serializeSave(visit),data),visit);
});
