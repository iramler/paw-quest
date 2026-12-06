import {pathToFileURL} from 'node:url';
import {caveSpring,caveTreasure} from '../src/data/gaunt-cave.js';
import {readFileSync} from 'node:fs';
import {data as combatData,policy} from './simulate.mjs';
import {maps} from '../src/data/willowbrook.js';
import {walkable,directions} from '../src/engine/exploration.js';
import {newGame,dialogueChoices,interactVillage,walkVillage} from '../src/engine/willowbrook.js';
import {recordTravel,beginEncounter,finishEncounter,recoverAtSpring,collectGuardedTreasure} from '../src/engine/woodland.js';
import {attemptFlee,resolvePartyRound} from '../src/engine/party-battle.js';

export const data={...combatData,encounters:JSON.parse(readFileSync(new URL('../src/data/encounters.json',import.meta.url))).records};
const destinations={
  home:[7,8],village:[46,14],lower:[45,10],middle:[45,15],upper:[45,8],foothills:[26,9],
};
const caveDestinations={
  foothills:maps.foothills.doors.filter(d=>d.map==='cave_outer').map(d=>[d.x,d.y])[0],cave_outer:[28,6],cave_central:[30,9],cave_deep:[33,16],cave_recovery:[15,6],cave_treasure_room:[7,15],
};
const regions=['lower','middle','upper','foothills','cave_outer','cave_central','cave_deep'];
export function route(state,target,map=maps[state.mapId]) {
  const goal=target.join(','),start=[state.x,state.y];
  const queue=[[...start,[]]],seen=new Set([start.join(',')]);
  for(let i=0;i<queue.length;i++){
    const [x,y,path]=queue[i];
    if(x+','+y===goal)return path;
    for(const [dir,[dx,dy]] of Object.entries(directions)){
      const a=x+dx,b=y+dy,key=a+','+b;
      if(seen.has(key)||(!walkable(map,a,b)&&key!==goal))continue;
      if(map.doors.some(d=>d.x===a&&d.y===b)&&key!==goal)continue;
      seen.add(key);
      queue.push([a,b,[...path,dir]]);
    }
  }
  throw Error('No route to '+state.mapId+':'+goal);
}

export function departedParty(seed,difficulty) {
  let state=newGame(data,difficulty);
  while(state.dialogue) state=interactVillage(state,data);
  state={...state,opening:{...state.opening,titleSeen:true},quest:'escort',mapId:'elder',x:6,y:3,facing:'up',followers:[{id:'halo',x:6,y:4}]};
  state=interactVillage(state,data);
  while(state.dialogue)state=interactVillage(state,data,maps,dialogueChoices(state.dialogue)?1:undefined);
  state={...state,mapId:'village',x:45,y:14,facing:'right',encounter:{...state.encounter,seed}};
  state=interactVillage(state,data);
  while(state.dialogue) state=interactVillage(state,data);
  return state;
}

