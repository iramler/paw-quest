import {readFileSync} from 'node:fs';
import {dataForEdition} from '../src/data/game-editions.js';
import {woodlandEdition} from '../src/data/woodland-phase1.js';
import {buckPracticeId} from '../src/data/willowbrook-remediation.js';
import {startPartyBattle,resolvePartyRound} from '../src/engine/party-battle.js';
import {createRng} from '../src/engine/rng.js';
import {beginBuckPractice} from '../src/engine/buck-practice.js';
import {woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';
const raw=Object.fromEntries(['balance','characters','combos','encounters','enemies','skills'].map(id=>
  [id,JSON.parse(readFileSync(new URL('../src/data/'+id+'.json',import.meta.url))).records]));
const data=dataForEdition(raw,woodlandEdition);
const shell={...data,enemies:{...data.enemies,test_basic:{...data.enemies[buckPracticeId],ai:{attack:100}},test_ability:{...data.enemies[buckPracticeId],stats:{hp:999,mp:99,atk:17,def:12,spd:8},ai:{reckless_charge:100}}}};
const trials=12000;
for(const [i,difficulty] of ['easy','normal','hard'].entries()){
  const rng=createRng(20261213+i), stats={};
  for(const enemy of ['test_basic','test_ability']){
    const before=startPartyBattle(shell,[{id:'lyra',level:5},{id:'halo',level:5}],[enemy,enemy],{difficulty,radiantUnlocked:true});
    for(let j=0;j<trials;j++){
      const commands=j%2===0?[{actor:'lyra',skill:'attack',target:'enemy_0'},{actor:'halo',skill:'attack',target:'enemy_0'}]:
        [{actor:'lyra',skill:'sweeping_slash'},{actor:'halo',skill:'holy_light',target:'enemy_0'}];
      const events=[];
      resolvePartyRound(before,commands,shell,rng,events);
      for(const [index,event] of events.entries()){
        if(event.type!=='action')continue;
        const impact=events[index+1];
        if(impact?.type!=='impact')continue;
        const key=(event.actor.startsWith('enemy_')?'enemy':event.actor)+' '+event.skill;
        const result=stats[key]??={checks:0,crit:0};
        for(const hit of impact.damage??[]){result.checks++;result.crit+=hit.critical;}
      }
    }
  }
  console.log(difficulty,JSON.stringify(stats));
}
const buckData=stats=>({...data,enemies:{...data.enemies,[buckPracticeId]:{...data.enemies[buckPracticeId],stats}}});
const old=data.enemies[buckPracticeId].stats;
for(const level of [1,2]){
  const fixture=woodlandPlaytestFixture(data,'entrance',level);
  console.log('party',level,fixture.party.map(({id,stats,bonuses})=>({id,stats,bonuses})));
  for(const [name,stats] of [['current',old],['candidate',{...old,hp:168,atk:19,def:13}]]){
    const config=buckData(stats);
    for(const policy of ['attack','heal','heal-and-defend','defend']){
      const scenarios=[];
      for(let seed=1;seed<=1000;seed++){
        const {battle:initial,rng}=beginBuckPractice({...fixture,encounter:{...fixture.encounter,seed}},config);
        let battle=initial, heals=0, defended=0;
        while(battle.outcome==='active'&&battle.round<80){
          const commands=battle.party.filter(hero=>hero.hp>0).map(member=>{
            const {id,mp,hp}=member;
            if(policy==='heal-and-defend'&&battle.round===2&&id==='lyra')return {actor:id,skill:'defend'};
            if(policy==='defend')return {actor:id,skill:'defend'};
            const need=battle.party.filter(h=>h.hp>0&&h.hp<h.stats.hp*.73).sort((a,b)=>a.hp/a.stats.hp-b.hp/b.stats.hp)[0];
            if(id==='halo'&&policy!=='attack'&&need&&mp>=data.skills.halo_heal.mp)
              return {actor:id,skill:'halo_heal',target:need.id};
            if(policy==='heal-and-defend'&&id==='lyra'&&hp<member.stats.hp*.45&&battle.party[1].hp>0&&battle.party[1].mp>=data.skills.halo_heal.mp)
              return {actor:id,skill:'defend'};
            return {actor:id,skill:'attack',target:'enemy_0'};
          });
          const events=[];
          battle=resolvePartyRound(battle,commands,config,rng,events);
          heals+=events.filter(e=>e.type==='action'&&e.skill==='halo_heal').length;
          defended+=commands.filter(c=>c.skill==='defend').length;
        }
        scenarios.push([battle.round,battle.outcome,heals,defended,battle.party[0].hp,battle.party[1].hp]);
      }
      const rounds=scenarios.map(r=>r[0]).sort((a,b)=>a-b), average=key=>scenarios.reduce((sum,row)=>sum+row[key],0)/scenarios.length;
      console.log('buck',level,name,policy,JSON.stringify({p10:rounds[99],p50:rounds[499],p90:rounds[899],
        wins:scenarios.filter(r=>r[1]==='victory').length,heal:average(2),defend:average(3),lyra:average(4),halo:average(5)}));
    }
  }
}
