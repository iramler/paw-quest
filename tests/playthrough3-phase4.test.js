import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {data as baseData} from '../tools/simulate-trail.mjs';
import {dataForEdition} from '../src/data/game-editions.js';
import {removedGatheringBridgeTiles} from '../src/data/woodland-phase2-layouts.js';
import {phaseOneMaps,woodlandEdition} from '../src/data/woodland-phase1.js';
import {canStep,directions,walkable} from '../src/engine/exploration.js';
import {findTarget,interactVillage,parseSave,serializeSave} from '../src/engine/willowbrook.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';

const edition=woodlandEdition, data=dataForEdition(baseData,edition);
const load=raw=>parseSave(raw,data,{edition});
const at=(mapId,position)=>placeWoodlandPlaytest(woodlandPlaytestFixture(data,'entrance'),mapId,position);

test('the crossroads is continuous and the nearby rock, berries and signs stay interactive',()=>{
  const ground=phaseOneMaps.gathering_grounds;
  for(const [x,y] of [[13,7],[12,8],[13,8],[14,8],[12,9],[12,10]])assert.ok(walkable(ground,x,y));
  assert.ok(!walkable(ground,11,9));
  assert.equal(findTarget(at('gathering_grounds',[12,9,'left'])).id,'gathering-north-sign');
  const rock=at('woodland_entrance',[28,20,'up']);
  assert.equal(findTarget(rock).id,'sun-rock');
  assert.equal(interactVillage(rock,data).dialogue.woodlandScene.x,28);
  assert.equal(findTarget(at('woodland_entrance',[32,18,'down'])).id,'B02');
  assert.equal(interactVillage(at('rocky_foothills',[32,28,'up']),data).dialogue.lines[0][1],
    'No unannounced visitors.\n\n— Gaunt');
  for(const [x,y] of [[11,34],[11,35]])assert.equal(findTarget(at('gathering_grounds',[x,y,y===34?'left':'right'])).kind,'berry');
});

test('old western bridge saves land on dry connected ground and preserve unrelated state',()=>{
  const path=encodeURIComponent('before-pr114-northern-crossroads.json');
  const raw=readFileSync(new URL('./fixtures/'+path,import.meta.url),'utf8');
  const baseline=load(raw);
  assert.equal(baseline.regionalMapAcquired,true);
  const map=phaseOneMaps.gathering_grounds;
  const queue=[[13,1]], visited=new Set();
  for(const [x,y] of queue){
    if(visited.has(x+','+y))continue;
    visited.add(x+','+y);
    for(const [dx,dy] of Object.values(directions)){
      if(canStep(map,{x,y},x+dx,y+dy))queue.push([x+dx,y+dy]);
    }
  }
  for(const point of [...map.doors.map(({x,y})=>[x,y]),[5,22],[15,15],[16,16]])assert.ok(visited.has(String(point)),point.join(','));
  for(const [x,y] of removedGatheringBridgeTiles){
    assert.equal(map.terrain[y][x],'~');
    assert.ok(!walkable(map,x,y));
    const save=JSON.parse(raw);
    Object.assign(save.game,{x,y});
    const migrated=load(JSON.stringify(save));
    assert.ok(walkable(map,migrated.x,migrated.y));
    assert.ok(visited.has(migrated.x+','+migrated.y));
    assert.deepEqual(migrated.party,baseline.party);
    assert.deepEqual(migrated.checkpoint,baseline.checkpoint);
    assert.deepEqual(migrated.woodland,baseline.woodland);
    assert.deepEqual(load(serializeSave(migrated)),migrated);
  }
});

test('new scenery relocates older saves occupying its collision tile',()=>{
  for(const [id,x,y] of [['gathering_grounds',11,9],['woodland_entrance',28,19],
    ['gathering_grounds',10,34],['gathering_grounds',12,35]]){
    const source=at(id,[x,y,'down']);
    const restored=load(serializeSave(source));
    assert.equal(Math.abs(restored.x-x)+Math.abs(restored.y-y),1);
    assert.equal(restored.mapId,id);
  }
});
