import {data,policy} from './simulate.mjs';
import {createRng} from '../src/engine/rng.js';
import {startPartyBattle,resolvePartyRound} from '../src/engine/party-battle.js';
import {heal,cumulativeXp} from '../src/engine/calculations.js';

const trials=Number(process.argv[2]??1000),seed=Number(process.argv[3]??42);
if(!Number.isSafeInteger(trials)||trials<1||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid trials or seed');
const previous={
  ...data,
  enemies:{...data.enemies,gaunt:{...data.enemies.gaunt,level:6,stats:{hp:500,mp:30,atk:60,def:50,spd:35}}},
  skills:{...data.skills,power_slash:{...data.skills.power_slash,level:6},healing_wave:{...data.skills.healing_wave,level:6}},
};

function benchmark(build,level,{hp=1,mp=1,spring=false,atk=0,bonusMp=0,tactics='coordinated'}={}){
  const battleData=build==='previous'?previous:data;
  const totals={wins:0,rounds:0,winRounds:0,angelAlive:0,forcedHeals:0,mpSpent:0,damageTaken:0,timeouts:0};
  let start;
  for(let index=0;index<trials;index++){
    const rng=createRng((seed+index)>>>0);
    let battle=startPartyBattle(battleData,[
      {id:'lyra',level,bonuses:{hp:5,atk}}, {id:'halo',level,bonuses:{mp:bonusMp}},
    ],['gaunt','angel'],{difficulty:'normal',scripted:true});
    for(const hero of battle.party){
      hero.hp=Math.max(1,Math.floor(hero.stats.hp*hp));
      hero.mp=Math.floor(hero.stats.mp*mp);
      if(spring){
        hero.hp=heal(hero.hp,hero.stats.hp,.5);
        hero.mp=heal(hero.mp,hero.stats.mp,.5);
      }
    }
    start??=battle.party.map(({id,hp,mp})=>({id,hp,mp}));
    while(battle.outcome==='active'&&battle.round<100){
      const events=[];
      battle=resolvePartyRound(battle,policy(battle,tactics,battleData),battleData,rng,events);
      for(const event of events){
        if(event.type==='action'&&battleData.characters[event.actor])totals.mpSpent+=battleData.skills[event.skill]?.mp??0;
        if(event.type==='impact')for(const hit of event.damage??[]){
          if(battleData.characters[hit.actor])totals.damageTaken+=hit.amount;
        }
      }
    }
    totals.rounds+=battle.round;
    totals.angelAlive+=Number(battle.foes[1].hp>0);
    totals.forcedHeals+=battle.log.filter(line=>line.startsWith('Gaunt squeezes')).length;
    totals.timeouts+=Number(battle.outcome==='active');
    if(battle.outcome==='victory'){
      totals.wins++;
      totals.winRounds+=battle.round;
    }
  }
  return {build,level,hp,mp,spring,atk,bonusMp,tactics,start,
    winRate:totals.wins/trials,angelSurvival:totals.angelAlive/trials,
    meanRounds:totals.rounds/trials,meanWinningRounds:totals.wins?totals.winRounds/totals.wins:null,
    meanMpSpent:totals.mpSpent/trials,meanDamageTaken:totals.damageTaken/trials,
    meanForcedHeals:totals.forcedHeals/trials,timeouts:totals.timeouts};
}

const results=[];
for(const build of ['previous','revised']){
  const level=build==='previous'?6:5;
  for(const tactics of ['coordinated','specials']){
    for(const resources of [{},{mp:.75},{hp:.75,mp:.75},{hp:.5,mp:.25,spring:true},{hp:.25,mp:.1,spring:true}]){
      results.push(benchmark(build,level,{...resources,tactics}));
    }
  }
}
for(const level of [4,6,7,8])for(const tactics of ['coordinated','specials'])results.push(benchmark('revised',level,{tactics}));
for(const [atk,bonusMp] of [[2,0],[0,2],[2,2]])for(const mp of [1,.75]){
  results.push(benchmark('revised',5,{atk,bonusMp,mp}));
}
console.log(JSON.stringify({trials,seed,
  xpMilestones:Object.fromEntries([4,5,6,7,8].map(level=>[level,cumulativeXp(level,data.balance)])),results},null,2));
