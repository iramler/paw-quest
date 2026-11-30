import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createRng} from '../src/engine/rng.js';
import {startPartyBattle,resolvePartyRound,availableSkills,effectiveStat} from '../src/engine/party-battle.js';
export const data=Object.fromEntries(['characters','enemies','skills','balance','combos'].map(k=>[k,JSON.parse(readFileSync(new URL('../src/data/'+k+'.json',import.meta.url))).records]));
export function policy(state,name,battleData=data){
 const foes=state.foes.filter(a=>a.hp>0&&a.definition!=='angel'),party=state.party.filter(a=>a.hp>0);
 const target=foes.reduce((a,b)=>a.hp<=b.hp?a:b);
 const missing=a=>a.stats.hp-a.hp;
 const weakest=party.reduce((a,b)=>a.hp/a.stats.hp<=b.hp/b.stats.hp?a:b);
 return party.map(a=>{
 const skills=availableSkills(a,battleData),has=id=>skills.includes(id);
 const heal=a.id==='halo'?'halo_heal':'lyra_heal';
 if(name!=='basic'){
 if(has('healing_wave')&&party.length===2&&party.every(p=>missing(p)>=Math.ceil(.25*p.stats.hp)))return {actor:a.id,skill:'healing_wave'};
 if(has(heal)&&weakest.hp/weakest.stats.hp<.55&&(a.id==='halo'||name==='coordinated'&&(!party.some(p=>p.id==='halo'&&p.mp>=3)||weakest.hp/weakest.stats.hp<.25)))return {actor:a.id,skill:heal,target:weakest.id};
 if(has('power_slash')&&!a.entangled)return {actor:a.id,skill:'power_slash',target:target.id};
 if(has('holy_light')&&(name==='specials'||a.entangled))return {actor:a.id,skill:'holy_light',target:target.id};
 if(!state.boss&&has('sweeping_slash')&&!a.entangled&&foes.length>=3)return {actor:a.id,skill:'sweeping_slash'};
 }
 return {actor:a.id,skill:'attack',target:target.id};
 });
}
export function simulate(config,{trials=1000,seed=42}={}){
 if(!Number.isSafeInteger(trials)||trials<1||!Number.isInteger(seed)||seed<0||seed>0xffffffff)throw Error('Invalid trials or seed');
 const battleData=config.angelHeal===undefined?data:{...data,balance:{...data.balance,gaunt:{...data.balance.gaunt,heal:config.angelHeal}}};
 const totals={victory:0,defeat:0,fled:0,timeout:0,rounds:0,koAtEnd:0,hp:0,mp:0,xp:0,angelSurvived:0,gauntHeals:0};
 for(let i=0;i<trials;i++){
 let s=startPartyBattle(battleData,config.heroes,config.enemies,{difficulty:config.difficulty??'normal'});for(const a of s.party){a.hp=Math.max(1,Math.floor(a.stats.hp*(config.startHP??1)));a.mp=Math.floor(a.stats.mp*(config.startMP??1));}const rng=createRng((seed+i)>>>0),xp=s.party.reduce((v,a)=>v+a.xp,0);
 while(s.outcome==='active'&&s.round<100)s=resolvePartyRound(s,policy(s,config.policy),battleData,rng);
 totals[s.outcome==='active'?'timeout':s.outcome]++;totals.rounds+=s.round;
 totals.koAtEnd+=s.party.filter(a=>!a.hp).length;totals.hp+=s.party.reduce((v,a)=>v+a.hp,0);totals.mp+=s.party.reduce((v,a)=>v+a.mp,0);totals.xp+=s.party.reduce((v,a)=>v+a.xp,0)-xp;
 totals.angelSurvived+=Number(s.foes.some(a=>a.definition==='angel'&&a.hp>0));totals.gauntHeals+=s.log.filter(l=>l.startsWith('Gaunt squeezes')).length;
 }
 return {config,trials,seed,totals,winRate:totals.victory/trials,meanRounds:totals.rounds/trials,meanEndingHP:totals.hp/trials,meanEndingMP:totals.mp/trials,meanXP:totals.xp/trials,meanGauntHeals:totals.gauntHeals/trials};
}
export function scenarios(){const out=[];for(const level of [5,6,7,8])for(const policy of ['basic','specials','coordinated'])for(const hp of [0,5])out.push({heroes:[{id:'lyra',level,bonuses:{hp}},{id:'halo',level}],enemies:['gaunt','angel'],policy,difficulty:'normal'});for(const [level,enemies] of [[1,['green_slime']],[3,['green_bramble','shadow_touched_squirrel']],[5,['iron_beetle','shadow_touched_boar']]])for(const policy of ['basic','specials','coordinated'])out.push({heroes:[{id:'lyra',level},{id:'halo',level}],enemies,policy,difficulty:'normal'});return out;}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const trials=Number(process.argv[2]??1000),seed=Number(process.argv[3]??42);console.log(JSON.stringify({schemaVersion:1,engineVersion:JSON.parse(readFileSync(new URL('../package.json',import.meta.url))).version,revision:process.env.GITHUB_SHA??null,results:(process.argv[4]==='starting-resources'?resourceScenarios():process.argv[4]==='angel-heal-fine'?angelHealFineScenarios():process.argv[4]==='angel-heal'?angelHealScenarios():scenarios()).map(c=>simulate(c,{trials,seed}))},null,2));}

export function angelHealScenarios(){return scenarios().filter(c=>c.enemies[0]==='gaunt'&&c.heroes[0].bonuses.hp===5&&c.policy!=='basic').flatMap(c=>[.1,.15,.2].map(angelHeal=>({...c,angelHeal})));}

export function angelHealFineScenarios(){return angelHealScenarios().filter(c=>[6,7].includes(c.heroes[0].level)&&c.angelHeal===.2).flatMap(c=>[.16,.175,.185].map(angelHeal=>({...c,angelHeal})));}

export function resourceScenarios(){return angelHealScenarios().filter(c=>[6,7].includes(c.heroes[0].level)&&c.angelHeal===.2).flatMap(c=>[.15,.16,.175].flatMap(angelHeal=>[[1,1],[1,.75],[1,.5],[.75,.75],[.75,.5]].map(([startHP,startMP])=>({...c,angelHeal,startHP,startMP}))));}
