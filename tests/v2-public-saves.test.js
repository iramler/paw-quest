import test from 'node:test';
import assert from 'node:assert/strict';
import {migrateClassicSaves,migrateClassicBattle,publicPrefix,migrationKey} from '../v2/public-saves.js';
const classic='paw-quest.chapter1.save.',pub=publicPrefix+'save.';
function storage(entries={}){
  const map=new Map(Object.entries(entries));
  return {getItem:key=>map.get(key)??null,setItem:(key,value)=>map.set(key,value),removeItem:key=>map.delete(key)};
}
const valid=JSON.stringify({game:{mapId:'home'}});
const newer=JSON.stringify({game:{mapId:'village'}});
const parse=raw=>JSON.parse(raw).game;
test('V2 copies compatible legacy saves/settings once and leaves original, private, and preview data intact',()=>{
  const s=storage({[classic+'auto']:valid,[classic+'1']:valid,[classic+'2']:valid,[classic+'3']:'bad',
    [pub+'2']:newer,'paw-quest.v2.save.auto':newer,'paw-quest.chapter1.dev.save.auto':newer,
    'paw-quest.settings':'{"musicMuted":true}'});
  migrateClassicSaves(s,parse);
  assert.equal(s.getItem(pub+'auto'),valid);
  assert.equal(s.getItem(pub+'1'),valid);
  assert.equal(s.getItem(pub+'2'),newer);
  assert.equal(s.getItem(pub+'3'),null);
  assert.equal(s.getItem(publicPrefix+'settings'),'{"musicMuted":true}');
  s.removeItem(pub+'1');s.setItem(classic+'auto',newer);
  migrateClassicSaves(s,parse);
  assert.equal(s.getItem(pub+'1'),null);
  assert.equal(s.getItem(pub+'auto'),valid);
  assert.equal(s.getItem(classic+'2'),valid);
  assert.equal(s.getItem('paw-quest.v2.save.auto'),newer);
  assert.equal(s.getItem('paw-quest.chapter1.dev.save.auto'),newer);
  assert.equal(s.getItem(migrationKey),'1');
});
test('development-tagged, incompatible, and denied storage records do not migrate',()=>{
  const s=storage({[classic+'auto']:JSON.stringify({development:true,game:{}}),[classic+'1']:'{}'});
  migrateClassicSaves(s,parse);
  assert.equal(s.getItem(pub+'auto'),null);assert.equal(s.getItem(pub+'1'),null);
  assert.doesNotThrow(()=>migrateClassicSaves({getItem(){throw Error('denied');}},parse));
});
test('suspended battle copies once without consuming Classic; existing public battle never overwritten',async()=>{
  const s=storage();let raw;const source={read:async()=>valid};
  const dest={read:async()=>raw,save:async(value,expected)=>{assert.equal(expected,raw);raw=value;}};
  await migrateClassicBattle(s,source,dest,parse);
  assert.equal(raw,valid);assert.equal(await source.read(),valid);
  raw=undefined;await migrateClassicBattle(s,source,dest,parse);assert.equal(raw,undefined);
  raw=newer;await migrateClassicBattle(storage(),source,dest,parse);assert.equal(raw,newer);
});
