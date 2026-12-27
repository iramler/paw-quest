import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {buckSparring} from '../src/data/buck-sparring.js';
import {chapterOneJournal} from '../src/data/chapter1-journal.js';
import {dataForEdition} from '../src/data/game-editions.js';
import {woodlandEdition} from '../src/data/woodland-phase1.js';
import {beginBuckPractice} from '../src/engine/buck-practice.js';
import {chooseEnemyAction,canFlee,resolvePartyRound} from '../src/engine/party-battle.js';
import {dialogueChoices,finishBuckPractice,interactVillage,parseSave,serializeSave} from '../src/engine/willowbrook.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';

const base=Object.fromEntries(['balance','characters','combos','encounters','enemies','skills'].map(id=>
  [id,JSON.parse(readFileSync(new URL('../src/data/'+id+'.json',import.meta.url))).records]));
const data=dataForEdition(base,woodlandEdition);
const read=state=>parseSave(serializeSave(state),data,{edition:woodlandEdition});
const act=(state,index)=>interactVillage(state,data,undefined,index);
const speakingToBuck=state=>placeWoodlandPlaytest(state,'village',[44,13,'right']);
function advance(state){
  while(state.dialogue&&!dialogueChoices(state.dialogue))state=act(state);
  return state;
}

test('Buck offers both introductory tiers and declining still opens departures',()=>{
  const ready=woodlandPlaytestFixture(data,'entrance',1);
  const intro=advance(act({...ready,mapId:'village',x:45,y:14,facing:'right',
    opening:{...ready.opening,buckCleared:false}}));
  assert.deepEqual(dialogueChoices(intro.dialogue),[
    'A typical sparring match',"Give me everything you've got!",'Continue to the woodland',
  ]);
  assert.equal(advance(act(intro,2)).opening.buckCleared,true);
  for(const [index,tier] of ['standard','advanced'].entries()){
    const state=advance(act(intro,index));
    assert.equal(state.startBuckPractice,tier);
    assert.throws(()=>serializeSave(state),/Finish the scene/);
    const {startBuckPractice,...ready}=state;
    for(const outcome of ['stopped','victory','defeat']){
      assert.equal(advance(finishBuckPractice(ready,outcome,tier)).opening.buckCleared,true);
    }
  }
});

test('older Chapter 1 saves can rematch and the master’s challenge stays hidden until purification',()=>{
  const crossroads=parseSave(readFileSync(new URL('./fixtures/before-pr114-northern-crossroads.json',import.meta.url),'utf8'),data,{edition:woodlandEdition});
  const repeat=advance(act(speakingToBuck(crossroads)));
  assert.throws(()=>beginBuckPractice(crossroads,data,'master'),/not available/);
  assert.deepEqual(dialogueChoices(repeat.dialogue),[
    'A typical sparring match',"Give me everything you've got!",'Maybe later',
  ]);
  assert.equal(advance(act(repeat,0)).startBuckPractice,'standard');
  assert.equal(advance(act(repeat,1)).startBuckPractice,'advanced');
  assert.equal(advance(act(repeat,2)).dialogue,null);
  for(const fixture of ['purified','complete']){
    const old=read(woodlandPlaytestFixture(data,fixture,1));
    assert.equal(old.buckMastered,undefined);
    const invitation=advance(act(speakingToBuck(old)));
    assert.equal(dialogueChoices(invitation.dialogue)[2],'Show me your true strength!');
    assert.equal(advance(act(invitation,2)).startBuckPractice,'master','there is no minimum level');
    assert.doesNotMatch(JSON.stringify(chapterOneJournal(old)),/sparring|master’s challenge/i);
  }
});

test('all sparring outcomes preserve exploration resources, progression and RNG, with one master recognition flag',()=>{
  const old=readFileSync(new URL('./fixtures/before-pr114-chapter1-complete.json',import.meta.url),'utf8');
  const oldSave=parseSave(old,data,{edition:woodlandEdition});
  const base=speakingToBuck(oldSave);
  const initial=read({...base,party:base.party.map(hero=>({...hero,hp:1,mp:0})),encounter:{...base.encounter,seed:37}});
  for(const tier of Object.keys(buckSparring)){
    const {battle}=beginBuckPractice(initial,data,tier);
    assert.equal(battle.foes[0].definition,buckSparring[tier].enemy);
    assert.equal(canFlee(battle),false);
    assert.ok(battle.party.every(hero=>hero.hp===hero.stats.hp&&hero.mp===hero.stats.mp));
    for(const outcome of ['stopped','victory','defeat']){
      const feedback=finishBuckPractice(initial,outcome,tier);
      const after=read(advance(feedback));
      for(const key of ['party','encounter','bestiary','treasures','scriptedDefeats','opening','finale','checkpoint']){
        assert.deepEqual(after[key],initial[key],tier+' '+outcome+' '+key);
      }
      if(tier==='master'&&outcome==='victory'){
        assert.equal(after.buckMastered,true);
        const repeat=advance(act(after));
        assert.match(repeat.dialogue.lines.at(-1)[1],/beaten me at my best/);
        assert.equal(advance(act(repeat,2)).startBuckPractice,'master');
        assert.equal(advance(finishBuckPractice(after,'defeat','master')).buckMastered,true);
      }else assert.equal(after.buckMastered,undefined);
    }
  }
  const unpurified=woodlandPlaytestFixture(data,'entrance',1);
  assert.throws(()=>read({...unpurified,buckMastered:true}),/Invalid Buck sparring progress/);
});

