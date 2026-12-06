import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {maps} from '../src/data/willowbrook.js';
import {walkable,directions} from '../src/engine/exploration.js';
import {newGame,dialogueChoices,walkVillage,interactVillage,parseSave,serializeSave} from '../src/engine/willowbrook.js';
import {recordTravel,beginEncounter,finishEncounter,recoverAtSpring,collectGuardedTreasure,springAppearance} from '../src/engine/woodland.js';
import {attemptFlee,resolvePartyRound,availableSkills} from '../src/engine/party-battle.js';

const data=Object.fromEntries(['characters','balance','skills','enemies','encounters','combos'].map(key=>[
  key,JSON.parse(readFileSync(new URL('../src/data/'+key+'.json',import.meta.url))).records,
]));
function depart(difficulty='normal'){
  let s=newGame(data,difficulty);
  while(s.dialogue) s=interactVillage(s,data);
  s={...s,opening:{...s.opening,titleSeen:true},quest:'escort',mapId:'elder',x:6,y:3,facing:'up',followers:[{id:'halo',x:6,y:4}]};
  s=interactVillage(s,data);
  while(s.dialogue) s=interactVillage(s,data,maps,dialogueChoices(s.dialogue)?1:undefined);
  s={...s,mapId:'village',x:45,y:14,facing:'right'};
  s=interactVillage(s,data);
  while(s.dialogue) s=interactVillage(s,data);
  return recordTravel(s,walkVillage(s,'right'),data).state;
}
const move=(s,direction)=>recordTravel(s,walkVillage(s,direction),data);

test('every trail doorway, required object and NPC is reachable from its entry',()=>{
  for(const [id,start] of Object.entries({lower:[1,13],middle:[1,10],upper:[1,15],foothills:[1,8]})){
    const map=maps[id],queue=[start],seen=new Set();
    for(let i=0;i<queue.length;i++){
      const [x,y]=queue[i],position=x+','+y;
      if(seen.has(position)||!walkable(map,x,y))continue;
      seen.add(position);
      for(const [dx,dy] of Object.values(directions))queue.push([x+dx,y+dy]);
    }
    for(const door of map.doors)assert.ok(seen.has(door.x+','+door.y),id+' entrance to '+door.map);
    for(const npc of map.npcs)assert.ok(Object.values(directions).some(([dx,dy])=>seen.has((npc.x+dx)+','+(npc.y+dy))),npc.id);
  }
});

test('encounter counter persists across woodland doors and is frozen in the foothills',()=>{
  let state=depart();
  assert.equal(state.mapId,'lower');
  state=move(state,'right').state;
  const counter=state.encounter;
  assert.equal(counter.steps,1);
  assert.ok([6,7,8].includes(counter.threshold));
  const loaded=parseSave(serializeSave(state),data);
  assert.deepEqual(loaded.encounter,counter);
  assert.deepEqual(move({...state,x:44,y:10},'right').state.encounter,counter);
  const rocks=move({...state,mapId:'upper',x:44,y:8},'right').state;
  assert.equal(rocks.mapId,'foothills');
  assert.deepEqual(move(rocks,'right').state.encounter,counter);
  const village=move({...state,x:1,y:13,springs:{trail_spring:true}},'left').state;
  assert.deepEqual(village.springs,{});
  assert.equal(village.encounter.steps,0);
  assert.equal(village.encounter.threshold,null);
  assert.equal(move({...state,x:1,y:13},'up').state.steps,state.steps+1);
  assert.equal(move({...state,x:1,y:13},'down').encounter,null);
  assert.equal(move({...state,x:1,y:13,encounter:{...counter,steps:counter.threshold-1,trailQuarter:2}},'right').encounter.scripted,false);
});

test('Upper main trail adds one quarter credit while taking side paths earns full steps',()=>{
  const state={...depart(),mapId:'upper',x:2,y:15,encounter:{zone:'woodland',steps:1,threshold:5,seed:123}};
  const onTrail=move(state,'right').state;
  assert.equal(onTrail.encounter.trailQuarter,1);
  assert.equal(onTrail.encounter.steps,1);
  const restored=parseSave(serializeSave(onTrail),data);
  assert.deepEqual(restored.encounter,onTrail.encounter);
  const side={...restored,x:19,y:5};
  const offTrail=move(side,'up').state;
  assert.equal(offTrail.encounter.steps,2);
  assert.equal(offTrail.encounter.trailQuarter,1);
});

