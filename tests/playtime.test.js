import assert from 'node:assert/strict';
import test from 'node:test';
import {createPlaytimeClock,formatPlaytime,readPlaytime} from '../src/engine/playtime.js';
import {parseSave,serializeSave} from '../src/engine/willowbrook.js';
import {data,departedParty} from '../tools/simulate-trail.mjs';

function testClock() {
  let now=0;
  const clock=createPlaytimeClock({now:()=>now});
  return {clock,move(ms){now+=ms;}};
}

test('active time runs across modes and ignores title, hidden, and frozen intervals',()=>{
  const {clock,move}=testClock();
  move(10_000);
  assert.equal(clock.elapsed(),0);
  clock.setActive(true);
  move(701.5);
  clock.tick();
  move(400.5);
  clock.setActive(false);
  move(8000);
  assert.equal(clock.elapsed(),1102);
  clock.setActive(true);
  move(500_000); // Simulate sleep without a visibility event.
  clock.tick();
  move(398);
  assert.equal(clock.elapsed(),1500);
});

test('reads, export, load, and completion never add the same elapsed time twice',()=>{
  const {clock,move}=testClock();
  clock.setActive(true);
  move(1100);
  assert.equal(clock.complete(1),1100);
  move(100);
  const snapshot=clock.snapshot();
  assert.deepEqual(clock.snapshot(),snapshot);
  assert.deepEqual(snapshot,{totalMs:1200,completedChapters:{1:1100}});
  const state={...departedParty(42,'normal'),playtime:snapshot};
  const exported=serializeSave(state);
  move(900);
  clock.load(parseSave(exported,data).playtime);
  clock.load(parseSave(exported,data).playtime);
  assert.equal(clock.elapsed(),1200);
  move(700);
  assert.equal(clock.complete(1),1100);
  assert.equal(clock.complete(2),1900);
  assert.deepEqual(clock.snapshot(),{totalMs:1900,completedChapters:{1:1100,2:1900}});
});

test('legacy saves begin at zero and large playtimes use unbounded hour digits',()=>{
  const legacy=departedParty(42,'normal');
  delete legacy.playtime;
  assert.deepEqual(parseSave(serializeSave(legacy),data).playtime,{totalMs:0,completedChapters:{}});
  assert.equal(formatPlaytime(0),'00:00:00');
  assert.equal(formatPlaytime(3661123),'01:01:01');
  assert.equal(formatPlaytime(374406123),'104:00:06');
  assert.throws(()=>readPlaytime({totalMs:123,completedChapters:{1:124}}),/Invalid playtime/);
  assert.throws(()=>readPlaytime({totalMs:-1,completedChapters:{}}),/Invalid playtime/);
});

test('chapter completion and its first save use the same clock sample',()=>{
  let now=0;
  const clock=createPlaytimeClock({now:()=>now++});
  clock.setActive(true);
  const completion=clock.snapshot({completeChapter:1});
  assert.equal(completion.totalMs,completion.completedChapters[1]);
  const later=clock.snapshot();
  assert.ok(later.totalMs>completion.totalMs);
  assert.equal(later.completedChapters[1],completion.totalMs);
});