test('Buck uses the same damage, target and MP rules for every approved sword technique',()=>{
  const ready=woodlandPlaytestFixture(data,'purified',1);
  for(const [skill,multiplier,mp,count] of [
    ['attack',1,0,1],['power_slash',1.8,4,1],['sweeping_slash',.75,3,3],
    ['whirlwind',1.25,6,3],['blade_storm',2,12,3],
  ]){
    const {enemy}=buckSparring.master;
    const config={...data,enemies:{...data.enemies,[enemy]:{
      ...data.enemies[enemy],ai:{[skill]:100},
    }}};
    const {battle}=beginBuckPractice(ready,config,'master');
    const events=[];
    const commands=battle.party.map(({id})=>({actor:id,skill:'defend'}));
    const resolved=resolvePartyRound(battle,commands,config,()=>.5,events);
    const i=events.findIndex(event=>event.type==='action'&&event.actor==='enemy_0');
    assert.equal(events[i].skill,skill);
    assert.equal(events[i].targets.length,count);
    assert.equal(resolved.foes[0].mp,battle.foes[0].mp-mp);
    for(const hit of events[i+1].damage){
      const target=battle.party.find(hero=>hero.id===hit.actor);
      assert.equal(hit.amount,Math.max(1,Math.round((battle.foes[0].stats.atk-target.stats.def)*multiplier)));
    }
  }
  const {battle}=beginBuckPractice(ready,data,'master');
  assert.deepEqual(chooseEnemyAction({...battle.foes[0],mp:0},battle.party,data,()=>0),{skill:'attack',target:'lyra'});
});

test('Defend is applied before Buck’s faster attack via the existing resolver',()=>{
  const ready=woodlandPlaytestFixture(data,'entrance',1);
  const {enemy}=buckSparring.advanced;
  const config={...data,enemies:{...data.enemies,[enemy]:{...data.enemies[enemy],ai:{attack:100}}}};
  const {battle}=beginBuckPractice(ready,config,'advanced');
  assert.ok(battle.party.every(hero=>hero.stats.spd<battle.foes[0].stats.spd));
  const attacks=battle.party.map(({id})=>({actor:id,skill:'attack',target:'enemy_0'}));
  const guarded=[attacks[0],{actor:'halo',skill:'defend'}];
  const attempts=[];
  for(const commands of [attacks,guarded]){
    const events=[];
    resolvePartyRound(battle,commands,config,()=>.5,events);
    const action=events.findIndex(event=>event.type==='action'&&event.actor==='enemy_0');
    assert.equal(events[action].targets[0],'halo');
    attempts.push(events[action+1].damage[0].amount);
  }
  assert.ok(attempts[0]>attempts[1]);

  // Lyra is within one unguarded hit. The same hostile roll takes place
  // before Halo’s heal, and that heal cannot revive a knocked-out target.
  const endangered={...battle,party:battle.party.map(hero=>hero.id==='lyra'?{...hero,hp:5}:hero)};
  const haloHeal={actor:'halo',skill:'halo_heal',target:'lyra'};
  const unguarded=resolvePartyRound(endangered,[attacks[0],haloHeal],config,()=>.05);
  const covered=resolvePartyRound(endangered,[{actor:'lyra',skill:'defend'},haloHeal],config,()=>.05);
  assert.equal(unguarded.party[0].hp,0);
  assert.ok(covered.party[0].hp>5);
});

test('the original edition keeps its original training data and skill availability',()=>{
  const original=dataForEdition(base,undefined);
  assert.equal(original,base);
  assert.equal(original.enemies.buck_practice,undefined);
  assert.equal(original.skills.whirlwind,undefined);
  assert.ok(!data.characters.lyra.skills.includes('whirlwind'));
  assert.ok(!data.characters.lyra.skills.includes('blade_storm'));
});

test('Buck can reach either living hero in every tier; practice replays the same isolated rolls',()=>{
  for(const tier of Object.keys(buckSparring)){
    const fixture=woodlandPlaytestFixture(data,tier==='master'?'purified':'entrance',1);
    const seen=new Set();
    function run(seed) {
      const initial={...fixture,party:fixture.party.slice(0,2),encounter:{...fixture.encounter,seed}};
      const match=beginBuckPractice(initial,data,tier);
      let battle=match.battle;
      const sequence=[];
      for(let i=0;i<6&&battle.outcome==='active'&&battle.party.every(actor=>actor.hp);i++){
        const events=[];
        const commands=battle.party.map(({id})=>({actor:id,skill:'defend'}));
        battle=resolvePartyRound(battle,commands,data,match.rng,events);
        const hit=events.find(event=>event.type==='action'&&event.actor==='enemy_0');
        if(hit?.targets.length===1)seen.add(hit.targets[0]);
        sequence.push(hit?.targets);
      }
      return sequence;
    }
    for(let seed=0;seed<16;seed++)assert.deepEqual(run(seed),run(seed));
    assert.deepEqual([...seen].sort(),['halo','lyra'],tier);
  }
});

test('rematch seeds vary practice streams without advancing the travel seed',()=>{
  const state=woodlandPlaytestFixture(data,'entrance',1);
  const before=structuredClone(state);
  const draws=seed=>{
    const {rng}=beginBuckPractice(state,data,'standard',seed);
    return [rng(),rng(),rng()];
  };
  assert.deepEqual(draws(37),draws(37));
  assert.notDeepEqual(draws(37),draws(38));
  assert.deepEqual(state,before);
});
