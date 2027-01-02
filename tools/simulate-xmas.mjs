import {battleXpForActor} from '../src/engine/individual-xp.js';
import {awardEnhancement} from '../src/engine/woodland-phase1.js';
import {data as legacyData} from './simulate-trail.mjs';
import {withPlaytestProgression,dataForEdition} from '../src/data/game-editions.js';
import {beetleGuard,boarGuard,entranceId,rockyFoothillsId,woodlandEdition} from '../src/data/woodland-phase1.js';
import {awardXp,cumulativeXp} from '../src/engine/calculations.js';
import {findRoute} from '../src/engine/pathfinding.js';
import {advanceExplorationEvent} from '../src/engine/proximity-events.js';
import {beginEncounter,finishEncounter,recordTravel,releaseDeferredEncounter} from '../src/engine/woodland.js';
import {interactVillage,mapForState,walkVillage} from '../src/engine/willowbrook.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';
import {resolvePartyRound,attemptFlee,letGo} from '../src/engine/party-battle.js';
import {policy} from './simulate.mjs';

function arrival(seed,style) {
  let state=woodlandPlaytestFixture(data,'deep-first',1);
  state=placeWoodlandPlaytest({...state,encounter:{...state.encounter,seed}},entranceId);

  if(state.difficulty!=='normal'||state.party.some(actor=>actor.level!==1||actor.xp))throw Error('Unexpected fixture');
  const results={rolls:0,battles:0,ran:0,let:0,guards:0,retries:0,fled:0,boost:[0,0]};
  function win(encounter,id) {
    const begun=beginEncounter(state,encounter,data);
    const release=style!=='grind'&&style!=='extreme'&&begun.battle.letGo;
    if(release)results.let++;
    if(id)results.guards++;
    else results.rolls++;
    let battle=begun.battle;
    if(!id&&!release)results.battles++;
    // Isolate progression from healing and checkpoint choices. Restore before
    // each fight, including retries. No XP for defeats or attempts to flee.
    if(release)battle=letGo(battle,data);
    else {
      for(let attempt=0;attempt<100;attempt++){
        battle=structuredClone(begun.battle);
        for(const actor of battle.party){actor.hp=actor.stats.hp;actor.mp=actor.stats.mp;}
        if(style==='flee'&&!id&&!attempt&&results.battles%3===0){
          battle=attemptFlee(battle,data,begun.rng);
          if(battle.outcome==='fled'){results.fled++;break;}
        }
        while(battle.outcome==='active'&&battle.round<60){
          battle=resolvePartyRound(battle,policy(battle,'coordinated',data),data,begun.rng);
        }
        if(battle.outcome==='victory')break;
        results.retries++;
      }
      if(battle.outcome==='victory'&&battle.individualXp){
        // Compare the same victory with no below-target bonus, keeping
        // participation, over-level penalties and rounding unchanged.
        for(const [i,actor] of battle.party.entries()){
          const level=battle.individualXp.startingLevels[actor.id];
          const enemies=Object.fromEntries(battle.foes.map(({definition:id})=>{
            const enemy=data.enemies[id];
            return [id,{...enemy,xpTargetLevel:Math.min(level,enemy.xpTargetLevel??enemy.level)}];
          }));
          results.boost[i]+=battleXpForActor(battle,actor,data)-battleXpForActor(battle,actor,{...data,enemies});
        }
      }
      if(!['victory','fled'].includes(battle.outcome))throw new StalledRoute(state.mapId);
    }
    state=finishEncounter(begun.state,battle,id);
  }
  function go(goal,destination) {
    for(let attempt=0;attempt<8;attempt++){
      const map=mapForState(state);
      const goals=destination?map.doors.filter(door=>door.map===destination).map(({x,y})=>[x,y]):[goal];
      const key=[state.mapId,state.x,state.y,goals,state.scriptedDefeats,state.treasures].join();
      const path=routes.get(key)??findRoute(map,state,goals,{blocked:(x,y)=>map.doors.some(door=>
        door.x===x&&door.y===y&&door.map!==destination)});
      routes.set(key,path);
      if(!path)throw new Error('Unreachable '+[state.mapId,state.x,state.y,goal]);
      for(const direction of path){
        const before=state;
        const result=recordTravel(state,walkVillage(state,direction),data);
        state=result.state;
        if(result.departing){results.ran++;results.rolls++;}
        if(result.encounter)win(result.encounter);
        while(state.scriptedEvent)state=advanceExplorationEvent(state,mapForState(state));
        while(state.dialogue)state=interactVillage(state,data);
        const released=releaseDeferredEncounter(state,data);
        state=released.state;
        if(released.departing){results.ran++;results.rolls++;}
        if(released.encounter)win(released.encounter);
        if(state.mapId!==before.mapId||state.steps>before.steps+1)break;
      }
      if(destination?state.mapId===destination:state.x===goal[0]&&state.y===goal[1])return;
    }
    throw new Error('Route diverged at '+[state.mapId,state.x,state.y,goal]);
  }
  function exit(destination) {
    const door=mapForState(state).doors.find(candidate=>candidate.map===destination);
    if(!door)throw new Error('No exit from '+state.mapId+' to '+destination);
    go([door.x,door.y],destination);
  }
  exit('ranger_encampment');
  exit('gathering_grounds');
  function mark(id){results[id]=state.party.map(a=>a.xp);}
  mark('gathering');
  const thorough=['thorough','grind','extreme'].includes(style);
  if(style!=='direct'){
    exit('beaver_workshop');exit('gathering_grounds');
    if(thorough||style==='moderate-boar'){
      exit('brookside_trail');go([13,29]);win(data.encounters[boarGuard],boarGuard);
      go([12,33]);state=awardEnhancement(state,'spiritstone',data);exit('gathering_grounds');
    }
    exit('hidden_hollow');go([10,12]);exit('gathering_grounds');
  }
  exit('deep_woodland');
  mark('deep');
  if(thorough){
    go([15,32]);go([44,20]);go([15,32]);
  }
  exit(rockyFoothillsId);
  mark('rocky');
  if(thorough||style==='moderate-beetle'){
    go([18,35]);win(data.encounters[beetleGuard],beetleGuard);
    go([18,38]);state=awardEnhancement(state,'mightstone',data);
  }
  if(style==='grind'||style==='extreme'){
    const limit=results.rolls+(style==='grind'?24:50);
    for(let laps=0;results.rolls<limit;laps++){
      if(laps>=40)throw Error('Unexpected encounter pacing');
      go([1,19]);go([18,35]);
    }
  }
  exit('gaunts_cave');
  go([18,11]);
  mark('gaunt');
  // Apply the existing boss award conditionally on victory. Do not fight Gaunt.
  if(results.guards===2&&state.treasures.length<2)throw Error('Missing enhancement');
  const boss=beginEncounter(state,data.encounters.gaunt,data,{bossStory:true}).battle;
  boss.outcome='victory';
  const shared=boss.foes.reduce((sum,a)=>sum+data.enemies[a.definition].xp,0);
  results.after=boss.party.map(a=>awardXp(a,boss.individualXp?battleXpForActor(boss,a,data):shared,data.balance).xp);

  return results;
}
class StalledRoute extends Error {}
const routes=new Map();
// 'old' replays the Session 1 Chapter 1 edition; 'double' is the literal
// XMAS-05 XP table. 'trial' is a simulation-only sensitivity check.
const mode=process.argv[3]??'session2';
if(!['old','double','trial','session2','calibrate'].includes(mode))throw Error('Expected old, double, trial, session2 or calibrate');
const chapter=dataForEdition(legacyData,woodlandEdition);
// Historical comparisons predate ordinary beetles in the Foothills.
if(!['session2','calibrate'].includes(mode))chapter.encounters[rockyFoothillsId]=chapter.encounters.upper;
const data=mode==='old'?chapter:withPlaytestProgression(chapter);
const guardPercent=mode==='calibrate'?Number(process.env.GUARD_PERCENT??data.encounters[boarGuard].xpPercent):100;
if(![100,150,200,250].includes(guardPercent))throw Error('Expected 100, 150, 200 or 250');
if(mode!=='old'){
  for(const id of [boarGuard,beetleGuard])data.encounters[id].xpPercent=guardPercent;
  if(mode==='session2')for(const enemy of Object.values(data.enemies))if(enemy.regularXp)enemy.regularXp=enemy.xp*85/100;
}
if(mode==='double'||mode==='trial'){
  data.balance.encounterInterval=2;
  for(const enemy of Object.values(data.enemies))if(enemy.regularXp)enemy.regularXp=enemy.xp*2;
}
if(mode==='trial'){
  // Evaluated offline only; do not ship these as game balance.
  const trial=[40,70,105,130,140];
  for(const enemy of Object.values(data.enemies))if(enemy.regularXp)enemy.regularXp=trial[enemy.level-1];
}
const samples=Number(process.argv[2]??64);
if(!Number.isSafeInteger(samples)||samples<1)throw Error('Expected a positive sample size');
const styles=['direct','moderate','flee','thorough','grind','extreme'];
if(mode==='calibrate')styles.splice(2,0,'moderate-boar','moderate-beetle');
for(const style of process.argv.slice(4).length?process.argv.slice(4):styles){
  if(!styles.includes(style))throw Error('Unknown route '+style);
  const runs=[],stalled={};
  for(let i=0;i<samples;i++){
    try { runs.push(arrival(42000+i,style)); }
    catch(error){
      if(!(error instanceof StalledRoute))throw error;
      stalled[error.message]=(stalled[error.message]??0)+1;
    }
  }
  if(!runs.length)throw Error('All runs stalled: '+JSON.stringify(stalled));
  const mean=key=>+(runs.reduce((s,r)=>s+r[key],0)/runs.length).toFixed(2);
  function quantiles(values){
    values.sort((a,b)=>a-b);
    return [.05,.5,.95].map(p=>values[Math.floor((values.length-1)*p)]);
  }
  function describe(milestone,index){
    const xp=runs.map(r=>r[milestone][index]);
    const levels=xp.map(n=>awardXp({level:1,xp:0},n,data.balance).level);
    const counts={};
    for(const level of levels)counts[level]=(counts[level]??0)+1;
    return {xp:quantiles(xp),counts};
  }
  const both=runs.filter(r=>r.gaunt.every(xp=>xp>=cumulativeXp(5,data.balance))).length;
  const over=runs.filter(r=>r.gaunt.some(xp=>xp>=cumulativeXp(7,data.balance))).length;
  console.log(JSON.stringify({mode,guardPercent,style,samples,arrivals:runs.length,stalled,both,over,
    rollRange:quantiles(runs.map(r=>r.rolls)),
    boost:[0,1].map(i=>quantiles(runs.map(r=>r.boost[i]))),
    split:runs.filter(r=>r.gaunt[0]!==r.gaunt[1]).length,...Object.fromEntries(['rolls','battles','ran','let','guards','retries','fled'].map(k=>[k,mean(k)])),
    ...Object.fromEntries(['gathering','deep','rocky','gaunt','after'].map(key=>[key,[describe(key,0),describe(key,1)]]))}));
}

// Keep route XP conditional on victory; benchmark the actual scripted fight
// separately so unsuccessful attempts cannot select for higher arrival levels.
import {createRng} from '../src/engine/rng.js';
import {startPartyBattle,awakenRadiantBlade} from '../src/engine/party-battle.js';
if(mode==='calibrate'&&!process.argv.slice(4).length){
  for(const level of [3,4,5,6])for(const strategy of ['basic','specials','coordinated']){
    const outcomes={};
    for(let i=0;i<samples;i++){
      const rng=createRng(42000+i);
      const heroes=['lyra','halo'].map(id=>({id,level}));
      let battle=startPartyBattle(data,heroes,data.encounters.gaunt.enemies,{scripted:true,bossStory:true});
      while(battle.outcome==='active'&&battle.round<100){
        battle=resolvePartyRound(battle,policy(battle,strategy,data),data,rng);
      }
      battle=awakenRadiantBlade(battle,data);
      outcomes[battle.outcome]=(outcomes[battle.outcome]??0)+1;
    }
    console.log(JSON.stringify({level,strategy,samples,outcomes}));
  }
}
