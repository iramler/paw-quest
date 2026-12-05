import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startPartyBattle,resolvePartyRound} from '../src/engine/party-battle.js';
import {createBattlePlayback} from '../src/ui/battle-playback.js';
import {createBattleSession} from '../src/ui/battle-session.js';

const data=Object.fromEntries(['characters','enemies','skills','balance'].map(key=>[
  key,JSON.parse(readFileSync(new URL('../src/data/'+key+'.json',import.meta.url))).records,
]));
function encounter(count=2, ids=Array(count).fill('green_slime')){
  const battle=startPartyBattle(data,[{id:'lyra',level:5},{id:'halo',level:5}],ids);
  battle.party[0].stats.spd=100;
  battle.party[1].stats.spd=99;
  return battle;
}
const target=(actor,index=0,skill='attack')=>({actor,skill,target:'enemy_'+index});
function playback(battle,commands,rng=()=>.5,rules=data){
  const events=[];
  const final=resolvePartyRound(battle,commands,rules,rng,events);
  const timeline=createBattlePlayback(battle,events);
  return {final,at:ms=>timeline.frame(ms),duration:timeline.duration,events};
}
const hp=frame=>frame.state.foes.map(foe=>foe.hp);
const partyHp=frame=>frame.state.party.map(hero=>hero.hp);

test('each enemy changes from alive to defeated only on its hit, including retargeting',()=>{
  const battle=encounter();
  battle.foes[0].hp=battle.foes[1].hp=1;
  const {at,final,events}=playback(battle,[target('lyra'),target('halo')]);
  assert.equal(final.outcome,'victory');
  assert.deepEqual(hp(at(0)),[1,1]);
  assert.deepEqual(hp(at(329)),[1,1]);
  assert.deepEqual(hp(at(330)),[0,1]);
  assert.deepEqual(at(330).damage.map(hit=>hit.actor),['enemy_0']);
  assert.equal(at(660).action.actor,'halo');
  assert.deepEqual(at(660).action.targets,['enemy_1']);
  assert.deepEqual(hp(at(989)),[0,1]);
  assert.deepEqual(hp(at(990)),[0,0]);
  const knockouts=({logLength})=>final.log.slice(0,logLength).filter(line=>line.includes('knocked out')).length;
  assert.deepEqual(events.filter(event=>['action','impact'].includes(event.type)).map(knockouts),[0,1,1,2]);
  assert.deepEqual(at(990).damage.map(hit=>hit.actor),['enemy_1']);
  assert.equal(at(990).state.outcome,'active');
});

test('a shared target survives the first hit and falls at the later finishing hit',()=>{
  const battle=encounter(1);
  const initial=battle.foes[0].hp=50;
  const {at}=playback(battle,[target('lyra'),target('halo',0,'holy_light')]);
  const afterFirst=hp(at(330))[0];
  assert.ok(afterFirst>0&&afterFirst<initial);
  assert.equal(at(660).action.actor,'halo');
  assert.equal(hp(at(989))[0],afterFirst);
  assert.equal(at(660).state.party[1].mp,battle.party[1].mp-data.skills.holy_light.mp);
  assert.equal(hp(at(990))[0],0);
});

test('all targets of an area attack take damage at a shared impact',()=>{
  const battle=encounter(3);
  for(const foe of battle.foes)foe.hp=1;
  const {at,duration}=playback(battle,[{actor:'lyra',skill:'sweeping_slash'},target('halo')]);
  assert.deepEqual(hp(at(329)),[1,1,1]);
  assert.deepEqual(hp(at(330)),[0,0,0]);
  assert.equal(at(330).damage.length,3);
  assert.equal(duration,660);
});

test('healing and conditions appear on impact, and breaking free waits for the affected turn',()=>{
  const battle=encounter(1,['green_bramble']);
  battle.party[0].hp=3;
  battle.foes[0].stats.spd=110;
  const rules={...data,enemies:{...data.enemies,
    green_bramble:{...data.enemies.green_bramble,ai:{tangled_vines:100}},
  }};
  const {at}=playback(battle,[target('lyra'),{actor:'halo',skill:'halo_heal',target:'lyra'}],()=>0,rules);
  assert.equal(at(164).state.party[0].entangled,undefined);
  assert.equal(at(165).state.party[0].entangled,true);
  assert.equal(partyHp(at(165))[0],3);
  assert.equal(at(330).action.actor,'halo');
  assert.equal(at(330).state.party[0].entangled,undefined);
  assert.equal(partyHp(at(494))[0],3);
  assert.ok(partyHp(at(495))[0]>3);
  assert.equal(at(495).healing,true);
});

test('a KO and victory revival are displayed separately, with Continue gated until playback ends',()=>{
  const battle=encounter(1);
  battle.party[0].hp=1;
  battle.foes[0].hp=1;
  battle.foes[0].stats.spd=110;
  const session=createBattleSession({battle,data,rng:()=>.25});
  for(let i=0;i<2;i++){
    session.select('attack');
    session.target('enemy_0');
  }
  session.confirm();
  assert.equal(session.phase,'playback');
  assert.equal(session.visible.party[0].hp,1);
  session.advance(500,1);
  assert.equal(session.visible.party[0].hp,0);
  const attackStarted=session.frame.action;
  session.advance(1590,1);
  assert.equal(session.visible.party[0].hp,0);
  assert.equal(session.visible.foes[0].hp,0);
  assert.equal(session.frame.damage[0].actor,'enemy_0');
  assert.equal(session.phase,'playback');
  assert.notEqual(session.frame.action,attackStarted);
  while(session.phase==='playback')session.advance(60,1);
  assert.equal(session.phase,'result');
  assert.equal(session.visible.party[0].hp,1);
  assert.equal(session.state.outcome,'victory');
});

test('Gaunt’s scripted heal and enraged knockout have their own impact cues',()=>{
  const healing=encounter(2,['gaunt','angel']);
  healing.foes[0].hp=100;
  healing.foes[0].stats.spd=110;
  const heal=playback(healing,[target('lyra'),target('halo')]);
  assert.equal(hp(heal.at(164))[0],100);
  assert.ok(hp(heal.at(165))[0]>100);
  assert.equal(heal.at(165).healing,true);

  const enrage=encounter(2,['gaunt','angel']);
  enrage.foes[1].hp=1;
  const knockouts=playback(enrage,[target('lyra',1),target('halo')]);
  assert.deepEqual(partyHp(knockouts.at(330)),enrage.party.map(hero=>hero.hp));
  assert.equal(knockouts.at(660).action.skill,'wing_buffet');
  assert.deepEqual(partyHp(knockouts.at(825)),[0,0]);
  assert.equal(knockouts.final.outcome,'defeat');
});