test('regional group sizes, monster marginal frequencies and expected XP match the design',()=>{
  const targets={lower:[.7,.3,0,14.625],middle:[.3,.6,.1,29.97],upper:[.1,.6,.3,62.37]};
  const marginals={
    lower:{green_slime:75,shadow_touched_squirrel:25},
    middle:{green_slime:30,shadow_touched_squirrel:30,green_bramble:25,shadow_touched_songbird:15},
    upper:{shadow_touched_squirrel:10,green_bramble:15,shadow_touched_songbird:15,amber_slime:20,autumn_bramble:25,shadow_touched_boar:15},
  };
  for(const [region,[one,two,three,xp]] of Object.entries(targets)){
    const groups=data.encounters[region].groups;
    const total=groups.reduce((n,g)=>n+g.weight,0);
    assert.deepEqual([1,2,3].map(size=>groups.filter(g=>g.enemies.length===size).reduce((n,g)=>n+g.weight,0)/total),[one,two,three]);
    const all=groups.reduce((n,g)=>n+g.enemies.length*g.weight,0);
    for(const [id,frequency] of Object.entries(marginals[region])){
      const count=groups.reduce((n,g)=>n+g.enemies.filter(enemy=>enemy===id).length*g.weight,0);
      assert.equal(count*100/all,frequency);
    }
    assert.equal(groups.reduce((n,g)=>n+g.weight*g.enemies.reduce((sum,id)=>sum+data.enemies[id].xp,0),0)/total,xp);
  }
});

test('guard cannot be fled, reward can only be collected once, and subsequent defeat preserves it',()=>{
  let state={...depart(),mapId:'middle',x:21,y:5};
  const original=state.party[1].stats.mp;
  assert.equal(collectGuardedTreasure(state,data),state);
  const begun=beginEncounter(state,data.encounters.guard_boar,data);
  assert.throws(()=>attemptFlee(begun.battle,data,begun.rng),/Cannot flee/);
  begun.battle.foes[0].hp=1;
  const won=resolvePartyRound(begun.battle,begun.battle.party.map(hero=>({
    actor:hero.id,skill:'attack',target:'enemy_0',
  })),data,begun.rng);
  state=finishEncounter(begun.state,won,'guard_boar');
  assert.equal(state.party[1].xp,36);
  assert.deepEqual(state.bestiary,[{id:'shadow_touched_boar',seen:1,defeated:1}]);
  state=collectGuardedTreasure(state,data);
  assert.equal(state.party[1].stats.mp,original+2);
  assert.equal(collectGuardedTreasure(state,data),state);
  const lost=beginEncounter(state,{enemies:['green_slime'],scripted:false},data);
  const defeated=finishEncounter(lost.state,{...lost.battle,outcome:'defeat',party:lost.battle.party.map(hero=>({...hero,hp:0,mp:0}))});
  assert.deepEqual(defeated.treasures,['boar_treasure']);
  assert.deepEqual(defeated.scriptedDefeats,['guard_boar']);
  assert.equal(defeated.party[1].stats.mp,original+2);
  assert.equal(defeated.party[1].mp,original+2);
  assert.equal(defeated.mapId,'home');
  const clearedTile={...state,x:22,y:5};
  assert.equal(parseSave(serializeSave(clearedTile),data).x,22);
});

