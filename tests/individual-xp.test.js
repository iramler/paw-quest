import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {xpMultiplierPercent,battleXpForActor} from '../src/engine/individual-xp.js';
import {startPartyBattle,resolvePartyRound,attemptFlee,awakenRadiantBlade} from '../src/engine/party-battle.js';
import {awardXp,cumulativeXp,levelUpResources} from '../src/engine/calculations.js';
import {dataForEdition} from '../src/data/game-editions.js';
import {woodlandEdition,boarGuard,beetleGuard} from '../src/data/woodland-phase1.js';
import {buckSparring} from '../src/data/buck-sparring.js';
import {beginBuckPractice} from '../src/engine/buck-practice.js';
import {beginEncounter} from '../src/engine/woodland.js';
import {woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';

const base=Object.fromEntries(['balance','characters','combos','encounters','enemies','skills'].map(id=>
  [id,JSON.parse(readFileSync(new URL('../src/data/'+id+'.json',import.meta.url))).records]));
const config=()=>{const data=structuredClone(dataForEdition(base,woodlandEdition));data.balance.individualXp=true;return data;};
const rng=()=>.999;
const defend=state=>state.party.filter(a=>a.hp).map(a=>({actor:a.id,skill:'defend'}));
const attack=state=>state.party.filter(a=>a.hp).map(a=>({actor:a.id,skill:'attack',target:'enemy_0'}));
const run=(state,actions,data)=>resolvePartyRound(state,actions,data,rng);
const gain=(before,after,id)=>after.party.find(a=>a.id===id).xp-before.party.find(a=>a.id===id).xp;
const heroes=[{id:'lyra'},{id:'halo'}];
function finish(state,data) {
  for(const foe of state.foes)foe.hp=1;
  // Use an existing group attack for mixed groups, with a valid command
  // for every conscious party member.
  const commands=attack(state);
  commands.find(c=>c.actor==='lyra').skill='sweeping_slash';
  delete commands.find(c=>c.actor==='lyra').target;
  return run(state,commands,data);
}

test('all level differences and both tails use the approved percentages',()=>{
  assert.deepEqual([-99,-4,-3,-2,-1,0,1,2,3,4,99].map(xpMultiplierPercent),
    [200,200,175,150,125,100,75,50,25,10,10]);
});

test('mixed enemies use authored targets, prebattle levels and only one ceiling',()=>{
  const data=config();
  data.enemies.green_slime.xp=3;
  data.enemies.amber_slime.xp=3;
  data.enemies.amber_slime.xpTargetLevel=4;
  const start=startPartyBattle(data,[{id:'lyra',level:1,xp:99},{id:'halo',level:4}],['green_slime','amber_slime']);
  const end=finish(start,data);
  assert.equal(end.outcome,'victory');
  assert.equal(gain(start,end,'lyra'),9); // 3 + 5.25 -> 9, level-up only after calculation
  assert.equal(gain(start,end,'halo'),4); // .75 + 3 -> 4
  assert.equal(end.party[0].level,2);
  assert.equal(end.party[1].level,4);
  assert.equal(start.round,0);
  const solo=startPartyBattle(data,[{id:'lyra',level:1,xp:99}],['green_slime','amber_slime']);
  assert.equal(gain(solo,finish(solo,data),'lyra'),9);
});

test('tiny positive rewards round up once; zero XP and zero participation stay zero',()=>{
  const data=config();
  data.enemies.green_slime.xp=1;
  const start=startPartyBattle(data,[{id:'lyra',level:10},{id:'halo',level:10,hp:0}],['green_slime','green_slime'],{difficulty:'hard'});
  const end=finish(start,data);
  assert.equal(gain(start,end,'lyra'),1);
  assert.equal(gain(start,end,'halo'),0);
  assert.equal(end.party[1].hp,1);
  data.enemies.green_slime.xp=0;
  const free=startPartyBattle(data,heroes,['green_slime'],{difficulty:'easy'});
  assert.equal(gain(free,finish(free,data),'lyra'),0);
});

function participationBattle(difficulty,revive=false) {
  const data=config();
  Object.assign(data.enemies.green_slime,{xp:120,stats:{hp:100,mp:0,atk:1,def:1,spd:1}});
  if(revive) {
    data.characters.lyra.skills.push('test_raise');
    data.skills.test_raise={level:1,mp:0,target:'ally',revive:1};
  }
  const start=startPartyBattle(data,[{id:'lyra'},{id:'halo',hp:2}],['green_slime'],{difficulty});
  let state=start;
  for(let i=1;i<=5;i++){
    const commands=i===3&&revive?[{actor:'lyra',skill:'test_raise',target:'halo'}]:defend(state);
    state=run(state,commands,data);
    if(i===2)assert.equal(state.party[1].hp,0);
    if(i===3&&revive)assert.ok(state.party[1].hp>0);
  }
  const end=finish(state,data);
  assert.equal(end.round,6);
  assert.equal(end.outcome,'victory');
  return {start,end,data};
}

for(const [difficulty,expected] of [['easy',120],['normal',60],['hard',40]]) {
  test(difficulty+' credits rounds conscious, including round of KO',()=>{
    const {start,end}=participationBattle(difficulty);
    assert.deepEqual(end.individualXp.consciousRounds,{lyra:6,halo:2});
    assert.equal(gain(start,end,'lyra'),120);
    assert.equal(gain(start,end,'halo'),expected);
  });
}
test('revival resumes credit next round',()=>{
  const {start,end}=participationBattle('hard',true);
  assert.equal(end.individualXp.consciousRounds.halo,5);
  assert.equal(gain(start,end,'halo'),100);
});

test('normal floor, easy exemption and hard zero when starting KO',()=>{
  for(const [difficulty,expected] of [['easy',10],['normal',5],['hard',0]]) {
    const data=config();
    const start=startPartyBattle(data,[{id:'lyra'},{id:'halo',hp:0}],['green_slime'],{difficulty});
    const end=finish(start,data);
    assert.equal(gain(start,end,'halo'),expected);
  }
});

test('Gaunt full participation still uses level scaling; scripted awakening awards only once',()=>{
  const data=config();
  const start=startPartyBattle(data,[{id:'lyra',level:5},{id:'halo',level:6,hp:0}],['gaunt','angel'],
    {difficulty:'hard',bossStory:true});
  start.foes[0].hp=1;
  start.frantic=true;
  start.party[0].stats.spd=100;
  const awakening=run(start,attack(start),data);
  assert.equal(awakening.outcome,'awakening');
  assert.equal(gain(start,awakening,'halo'),0);
  const end=awakenRadiantBlade(awakening,data);
  assert.equal(end.outcome,'victory');
  assert.equal(gain(start,end,'lyra'),600);
  assert.equal(gain(start,end,'halo'),450);
  assert.equal(awakenRadiantBlade(end,data),end);
});

test('authored Chapter 1 minibosses and explicit scripted full participation',()=>{
  const data=config();
  const game=woodlandPlaytestFixture(data,'entrance',1);
  game.difficulty='hard';
  game.party[1].hp=0;
  for(const id of [boarGuard,beetleGuard]){
    const {battle}=beginEncounter(game,data.encounters[id],data);
    assert.equal(battle.individualXp.policy,'full');
    const end=finish(battle,data);
    assert.equal(end.outcome,'victory');
    assert.ok(gain(battle,end,'halo')>0);
    assert.equal(gain(battle,end,'lyra'),gain(battle,end,'halo'));
  }
  const scripted=startPartyBattle(data,[{id:'lyra'},{id:'halo',hp:0}],['green_slime'],
    {difficulty:'hard',scripted:true,xpParticipation:'full'});
  assert.equal(gain(scripted,finish(scripted,data),'halo'),10);
});

test('all current Buck tiers and explicit XP-free scripted battles bypass positive rewards',()=>{
  const data=config();
  const game=woodlandPlaytestFixture(data,'purified',1);
  for(const [tier,{enemy}] of Object.entries(buckSparring)){
    data.enemies[enemy].xp=999; // A mistaken future XP value must not leak.
    const {battle}=beginBuckPractice(game,data,tier);
    assert.equal(battle.individualXp.eligible,false);
    battle.party[0].stats.spd=100;
    const end=finish(battle,data);
    assert.equal(end.outcome,'victory');
    for(const actor of battle.party) assert.equal(gain(battle,end,actor.id),0);
  }
  const free=startPartyBattle(data,heroes,['green_slime'],{scripted:true,xpEligible:false});
  assert.equal(gain(free,finish(free,data),'lyra'),0);
});

test('defeat and escape never award XP; a failed escape counts as a resolved round',()=>{
  const data=config();
  const escape=startPartyBattle(data,heroes,['green_slime'],{difficulty:'easy'});
  const fled=attemptFlee(escape,data,rng);
  assert.equal(fled.outcome,'fled');
  assert.equal(fled.round,0);
  assert.equal(gain(escape,fled,'lyra'),0);
  assert.equal(battleXpForActor(fled,fled.party[0],data),0);
  const failed=startPartyBattle(data,heroes,['green_slime'],{difficulty:'normal'});
  const forfeited=attemptFlee(failed,data,rng);
  assert.equal(forfeited.round,1);
  assert.deepEqual(forfeited.individualXp.consciousRounds,{lyra:1,halo:1});
  const lost=startPartyBattle(data,[{id:'lyra',hp:1}],['green_slime']);
  lost.foes[0].stats.atk=100;
  const defeated=run(lost,defend(lost),data);
  assert.equal(defeated.outcome,'defeat');
  assert.equal(gain(lost,defeated,'lyra'),0);
  assert.equal(battleXpForActor(defeated,defeated.party[0],data),0);
});

test('global cap only under opt-in, no XP bank, cap can be raised',()=>{
  const data=config();
  const balance={...data.balance,chapterCap:2};
  assert.equal(awardXp({level:1,xp:0},1e6,balance).level,30);
  const capped=awardXp({level:29,xp:cumulativeXp(29,balance)},1e6,balance);
  assert.deepEqual(capped,{level:30,xp:cumulativeXp(30,balance),leveledUp:true});
  assert.equal(awardXp(capped,1e6,balance).xp,capped.xp);
  assert.equal(awardXp(capped,3000,{...balance,globalCap:31}).level,31);
  assert.equal(awardXp({level:1,xp:0},1e6,{...balance,individualXp:false}).level,2);
});

for(const difficulty of ['easy','normal','hard']) {
  test('individual level-ups reuse existing resource rules ('+difficulty+')',()=>{
    const data=config();
    const start=startPartyBattle(data,[{id:'lyra',xp:98,bonuses:{hp:5},mp:3},{id:'halo',hp:0,mp:0}],
      Array(6).fill('iron_beetle'),{difficulty});
    start.party[0].hp=20;
    const end=finish(start,data);
    const original={...start.party[0],mp:0}; // Sweeping Slash costs 3 MP.
    const expected=levelUpResources(original,data.characters.lyra,end.party[0].level,data.balance,difficulty,data.characters);
    assert.equal(end.outcome,'victory');
    assert.ok(end.party[0].level>2);
    assert.deepEqual({stats:end.party[0].stats,hp:end.party[0].hp,mp:end.party[0].mp},expected);
  });
}

test('existing playable data remains gated and shared XP behavior unchanged',()=>{
  assert.equal(base.balance.individualXp,false);
  const start=startPartyBattle(base,[{id:'lyra',level:6},{id:'halo',level:6,hp:0}],['green_slime']);
  const end=finish(start,base);
  assert.equal(start.individualXp,undefined);
  assert.equal(gain(start,end,'lyra'),10);
  assert.equal(gain(start,end,'halo'),10);
});

test('starting levels are snapshotted and reserve identities never receive a reward',()=>{
  const data=config();
  const start=startPartyBattle(data,heroes,['green_slime'],{difficulty:'easy'});
  const end=finish(start,data);
  assert.equal(battleXpForActor(end,{id:'lyra',level:20},data),10);
  assert.equal(battleXpForActor(end,{id:'reserve',level:1},data),0);
  assert.deepEqual(end.individualXp.startingLevels,{lyra:1,halo:1});
});

test('rejected commands do not count and XP-free overrides boss participation',()=>{
  const data=config();
  const start=startPartyBattle(data,heroes,['green_slime'],{encounterKind:'boss',xpEligible:false});
  assert.throws(()=>run(start,[],data),/Choose one action/);
  assert.equal(start.round,0);
  assert.deepEqual(start.individualXp.consciousRounds,{lyra:0,halo:0});
  assert.equal(gain(start,finish(start,data),'lyra'),0);
});
