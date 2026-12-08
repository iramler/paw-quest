// The route runner supplies input counts, engine events, and animation lengths.
// Reading, decision, and optional-exploration allowances are human assumptions.
import {spawnSync} from 'node:child_process';
import {movementDelay} from '../src/ui/accessibility-settings.js';

const profiles=[
  {name:'Direct',detour:false,run:.50,speed:1.5,wordsPerMinute:175,pagePause:.55,roundChoice:4,enemyRead:1.1,
    extraBattles:0,extraTiles:0,extraPages:5,menuMinutes:4,recoveryMinutes:1},
  {name:'Exploratory',detour:true,run:.25,speed:1,wordsPerMinute:145,pagePause:.80,roundChoice:7,enemyRead:1.8,
    extraBattles:5,extraTiles:180,extraPages:45,menuMinutes:8,recoveryMinutes:3},
  {name:'Slower first-time',detour:true,run:.05,speed:1,wordsPerMinute:105,pagePause:1.3,roundChoice:13,enemyRead:2.8,
    extraBattles:8,extraTiles:400,extraPages:85,menuMinutes:15,recoveryMinutes:12},
];

const count=Number(process.argv[2]??18),seedBase=Number(process.argv[3]??42000);
if(!Number.isSafeInteger(count)||count<1||!Number.isSafeInteger(seedBase)||seedBase<0||seedBase+count>2**32) {
  throw Error('Expected trial count and uint32 starting seed.');
}
function counts(script){
  const c={moves:0,battles:0,rounds:0,animations:0,awakening:0,pages:0,words:0,announcements:0,levels:0};
  function page(text){
    c.pages++;
    c.words+=text.trim().split(/\s+/).filter(Boolean).length;
  }
  for(const entry of script){
    if(entry.type==='move')c.moves+=entry.directions.length;
    if(entry.type==='dialogue')page(entry.text);
    if(entry.type==='battle'){
      c.battles++;
      c.rounds+=entry.rounds.length;
      c.animations+=entry.timing.animationMs/1000;
      c.awakening+=entry.timing.awakeningMs/1000;
      c.announcements+=entry.timing.enemyAnnouncements;
      c.levels+=entry.timing.levels;
      for(const text of entry.timing.scriptedPages)page(text);
    }
  }
  return c;
}
function estimate(c,p,variation){
  const walk=(movementDelay('walk')*(1-p.run)+movementDelay('run')*p.run)/1000;
  const movement=(c.moves+p.extraTiles*variation)*walk*1.12;
  const extra=p.extraBattles*variation, battles=c.battles+extra;
  const rounds=c.rounds+extra*c.rounds/c.battles;
  const rate=p.speed===1?.72:p.speed;
  const battle=(c.animations+c.animations/c.battles*extra)/rate+c.awakening/.5+
    battles*(1.45/p.speed+.70+2.4)+rounds*p.roundChoice*variation+
    (c.announcements+extra*c.announcements/c.battles)*p.enemyRead*variation+c.levels*9;
  const pages=c.pages+p.extraPages*variation,words=c.words+p.extraPages*variation*11;
  const dialogue=words/p.wordsPerMinute*60*variation+pages*p.pagePause*variation;
  return (movement+battle+dialogue)/60+(p.menuMinutes+p.recoveryMinutes)*variation;
}
const quantile=(values,q)=>values.toSorted((a,b)=>a-b)[Math.floor((values.length-1)*q)];
const sample={direct:[],detour:[]};
for(const [name,args] of [['direct',[]],['detour',['--treasure']]]){
  for(let i=0;i<count;i++){
    const run=spawnSync(process.execPath,['tools/production-playtest-route.mjs',seedBase+i,'--timing',...args],{encoding:'utf8'});
    if(run.error)throw run.error;
    if(run.status!==0){
      if(!run.stderr.includes('Timing route ended in a defeat.'))throw Error(run.stderr);
      continue;
    }
    sample[name].push(counts(JSON.parse(run.stdout).script));
  }
}
const results=profiles.map(p=>{
  const outcomes=sample[p.detour?'detour':'direct'];
  if(!outcomes.length)throw Error('No completed route samples.');
  return {profile:p.name,samples:outcomes.length,
    medianEngineCounts:Object.fromEntries(Object.keys(outcomes[0]).map(key=>[key,quantile(outcomes.map(c=>c[key]),.5)])),
    estimatedMinutes:[.78,1,1.30].map((variation,i)=>
      Math.round(quantile(outcomes.map(c=>estimate(c,p,variation)),[.1,.5,.9][i]))),assumptions:p};
});
console.log(JSON.stringify({count,seedBase,difficulty:'normal',results},null,2));