test('spring restores rounded resources, consumes full-resource visits, and sets the checkpoint',()=>{
  for(const difficulty of ['easy','normal','hard']){
    const base=depart(difficulty);
    const spent={...base,mapId:'upper',x:40,y:8,party:base.party.map(hero=>({...hero,hp:1,mp:0}))};
    const recovered=recoverAtSpring(spent);
    if(difficulty==='hard'){
      assert.equal(recovered,spent);
      assert.equal(springAppearance(recovered),'spring-dry');
      continue;
    }
    assert.deepEqual(recovered.checkpoint,{mapId:'upper',x:40,y:8});
    const read=interactVillage({...spent,facing:'up'},data);
    const report=interactVillage(read,data);
    assert.deepEqual(report.dialogue.lines.map(line=>line[1]),recovered.party.map(hero=>
      hero.name+' restored '+(hero.hp-1)+' HP and '+hero.mp+' MP.'));
    assert.deepEqual(report.party,recovered.party);
    assert.equal(recovered.party[0].mp,Math.ceil(base.party[0].stats.mp*(difficulty==='easy'?1:.5)));
    assert.equal(springAppearance(recovered),difficulty==='easy'?'spring':'spring-used');
    if(difficulty==='normal'){
      assert.equal(recoverAtSpring(recovered),recovered);
      assert.equal(springAppearance(recoverAtSpring(base)),'spring-used');
    }
    const encounter=beginEncounter(recovered,{enemies:['green_slime'],scripted:false},data);
    const returned=finishEncounter(encounter.state,{...encounter.battle,outcome:'defeat'});
    assert.deepEqual(returned.springs,{});
    assert.equal(returned.mapId,'upper');
    assert.equal(returned.party[0].hp,returned.party[0].stats.hp);
  }
});

test('party resources persist between battles and successful escape grants no XP',()=>{
  const initial=depart('easy');
  initial.party[1].hp=0;
  initial.party[0].mp=1;
  const state=beginEncounter(initial,{enemies:['green_slime'],scripted:false},data);
  assert.equal(state.battle.party[1].hp,0);
  assert.equal(state.battle.party[0].mp,1);
  assert.ok(!availableSkills(state.battle.party[0],data).includes('power_slash'));
  const escaped=attemptFlee(state.battle,data,state.rng);
  const returned=finishEncounter(state.state,escaped);
  assert.equal(returned.party[1].hp,1);
  assert.equal(returned.party[0].mp,1);
  assert.equal(returned.party[0].xp,0);
  assert.equal(returned.bestiary[0].defeated,0);
});

test('approved XP table, revised threshold windows and existing save progress',()=>{
  const rewards=['green_slime','shadow_touched_squirrel','green_bramble','amber_slime','shadow_touched_songbird',
    'cave_beetle','autumn_bramble','shadow_touched_boar','iron_beetle','gaunt'];
  assert.deepEqual(rewards.map(id=>data.enemies[id].xp),[9,18,18,27,27,27,36,36,45,600]);
  for(const [id,oldMean] of Object.entries({lower:4.5,middle:4.5,upper:7})){
    const {steps:[min,max],stepWeights}=data.encounters[id];
    const weights=stepWeights??Array(max-min+1).fill(1);
    const total=weights.reduce((sum,w)=>sum+w,0);
    assert.equal(weights.length,max-min+1);
    assert.equal(weights.reduce((sum,w,i)=>sum+(min+i)*w,0)/total,1.5*oldMean+Number(id==='upper'));
  }
  const old=depart();
  old.party.forEach(hero=>{hero.xp=73;});
  old.encounter={zone:'woodland',steps:3,threshold:4,seed:123};
  const loaded=parseSave(serializeSave(old),data);
  assert.deepEqual(loaded.party.map(hero=>hero.xp),[73,73]);
  assert.deepEqual(loaded.encounter,old.encounter);
  assert.equal(move(loaded,'right').encounter.scripted,false);
});


test('purification carries the battle flag into saved exploration for the music selector',()=>{
  const state=depart();
  const {state:begun,battle}=beginEncounter(state,data.encounters.gaunt,data);
  const knockedOut=finishEncounter(begun,{...battle,outcome:'defeat'});
  assert.equal(knockedOut.radiantUnlocked,undefined);
  battle.foes.find(foe=>foe.definition==='gaunt').hp=1;
  battle.foes.find(foe=>foe.definition==='angel').mp=0;
  const won=resolvePartyRound(battle,battle.party.map(hero=>({
    actor:hero.id,skill:'attack',target:'enemy_0',
  })),data,()=>.5);
  assert.equal(won.radiantUnlocked,true);
  const finished=finishEncounter(begun,won);
  assert.equal(parseSave(serializeSave(finished),data).radiantUnlocked,true);
});