export function travel(seed,difficulty,exploratory,{policyName='coordinated',caveRoute,woodlandDetour='both'}={}) {
  let state=departedParty(seed,difficulty);
  const result={finished:false,battles:0,defeats:0,springs:0,guardWins:0,defeatRegions:{},peakHpLoss:0,peakMpLoss:0,regions:{},regularByRegion:{},specials:0,actions:0,caveHits:0,caveMinimum:0,caveDamage:0,caveMpSpent:0,caveSpecials:0,caveActions:0};
  const restored=()=>state.party.reduce((a,h)=>[a[0]+h.hp,a[1]+h.mp,a[2]+h.stats.hp,a[3]+h.stats.mp],[0,0,0,0]);
  function battle(configuration,guard){
    const begun=beginEncounter(state,configuration,data);
    let current=begun.battle;
    if (caveRoute==='challenge'&&state.encounter.zone==='gaunts_cave'&&state.party[0].level===4) {
      while(current.outcome==='active') current=attemptFlee(current,data,begun.rng);
    }
    while(current.outcome==='active'&&current.round<40){
      const events=[];
      current=resolvePartyRound(current,policy(current,policyName),data,begun.rng,events);
      const inCave=state.encounter.zone==='gaunts_cave';
      for(const event of events){
        if(inCave&&event.type==='impact'){
          for(const hit of (event.damage??[]).filter(hit=>['lyra','halo'].includes(hit.actor)&&hit.amount>0)){
            result.caveHits++;
            result.caveMinimum+=Number(hit.amount===1);
            result.caveDamage+=hit.amount;
          }
        }
        if(event.type!=='action'||!['lyra','halo'].includes(event.actor))continue;
        if(inCave){
          const mp=data.skills[event.skill]?.mp??0;
          result.caveActions++;
          result.caveSpecials+=Number(mp>0);
          result.caveMpSpent+=mp;
        }
        result.actions++;
        if(data.skills[event.skill]?.mp>0)result.specials++;
      }
    }
    if(current.outcome==='active')throw Error('Round cap exceeded');
    if(!guard){
      result.battles++;
      result.regularByRegion[state.mapId]=(result.regularByRegion[state.mapId]??0)+1;
    }
    if(current.outcome==='defeat'){
      result.defeats++;
      result.defeatRegions[state.mapId]=(result.defeatRegions[state.mapId]??0)+1;
    }
    if(guard&&current.outcome==='victory')result.guardWins++;
    const hp=current.party.reduce((n,h)=>n+h.hp,0),mp=current.party.reduce((n,h)=>n+h.mp,0);
    const maxHp=current.party.reduce((n,h)=>n+h.stats.hp,0),maxMp=current.party.reduce((n,h)=>n+h.stats.mp,0);
    result.peakHpLoss=Math.max(result.peakHpLoss,1-hp/maxHp);
    result.peakMpLoss=Math.max(result.peakMpLoss,1-mp/maxMp);
    state=finishEncounter(begun.state,current,guard);
    return current.outcome;
  }
  function resources() {
    return state.party.map(({id,level,xp,hp,mp,stats,bonuses})=>({id,level,xp,hp,mp,maxHp:stats.hp,maxMp:stats.mp,bonuses}));
  }
  function follow(target){
    for(const direction of route(state,target)){
      const previous=state;
      const traversed=recordTravel(previous,walkVillage(previous,direction),data);
      state=traversed.state;
      if(traversed.encounter&&battle(traversed.encounter)==='defeat')return false;
      if (previous.mapId==='foothills'&&state.mapId==='cave_outer') result.entry??=resources();
      if(previous.mapId!==state.mapId&&regions.includes(previous.mapId)){
        const [hp,mp,maxHp,maxMp]=restored();
        result.regions[previous.mapId]??={level:state.party[0].level,xp:state.party[0].xp,hp:100*hp/maxHp,mp:100*mp/maxMp};
      }
    }
    return true;
  }
  const visited=new Set();
  for(let pass=0;pass<40;pass++){
    if(result.defeats>5)break;
    if(state.mapId==='foothills'&&!caveRoute){
      if(!follow(destinations.foothills))continue;
      result.finished=true;
      break;
    }
    if(state.mapId==='gaunt_room'){
      result.finished=true;
      break;
    }
    if(caveRoute==='treasure'&&!state.treasures.includes(caveTreasure)){
      if(state.mapId==='cave_central'&&maps.cave_treasure_room){
        follow([17,0]);
        continue;
      }
      if(state.mapId==='cave_treasure_room'||state.mapId==='cave_central'){
        if(!follow(state.mapId==='cave_treasure_room'?[7,4]:[20,4]))continue;
        state=interactVillage({...state,facing:'right'},data);
        while(state.dialogue)state=interactVillage(state,data);
      }
    }
    if(caveRoute==='explore'&&state.mapId==='cave_deep'&&!visited.has('cave detour')){
      if(!follow([22,8])||!follow([5,9]))continue;
      visited.add('cave detour');
    }
    if(state.mapId==='cave_recovery'){
      if(!follow([7,8]))continue;
      result.beforeSpring=resources();
      const before=state;
      state=recoverAtSpring(state,caveSpring);
      if(state!==before)result.springs++;
    }
    if(state.mapId==='lower'&&exploratory&&woodlandDetour!=='south'&&!visited.has('pond')){
      if(!follow([17,26])||!follow([25,26])||!follow([34,7]))continue;
      visited.add('pond');
    }
    if(state.mapId==='middle'&&exploratory&&woodlandDetour!=='pond'&&!visited.has('south loop')){
      if(!follow([11,20])||!follow([20,25])||!follow([30,24])||!follow([27,10]))continue;
      visited.add('south loop');
    }
    if(state.mapId==='middle'&&exploratory&&!visited.has('guard')){
      if(!follow([21,5]))continue;
      visited.add('guard');
      result.guardApproach=resources();
      const outcome=battle(data.encounters.guard_boar,'guard_boar');
      if(outcome==='defeat')continue;
      state=collectGuardedTreasure(state,data);
    }
    if(state.mapId==='upper'&&difficulty!=='hard'&&!visited.has('spring')){
      if(!follow([40,8]))continue;
      const before=state;
      state=recoverAtSpring(state);
      if(state!==before)result.springs++;
      visited.add('spring');
    }
    if(!follow((caveRoute?caveDestinations[state.mapId]:undefined)??destinations[state.mapId]))continue;
  }
  const [hp,mp,maxHp,maxMp]=restored();
  return {...result,arrival:result.finished?resources():null,hp,maxHp,mp,maxMp,xp:state.party[0].xp,level:state.party[0].level};
}

