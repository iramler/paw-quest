import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {progressionKey} from '../src/data/game-editions.js';
import {woodlandEdition} from '../src/data/woodland-phase1.js';
import {accessibilityPreferences} from '../src/ui/accessibility-settings.js';
import {memberAbilities} from '../src/ui/chapter1-party.js';
import {appendBattleRecord,battleHistoryLimit,discoveredBestiary} from '../src/ui/chapter1-records.js';
import {moveOverviewFocus} from '../src/ui/chapter1-menu-layout.js';
import {deleteManualSave} from '../src/ui/manual-save-management.js';

const data=Object.fromEntries(['characters','skills','combos','enemies'].map(id=>
  [id,JSON.parse(readFileSync(new URL('../src/data/'+id+'.json',import.meta.url),'utf8')).records]));

test('Party details use each member’s level, roster and unlocked combo membership',()=>{
  const lyra=memberAbilities({id:'lyra',level:3},data,false);
  assert.ok(lyra.some(ability=>ability.id==='lyra_heal'&&ability.target==='One ally'));
  assert.ok(lyra.every(ability=>ability.id!=='power_slash'));
  const halo=memberAbilities({id:'halo',level:5},data,true);
  assert.equal(halo.find(ability=>ability.id==='healing_wave').target,'All allies');
  assert.equal(halo.find(ability=>ability.id==='radiant_blade').cost,'3 MP each');
  const angel=memberAbilities({id:'angel',level:5},data,true);
  assert.deepEqual(angel.map(ability=>ability.id),['halo_heal']);
  const future={...data,characters:{...data.characters,future:{skills:['power_slash']}}};
  assert.deepEqual(memberAbilities({id:'future',level:8},future,true).map(ability=>ability.id),['power_slash']);
});

test('Bestiary entries omit unseen identities, thresholds and locked stats',()=>{
  const records=[
    {id:'green_slime',seen:1,defeated:0},
    {id:'amber_slime',seen:0,defeated:0},
    {id:'iron_beetle',seen:22,defeated:20,observed:['reckless_charge']},
    {id:'gaunt',seen:1,defeated:1},
    {id:'angel',seen:1,defeated:0},
  ];
  const [blob,beetle,gaunt]=discoveredBestiary(records,data.enemies);
  assert.deepEqual([blob.id,beetle.id,gaunt.id],['green_slime','iron_beetle','gaunt']);
  assert.equal(blob.stats,null);
  assert.equal(blob.xp,undefined);
  assert.deepEqual(gaunt.stats,data.enemies.gaunt.stats);
  assert.match(gaunt.description,/Once a peaceful inhabitant/);
  assert.deepEqual(gaunt.observed,['heal','wing_buffet']);
  assert.ok(beetle.stats.hp>0);
  assert.deepEqual(beetle.observed,['reckless_charge']);
  assert.ok(!Object.hasOwn(blob,'remaining')&&!Object.hasOwn(beetle,'remaining'));
});

test('Battle History bounds record count, keeps events in order and derives XP only from victory data',()=>{
  let history=[];
  for(let round=1;round<=12;round++){
    const battle={party:[{name:'Lyra'}],foes:[{name:'Green Blob'}],round,outcome:'victory',
      log:['Round '+round,'Lyra uses attack.','Victory! Each hero earns 42 XP.']};
    history=appendBattleRecord(history,battle);
    battle.log.length=0;
  }
  assert.equal(history.length,battleHistoryLimit);
  assert.deepEqual(history.map(record=>record.rounds),[12,11,10,9,8,7,6,5,4,3]);
  assert.deepEqual(history[0],{party:['Lyra'],enemies:['Green Blob'],outcome:'Victory',rounds:12,xp:42,
    log:['Round 12','Lyra uses attack.','Victory! Each hero earns 42 XP.']});
  assert.equal(appendBattleRecord(history,{outcome:'stopped'}),history);
  const [fled]=appendBattleRecord(history,{party:[],foes:[],outcome:'fled',round:0,log:['The party escapes!']});
  assert.equal(fled.xp,undefined);
  assert.equal(fled.outcome,'Escaped');
});

test('manual-save deletion requires the exact numbered slot and exact confirmed payload',()=>{
  const edition={edition:woodlandEdition};
  const key=slot=>progressionKey(slot,edition);
  const slots=new Map([['auto','auto'],[1,'one'],[2,'two'],['battle-continuation','pending']].map(([id,value])=>[key(id),value]));
  slots.set(progressionKey(1),'legacy');
  const storage={getItem:id=>slots.get(id)??null,removeItem:id=>slots.delete(id)};
  for(const [slot,raw] of [['auto','auto'],[3,null],[2,'older version'],['battle-continuation','pending'],['1','one']]){
    assert.equal(deleteManualSave(storage,key,slot,raw),false);
  }
  assert.equal(deleteManualSave(storage,key,1,'one'),true);
  assert.equal(storage.getItem(key(1)),null);
  assert.equal(storage.getItem(key(2)),'two');
  assert.equal(storage.getItem(key('auto')),'auto');
  assert.equal(storage.getItem(key('battle-continuation')),'pending');
  assert.equal(storage.getItem(progressionKey(1)),'legacy');
});

test('the compass is on by default and preserves an explicit off preference',()=>{
  assert.equal(accessibilityPreferences().showCompass,true);
  assert.equal(accessibilityPreferences({showCompass:false}).showCompass,false);
  assert.equal(accessibilityPreferences({showCompass:null}).showCompass,true);
});

test('overview directional focus can leave a scrolled log and reach the selected card and tabs',()=>{
  let focused,scroll=0;
  const mock=(overviewLane='',extra={})=>({dataset:{overviewLane,...extra},
    focus(){focused=this;},getAttribute:()=>null});
  const back=mock(), tab=mock('tabs'), card=mock('list'), other=mock('list');
  card.getAttribute=name=>name==='aria-pressed'?'true':null;
  const log={...mock('detail',{menuScroll:''}),scrollHeight:300,clientHeight:100,scrollTop:0,
    scrollBy(x,y){scroll+=y;}};
  const choices=[back,tab,card,other,log];
  moveOverviewFocus(choices,card,'right');
  assert.equal(focused,log);
  moveOverviewFocus(choices,log,'down');
  assert.equal(scroll,48);
  moveOverviewFocus(choices,log,'left');
  assert.equal(focused,card);
  moveOverviewFocus(choices,card,'up');
  assert.equal(focused,back);
});
