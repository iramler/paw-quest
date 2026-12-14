import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {buckSparring} from '../src/data/buck-sparring.js';
import {dataForEdition} from '../src/data/game-editions.js';
import {woodlandEdition} from '../src/data/woodland-phase1.js';
import {awakenRadiantBlade,canRadiant,resolvePartyRound} from '../src/engine/party-battle.js';
import {beginEncounter} from '../src/engine/woodland.js';

const base=Object.fromEntries(['balance','characters','combos','encounters','enemies','skills'].map(id=>
  [id,JSON.parse(readFileSync(new URL('../src/data/'+id+'.json',import.meta.url))).records]));
export const data=dataForEdition(base,woodlandEdition);
const strategies=['basic','offense','heal','tactics'];
const alive=party=>party.filter(hero=>hero.hp>0);
const knows=(hero,skill,config)=>hero.level>=config.skills[skill].level&&hero.mp>=config.skills[skill].mp;
const health=hero=>hero.hp/hero.stats.hp;
const damageEstimate=(hero,foe,multiplier=1)=>Math.max(1,(foe.stats.atk-.5*hero.stats.def)*multiplier);

function heroRoster(level,profile){
  const upgraded=profile!=='heartstone';
  const party=[
    {id:'lyra',level,bonuses:{hp:5,...(upgraded?{atk:4}:{})}},
    {id:'halo',level,bonuses:upgraded?{mp:2}:{}},
  ];
  if(profile==='escort')party.push({id:'angel',level});
  return party;
}

function planRound(battle,strategy,config){
  const [foe]=battle.foes;
  const targets=alive(battle.party);
  const commands=new Map(targets.map(hero=>{
    let skill='attack';
    if(strategy!=='basic'){
      if(hero.id==='lyra'&&knows(hero,'power_slash',config))skill='power_slash';
      if(hero.id==='halo'&&knows(hero,'holy_light',config))skill='holy_light';
    }
    return [hero.id,{actor:hero.id,skill,target:foe.id}];
  }));
  if(strategy==='basic'||strategy==='offense')return [...commands.values()];

  const useDefense=strategy==='tactics';
  const tactical=useDefense||strategy==='proactive';
  const earlyDuel=tactical&&targets.every(hero=>hero.level<3)&&targets.every(hero=>foe.stats.spd>hero.stats.spd);
  const available=new Map(targets.map(hero=>[hero.id,hero.hp]));
  // Decisions use visible HP, MP and relative speed. They never read the
  // battle RNG or predict its next target.
  const mostInjured=()=>targets.slice().sort((a,b)=>
    available.get(a.id)/a.stats.hp-available.get(b.id)/b.stats.hp)[0];
  const likelyHit=hero=>damageEstimate(hero,foe);
  const canFinish=commands.size===targets.length&&[...commands.values()].every(command=>command.skill!=='defend')&&
    targets.reduce((sum,hero)=>sum+Math.max(1,(hero.stats.atk-.5*foe.stats.def)*
      config.skills[commands.get(hero.id).skill].multiplier),0)*.90>=foe.hp;
  if(tactical&&canFinish&&targets.every(hero=>hero.stats.spd>foe.stats.spd))return [...commands.values()];

  if(tactical&&canRadiant(battle,config)&&targets.filter(hero=>health(hero)<.63).length===0){
    const combined=[commands.get('lyra'),commands.get('halo')];
    const [lyra,halo]=battle.party;
    const power=hero=>Math.max(1,hero.stats.atk-.5*foe.stats.def);
    const separate=power(lyra)*config.skills[combined[0].skill].multiplier+power(halo)*config.skills[combined[1].skill].multiplier;
    const radiant=2*power(lyra)+power(halo);
    if(radiant>=separate*.70&&(!canFinish||foe.hp<=radiant*.90)){
      commands.delete('halo');
      commands.set('lyra',{actor:'lyra',skill:'radiant_blade',target:foe.id});
      return [...commands.values()];
    }
  }

  const healers=targets.filter(hero=>hero.id==='halo'||tactical&&(hero.id==='angel'||hero.id==='lyra'));
  healers.sort((a,b)=>Number(b.id==='halo')-Number(a.id==='halo')||Number(b.id==='angel')-Number(a.id==='angel'));
  for(const hero of healers){
    const skill=hero.id==='lyra'?'lyra_heal':'halo_heal';
    if(!knows(hero,skill,config))continue;
    const hurt=earlyDuel&&hero.hp<=likelyHit(hero)*1.3?hero:mostInjured();
    const projected=available.get(hurt.id);
    const threshold=tactical ? .73 : .52;
    const needsHealing=projected<hurt.stats.hp*threshold||tactical&&projected<likelyHit(hurt)*(earlyDuel?1.50:1.85);
    if(!needsHealing)continue;
    const deficits=targets.map(member=>member.stats.hp-available.get(member.id));
    const waveUseful=hero.id==='halo'&&tactical&&knows(hero,'healing_wave',config)&&
      deficits.filter((loss,i)=>loss>=targets[i].stats.hp*.26).length>=2;
    if(waveUseful){
      commands.set(hero.id,{actor:hero.id,skill:'healing_wave'});
      for(const member of targets)available.set(member.id,Math.min(member.stats.hp,
        available.get(member.id)+Math.ceil(member.stats.hp*.30)));
    } else {
      commands.set(hero.id,{actor:hero.id,skill,target:hurt.id});
      available.set(hurt.id,Math.min(hurt.stats.hp,projected+Math.ceil(hurt.stats.hp*.40)));
    }
  }
  if(useDefense)for(const hero of targets){
    const isStriking=commands.get(hero.id).target===foe.id;
    const healingIncoming=available.get(hero.id)>hero.hp;
    if(isStriking&&healingIncoming&&hero.hp<likelyHit(hero)*(earlyDuel?1.10:1.45)&&
      (foe.stats.spd>=hero.stats.spd||available.get(hero.id)<likelyHit(hero)*2)){
      commands.set(hero.id,{actor:hero.id,skill:'defend'});
    }
  }
  const halo=targets.find(hero=>hero.id==='halo');
  const lyraAttack=commands.get('lyra')?.target===foe.id;
  const canClose=lyraAttack&&foe.hp<=2*Math.max(1,battle.party[0].stats.atk-.5*foe.stats.def);
  if(useDefense&&earlyDuel&&halo&&canClose&&halo.hp<likelyHit(halo)*1.10){
    commands.set('halo',{actor:'halo',skill:'defend'});
  }
  if(useDefense&&foe.definition===buckSparring.standard.enemy&&battle.round===2&&commands.has('lyra')){
    commands.set('lyra',{actor:'lyra',skill:'defend'});
  }
  return [...commands.values()];
}