if (process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) {
  const override=process.argv[4]?.split(',').map(Number);
  if (override?.length===6) for (const [i,id] of ['lower','middle','upper'].entries()) {
    data.encounters[id].steps=override.slice(i*2,i*2+2);
    delete data.encounters[id].stepWeights;
  }
  const policyName=process.argv[5]??'coordinated';
  if (!['basic','coordinated','specials'].includes(policyName)) throw Error('Unknown combat policy');
  const count=Number(process.argv[2]??200),base=Number(process.argv[3]??42000);
  const results=[];
  for(const difficulty of ['normal','easy','hard'])for(const exploratory of [false,true]){
    const trials=Array.from({length:count},(_,i)=>travel((base+i)>>>0,difficulty,exploratory,{policyName}));
    const complete=trials.filter(t=>t.finished);
    const mean=(xs,fn)=>xs.length?Number((xs.reduce((s,t)=>s+fn(t),0)/xs.length).toFixed(2)):null;
    results.push({
      difficulty,route:exploratory?'guard clearing':'direct',trials:count,completed:complete.length,
      battles:mean(complete,t=>t.battles),defeats:mean(trials,t=>t.defeats),trialsWithDefeat:trials.filter(t=>t.defeats).length,
      defeatRegions:Object.fromEntries(regions.slice(0,4).map(id=>[id,trials.reduce((n,t)=>n+(t.defeatRegions[id]??0),0)])),
      xp:mean(complete,t=>t.xp),level:mean(complete,t=>t.level),
      arrivalByRegion:Object.fromEntries(regions.slice(0,3).map(id=>[id,{
        encounters:mean(complete,t=>t.regularByRegion[id]??0),
        exitLevel:mean(complete,t=>t.regions[id]?.level??0),
        exitXp:mean(complete,t=>t.regions[id]?.xp??0),
        exitHpPercent:mean(complete,t=>t.regions[id]?.hp??0),
        exitMpPercent:mean(complete,t=>t.regions[id]?.mp??0),
      }])),
      specialActions:mean(complete,t=>t.specials),
      specialActionPercent:mean(complete,t=>t.actions?100*t.specials/t.actions:0),
      hpPercent:mean(complete,t=>100*t.hp/t.maxHp),mpPercent:mean(complete,t=>100*t.mp/t.maxMp),
      peakHpLossPercent:mean(complete,t=>100*t.peakHpLoss),peakMpLossPercent:mean(complete,t=>100*t.peakMpLoss),
      springs:mean(complete,t=>t.springs),guardWins:trials.reduce((sum,t)=>sum+t.guardWins,0),
    });
  }
  console.log(JSON.stringify({baseSeed:base,policy:policyName,thresholds:Object.fromEntries(regions.slice(0,3).map(id=>{
    const {steps,stepWeights}=data.encounters[id];return [id,{steps,stepWeights}];
  })),results},null,2));
}
