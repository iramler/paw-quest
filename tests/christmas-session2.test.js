import test from 'node:test';
import assert from 'node:assert/strict';
import {levelPlaytestParty} from '../src/ui/playtest-tools.js';
import {data as original,departedParty} from '../tools/simulate-trail.mjs';
import {dataForEdition,withPlaytestProgression} from '../src/data/game-editions.js';
import {woodlandEdition,boarGuard,beetleGuard} from '../src/data/woodland-phase1.js';
import {weakEncounter} from '../src/engine/weak-encounters.js';
import {recordTravel,releaseDeferredEncounter,beginEncounter,finishEncounter} from '../src/engine/woodland.js';
import {letGo,startPartyBattle} from '../src/engine/party-battle.js';
import {battleXpForActor,xpMultiplierPercent} from '../src/engine/individual-xp.js';
import {createRng} from '../src/engine/rng.js';
import {createBattleSession} from '../src/ui/battle-session.js';
import {victoryProgression} from '../src/ui/battle-progression.js';
import {battleResultScreens} from '../src/ui/battle-results-view.js';
import {encodeBattleContinuation,decodeBattleContinuation} from '../src/engine/battle-continuation.js';
import {serializeSave,parseSave} from '../src/engine/willowbrook.js';
import {woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';
import {temporaryActor} from '../src/engine/temporary-party.js';

const chapter=dataForEdition(original,woodlandEdition);
const data=withPlaytestProgression(chapter);
const slime='green_slime';
const second=Object.keys(data.enemies).find(id=>data.enemies[id].level===2&&data.enemies[id].regularXp);
const party=(a,b)=>[{id:'lyra',level:a},{id:'halo',level:b,hp:0}];

test('regular XP is 100% of authored XP; no species bonus for ordinary or unmarked scripted enemies',()=>{
  assert.equal(chapter.enemies[slime].regularXp,undefined);
  const again=withPlaytestProgression(data);
  for(const [id,enemy] of Object.entries(data.enemies)){
    if(enemy.regularXp)assert.equal(again.enemies[id].regularXp,chapter.enemies[id].xp);
    assert.equal(enemy.xp,chapter.enemies[id].xp);
  }
  const guard=data.encounters[boarGuard], id=guard.enemies[0], level=data.enemies[id].level;
  for(const scripted of [true,false]){
    const battle=startPartyBattle(data,party(level,level),[id],{scripted,difficulty:'easy'});
    battle.outcome='victory';
    assert.equal(battleXpForActor(battle,battle.party[0],data),Math.ceil(data.enemies[id].xp));
  }
});

test('only authored guards double base XP before scaling and the final ceiling',()=>{
  const game=woodlandPlaytestFixture(data,'entrance',1);
  assert.equal(data.balance.encounterInterval,4/3);
  assert.deepEqual(data.encounters.gaunt,chapter.encounters.gaunt);
  for(const [id,entry] of Object.entries(chapter.encounters)){
    if(![boarGuard,beetleGuard].includes(id))assert.deepEqual(data.encounters[id],entry);
  }
  for(const id of [boarGuard,beetleGuard]){
    const encounter=data.encounters[id];
    const {battle}=beginEncounter(game,encounter,data);
    battle.outcome='victory';
    const control=structuredClone(battle);
    delete control.individualXp.basePercent;
    assert.equal(battle.individualXp.policy,'full');
    assert.equal(battle.individualXp.basePercent,200);
    for(const actor of battle.party){
      actor.hp=0;
      const units=battle.foes.reduce((sum,foe)=>{
        const enemy=data.enemies[foe.definition];
        return sum+enemy.xp*xpMultiplierPercent(actor.level-(enemy.xpTargetLevel??enemy.level));
      },0);
      assert.equal(battleXpForActor(battle,actor,data),Math.ceil(units*2/100));
      assert.equal(battleXpForActor(control,actor,data),Math.ceil(units/100));
    }
  }
});

test('fractional base XP is aggregated before the single ceiling and catch-up still doubles it',()=>{
  const battle=startPartyBattle(data,party(1,1),[slime,slime],{difficulty:'easy'});
  battle.outcome='victory';
  assert.equal(battleXpForActor(battle,battle.party[0],data),20);
  const higher={...data,enemies:{...data.enemies,[slime]:{...data.enemies[slime],xpTargetLevel:5}}};
  assert.equal(battleXpForActor(battle,battle.party[0],higher),40);
});

test('exact mean, weakest member (including KO), strongest foe, exemptions and capped odds',()=>{
  const check=(a,b,group=[slime,second])=>weakEncounter(party(a,b),group,data);
  assert.deepEqual(check(3,4),{letGo:false,flee:0});
  assert.deepEqual(check(5,3),{letGo:true,flee:0});
  assert.deepEqual(check(6,5),{letGo:true,flee:.25});
  assert.deepEqual(check(9,6),{letGo:true,flee:.5});
  assert.deepEqual(check(10,10,['gaunt','angel']),{letGo:false,flee:0});
  for(const options of [{scripted:true},{encounterKind:'miniboss'},{xpEligible:false}]){
    const battle=startPartyBattle(data,party(9,9),[slime],options);
    assert.ok(!battle.letGo);
    assert.throws(()=>letGo(battle,data));
  }
  assert.ok(!startPartyBattle(chapter,party(9,9),[slime]).letGo);
});

test('Let Go can be cancelled; confirmation grants one XP per active hero once, not a defeat',()=>{
  const game=departedParty(555,'normal');
  const battle=startPartyBattle(data,[{id:'lyra',level:3,xp:599},{id:'halo',level:4,hp:0}],[slime,slime]);
  const rng=createRng(123);
  const session=createBattleSession({battle,rng,data});
  session.select('let_go');
  assert.equal(session.phase,'decision');
  session.back();
  assert.equal(session.state,battle);
  session.select('let_go');
  session.confirm();
  for(let i=0;i<20&&session.phase==='playback';i++)session.advance(100,3);
  assert.equal(session.phase,'result',session.error);
  const end=session.state;
  assert.equal(end.outcome,'released');
  assert.equal(end.round,0);
  assert.equal(rng.snapshot(),123);
  assert.deepEqual(end.party.map(a=>a.xp),[600,601]);
  const progress=victoryProgression(battle,end,data);
  assert.deepEqual(progress.individual.map(a=>[a.gained,a.to-a.from]),[[1,1],[1,0]]);
  assert.deepEqual(battleResultScreens(progress,true).filter(page=>page.hero).map(page=>page.hero.id),['lyra']);
  const next=finishEncounter(game,end);
  assert.equal(next.bestiary.find(e=>e.id===slime).defeated,0);
  assert.throws(()=>letGo(end,data));
});

test('a new interval targets 75% frequency, an in-flight threshold is retained, deferred departures roll once and reset grace',()=>{
  const game={...departedParty(99,'normal'),mapId:'lower',x:3,y:13,
    encounter:{zone:'woodland',steps:0,threshold:null,seed:99}};
  const step={...game,steps:game.steps+1};
  const before=recordTravel(game,step,chapter).state.encounter;
  assert.ok(before.threshold>0);
  assert.deepEqual(recordTravel(game,step,data).state.encounter,{...before,threshold:Math.round(before.threshold*4/3)});
  assert.equal(recordTravel(game,{...step,encounter:before},data).state.encounter.threshold,before.threshold);
  const fixed={...data,encounters:{...data.encounters,lower:{groups:[{enemies:[slime],weight:1}]}}};
  for(const level of [3,4,5,10]){
    let escapes=0;
    for(let seed=0;seed<100;seed++){
      const state={...game,party:party(level,level),encounter:{...before,seed,deferred:'lower'}};
      const roll=createRng(seed);roll();
      const chance=level<4?0:level===4?.25:.5;
      const departed=chance>0&&roll()<chance;
      const result=releaseDeferredEncounter(state,fixed);
      assert.equal(!!result.departing,departed);
      assert.equal(result.state.encounter.seed,roll.snapshot());
      assert.equal(releaseDeferredEncounter(result.state,fixed).encounter,null);
      assert.equal(result.state.party,state.party);
      if(departed){
        assert.deepEqual(result.state.bestiary,game.bestiary);
        escapes++;
        assert.equal(result.encounter,null);
        assert.equal(result.state.encounter.threshold,null);
        assert.equal(result.state.encounter.steps,0);
      }else assert.equal(beginEncounter(result.state,result.encounter,fixed).battle.letGo,true);
    }
    assert.equal(escapes>0,level>=4);
  }
});

test('old Chapter 1 saves load; independent temporary companion levels and resources round trip',()=>{
  const game=woodlandPlaytestFixture(chapter,'complete',5);
  const load=state=>parseSave(serializeSave(state),data,{edition:woodlandEdition});
  const saved=load(game);
  assert.deepEqual(saved.party.map(a=>a.xp),game.party.map(a=>a.xp));
  const recruit=temporaryActor('angel',saved.party[0],data);
  assert.equal(recruit.level,1);
  assert.equal(recruit.xp,0);
  saved.party[1].xp+=4;
  saved.party[1].hp-=1;
  saved.party[2]=recruit;
  assert.deepEqual(load(saved).party.map(a=>[a.xp,a.level,a.hp]),saved.party.map(a=>[a.xp,a.level,a.hp]));
});

test('suspension preserves individual participation and a pending release; invalid counts are rejected',()=>{
  const game={...departedParty(42000,'normal'),mapId:'lower',x:3,y:13,
    encounter:{zone:'woodland',steps:7,threshold:7,seed:42000,trailQuarter:2},
    playtime:{totalMs:49038,completedChapters:{1:40000}}};
  game.party=levelPlaytestParty(game,4,data).party;
  const begun=beginEncounter(game,{enemies:[slime,slime]},data);
  const session=createBattleSession({data,...begun});
  session.select('let_go');
  const snapshot={game:begun.state,...session.snapshot()};
  const resume=()=>decodeBattleContinuation(encodeBattleContinuation(snapshot),data);
  const restored=resume();
  assert.deepEqual(restored.battle.individualXp,begun.battle.individualXp);
  assert.equal(restored.selection.pending.skill,'let_go');
  const resumed=createBattleSession({data,...restored,resume:restored.selection});
  resumed.confirm();
  assert.equal(resumed.state.outcome,'released');
  assert.equal(resumed.state.party[0].xp,game.party[0].xp+1);
  snapshot.battle.individualXp.consciousRounds.lyra=1;
  assert.throws(resume,/XP/);
});

test('only XMAS-05 keeps pre-purification intervals after Gaunt, when rolling fresh thresholds',()=>{
  const game={...departedParty(77,'normal'),edition:woodlandEdition,mapId:'deep_woodland',x:11,y:9,
    encounter:{zone:'woodland',steps:0,threshold:null,seed:77}};
  const draw=(rules,radiantUnlocked)=>recordTravel(game,{...game,radiantUnlocked,steps:game.steps+1},rules).state.encounter;
  assert.deepEqual(draw(data,true),draw(data,false));
  assert.equal(draw(data,true).threshold,Math.round(draw(chapter,false).threshold*4/3));
  assert.ok(draw(chapter,true).threshold>draw(chapter,false).threshold);
});

test('Angel counts in the active party, even KO; scripted groups never depart or use Let Go',()=>{
  const roster=[...party(7,7),{id:'angel',level:1,hp:0}];
  assert.deepEqual(weakEncounter(roster,[slime,second],data),{letGo:true,flee:0});
  const game={...departedParty(1,'normal'),party:roster,encounter:{zone:'woodland',steps:8,threshold:8,seed:1,deferred:'lower'}};
  const run=(heroes,options={})=>releaseDeferredEncounter({...game,party:heroes},
    {...data,encounters:{lower:{groups:[{enemies:[slime],weight:1}],...options}}});
  const earned=roster.map(a=>({...a,level:5}));
  const result=run(earned);
  assert.deepEqual(result.departing,[slime]);
  assert.equal(result.encounter,null);
  assert.deepEqual(result.state.party,earned);
  assert.equal(result.state.encounter.steps,0);
  assert.ok(run(roster).encounter);
  for(const options of [{scripted:true},{kind:'miniboss'},{kind:'boss'},{xpEligible:false}]){
    const {encounter,departing}=run(earned,options);
    assert.ok(encounter&&!departing);
    assert.ok(!startPartyBattle(data,earned,[slime],{...options,encounterKind:options.kind}).letGo);
  }
});

test('individual results keep adjusted XP and participation without a catch-up label',()=>{
  const start=startPartyBattle(data,party(1,4),[second]);
  const end=structuredClone(start);
  end.outcome='victory';
  end.round=2;
  end.individualXp.consciousRounds.lyra=2;
  end.individualXp.consciousRounds.halo=1;
  for(const hero of end.party)hero.xp+=battleXpForActor(end,hero,data);
  const [lead,ally]=victoryProgression(start,end,data).individual;
  assert.equal(lead.gained,Math.ceil(data.enemies[second].regularXp*1.25));
  assert.deepEqual(lead.notes,[]);
  assert.deepEqual(ally.notes,['Conscious 1/2 rounds']);
});

import {attemptFlee} from '../src/engine/party-battle.js';
import {discoveredBestiary} from '../src/ui/chapter1-records.js';

test('discovery follows each foe, even when a mixed battle ends in escape or Let Go',()=>{
  const game=departedParty(955,'easy');
  const entries=state=>discoveredBestiary(state.bestiary,data.enemies);
  assert.deepEqual(entries(game),[]);
  for(const release of [false,true]){
    const battle=startPartyBattle(data,party(10,10),[slime,second,second],{difficulty:'easy'});
    const leave=b=>release?letGo(b,data):attemptFlee(b,data,createRng(111));
    const seen=finishEncounter(game,leave(battle));
    assert.deepEqual(entries(seen).map(e=>[e.name,e.description,e.stats]),
      [slime,second].map(id=>[data.enemies[id].name,null,null]));
    battle.foes[0].hp=0;
    const mixed=finishEncounter(game,leave(battle));
    const [dead,live]=entries(mixed);
    assert.equal(dead.defeated,1);
    assert.equal(dead.description,data.enemies[slime].description);
    assert.equal(dead.stats,null);
    assert.equal(live.seen,2);
    assert.equal(live.defeated,0);
    assert.equal(live.description,null);
    const later=finishEncounter(mixed,leave(startPartyBattle(data,party(10,10),[slime],{difficulty:'easy'})));
    assert.equal(entries(later)[0].description,dead.description);
    assert.equal(entries(later)[0].defeated,1);
  }
});
