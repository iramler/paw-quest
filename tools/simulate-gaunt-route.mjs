import {pathToFileURL} from 'node:url';
import {data,travel} from './simulate-trail.mjs';
import {policy} from './simulate.mjs';
import {arrivalFixtures} from './cave-arrival-fixtures.mjs';
import {createRng} from '../src/engine/rng.js';
import {awakenRadiantBlade,availableSkills,resolvePartyRound,startPartyBattle} from '../src/engine/party-battle.js';

export function bossCommands(battle,style) {
  if (style==='coordinated') return policy(battle,style);
  const [gaunt,captive]=battle.foes;
  const conscious=battle.party.filter(a=>a.hp>0);
  const weakest=conscious.reduce((a,b)=>a.hp/a.stats.hp<=b.hp/b.stats.hp?a:b);
  return conscious.map(a=>{
    const skills=availableSkills(a,data);
    const has=id=>skills.includes(id);
    const heal=a.id==='halo'?'halo_heal':'lyra_heal';
    const attack=(skill='attack',target=gaunt.id)=>({actor:a.id,skill,target});
    // Deliberately unsafe negative control. Protecting the captive remains
    // the sensible strategy in both comparison policies.
    if (style==='captive-risk') {
      if (a.id==='lyra'&&has('sweeping_slash')) return {actor:a.id,skill:'sweeping_slash'};
      return attack('attack',captive.id);
    }
    if (a.id==='halo'&&has('healing_wave')&&conscious.length===2&&
        conscious.every(p=>p.hp/p.stats.hp<=.66)) return {actor:a.id,skill:'healing_wave'};
    if (has(heal)&&weakest.hp/weakest.stats.hp<=.56&&
        (a.id==='halo'||weakest.hp/weakest.stats.hp<=.31||!conscious.some(p=>p.id==='halo'&&p.mp>=3))) {
      return attack(heal,weakest.id);
    }
    if (has('power_slash')&&(gaunt.hp<=190||a.mp>=12)) return attack('power_slash');
    if (has('holy_light')&&a.mp>=12&&gaunt.hp<=95&&captive.mp<3) return attack('holy_light');
    return attack();
  });
}

export function fight(party,difficulty,seed,style) {
  const rng=createRng(seed>>>0);
  let battle=startPartyBattle(data,party,data.encounters.gaunt.enemies,{difficulty,bossStory:true});
  while (battle.outcome==='active'&&battle.round<120) {
    battle=resolvePartyRound(battle,bossCommands(battle,style),data,rng);
  }
  return battle.outcome==='awakening'?awakenRadiantBlade(battle,data):battle;
}

const mean=values=>values.length?Math.round(100*values.reduce((a,b)=>a+b,0)/values.length)/100:null;
function quantiles(values) {
  if (!values.length) return null;
  const sorted=values.toSorted((a,b)=>a-b);
  return [.1,.5,.9].map(q=>sorted[Math.floor((sorted.length-1)*q)]);
}
function summarize(fights) {
  const won=fights.filter(b=>b.outcome==='victory'),lost=fights.filter(b=>b.outcome==='defeat');
  const captive=lost.filter(b=>b.failure==='captive').length;
  return {count:fights.length,victory:won.length,ordinaryDefeat:lost.length-captive,captiveFailure:captive,
    unfinished:fights.length-won.length-lost.length,rounds:quantiles(fights.map(b=>b.round)),
    winRounds:quantiles(won.map(b=>b.round)),failureGauntHp:quantiles(lost.map(b=>b.foes[0].hp)),
    captiveHp:quantiles(fights.map(b=>b.foes[1].hp)),captiveMp:quantiles(fights.map(b=>b.foes[1].mp)),
    meanForcedHeals:mean(fights.map(b=>b.log.filter(line=>line.startsWith('Gaunt squeezes')).length)),
    winResources:Object.fromEntries(['lyra','halo'].map(id=>[id,Object.fromEntries(['hp','mp'].map(stat=>
      [stat,quantiles(won.map(b=>b.party.find(a=>a.id===id)[stat]))]))])),
  };
}
if (process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const count=Number(process.argv[2]??300),base=Number(process.argv[3]??42000);
  if (!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(base)||base<0||base+count>2**32) throw Error('Expected trial count and uint32 seed');
  const styles=['coordinated','conserve'];
  const scenarios=[];
  for (const {name,save} of arrivalFixtures()) for (const style of styles) {
    scenarios.push({name,style,...summarize(Array.from({length:count},(_,i)=>fight(save.party,save.difficulty,base+i,style)))});
  }
  for (const difficulty of ['normal','easy','hard']) {
    const arrivals=Array.from({length:count},(_,i)=>travel(base+i,difficulty,false,{caveRoute:'direct'}).arrival)
      .map((party,i)=>({party,i})).filter(r=>r.party);
    const groups=[
      ['all',arrivals],['level5',arrivals.filter(r=>r.party[0].level===5)],
      ['depleted-quarter',arrivals.toSorted((a,b)=>{
        const fraction=r=>r.party.reduce((sum,p)=>sum+(p.hp/p.maxHp+p.mp/p.maxMp)/4,0);
        return fraction(a)-fraction(b);
      }).slice(0,Math.ceil(arrivals.length/4))],
    ];
    for (const [group,items] of groups) for (const style of styles) {
      scenarios.push({name:`actual-${difficulty}-${group}`,style,entry:Object.fromEntries(['lyra','halo'].map((id,i)=>[id,
        Object.fromEntries(['hp','mp','level'].map(stat=>[stat,quantiles(items.map(({party})=>party[i][stat]))]))])),
        ...summarize(items.map(({party,i})=>fight(party,difficulty,(base+i)^0xa36d15e7,style)))});
    }
  }
  const fixture=[...arrivalFixtures()].find(({name})=>name==='gaunt-l5-heartstone-full').save;
  scenarios.push({name:'unsafe-targeting-control',style:'captive-risk',
    ...summarize(Array.from({length:count},(_,i)=>fight(fixture.party,'normal',base+i,'captive-risk')))});
  console.log(JSON.stringify({count,base,scenarios},null,2));
}