export function simulate({tier,level,strategy,difficulty='normal',profile=
    tier==='master'?'escort':tier==='gaunt'?'upgraded':'heartstone',runs=1000,firstSeed=1,opponent}){
  const practice=buckSparring[tier];
  const config=opponent?{...data,enemies:{...data.enemies,[practice.enemy]:opponent}}:data;
  const rounds=[],winningRounds=[];
  let wins=0,heals=0,guards=0,combos=0,waves=0,partyMp=0,buckMp=0;
  for(let seed=firstSeed;seed<firstSeed+runs;seed++){
    const party=heroRoster(level,profile);
    const game={party,difficulty,radiantUnlocked:tier==='master',encounter:{seed}};
    // Practice starts fully restored. beginEncounter derives the same full
    // resources from the roster when a current resource is absent.
    const encounter=tier==='gaunt'?config.encounters.gaunt:{enemies:[practice.enemy],scripted:true};
    let {battle,rng}=beginEncounter(game,encounter,config,{bossStory:tier==='gaunt'});
    const originalMp=battle.foes[0].mp;
    while(battle.outcome==='active'&&battle.round<120){
      const planned=planRound(battle,strategy,config);
      const beforeMp=battle.party.reduce((sum,hero)=>sum+hero.mp,0);
      battle=resolvePartyRound({...battle,log:[]},planned,config,rng);
      partyMp+=Math.max(0,beforeMp-battle.party.reduce((sum,hero)=>sum+hero.mp,0));
      for(const line of battle.log){
        if(/^(Lyra|Halo|Angel) uses heal\.$/.test(line))heals++;
        if(/^(Lyra|Halo|Angel) uses healing wave\.$/.test(line)){heals++;waves++;}
        if(/^(Lyra|Halo|Angel) defends/.test(line))guards++;
        if(line==='Lyra and Halo unleash Radiant Blade!')combos++;
      }
    }
    if(battle.outcome==='awakening')battle=awakenRadiantBlade(battle,config);
    rounds.push(battle.round);
    if(battle.outcome==='victory'){wins++;winningRounds.push(battle.round);}
    buckMp+=Math.max(0,originalMp-battle.foes[0].mp);
  }
  const median=values=>values.length?values.sort((a,b)=>a-b)[Math.floor((values.length-1)/2)]:null;
  const mean=value=>Number((value/runs).toFixed(2));
  return {tier,level,profile,difficulty,strategy,runs,wins,rounds:median(rounds),winRounds:median(winningRounds),
    heals:mean(heals),guards:mean(guards),waves:mean(waves),combos:mean(combos),partyMp:mean(partyMp),opponentMp:mean(buckMp)};
}

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const runs=Number(process.argv[2]??1000);
  const selected=process.argv[3];
  for(const tier of ['standard','advanced','master','gaunt']){
    if(selected&&tier!==selected)continue;
    const levels=tier==='standard'?[1]:tier==='advanced'?[1,2]:[4,5,6,7,8];
    for(const level of levels)for(const strategy of tier==='advanced'?[...strategies,'proactive']:strategies){
      console.log(JSON.stringify(simulate({tier,level,strategy,runs})));
    }
    for(const difficulty of ['easy','hard'])for(const level of (tier==='master'||tier==='gaunt'?[5,6,7]:[1])){
      console.log(JSON.stringify(simulate({tier,level,strategy:'tactics',difficulty,runs})));
    }
    if(tier==='master')for(const level of [1,2,3]){
      console.log(JSON.stringify(simulate({tier,level,strategy:'tactics',runs})));
    }
    if(tier==='master')for(const profile of ['heartstone','upgraded'])for(const level of [5,6,7,8]){
      console.log(JSON.stringify(simulate({tier,level,profile,strategy:'tactics',runs})));
    }
  }
}
