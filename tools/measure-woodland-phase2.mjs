import {data as legacyData} from './simulate-trail.mjs';
import {dataForEdition} from '../src/data/game-editions.js';
import {woodlandEdition} from '../src/data/woodland-phase1.js';
import {awardXp,deriveStats} from '../src/engine/calculations.js';
import {findRoute} from '../src/engine/pathfinding.js';
import {interactVillage,mapForState,walkVillage} from '../src/engine/willowbrook.js';
import {advanceExplorationEvent} from '../src/engine/proximity-events.js';
import {beginEncounter,finishEncounter,recordTravel} from '../src/engine/woodland.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';

const data=dataForEdition(legacyData,woodlandEdition);
const direct=[
  {to:[47,12],exit:true,mark:'Ranger Encampment'},
  {to:[7,12],act:'up'},
  {to:[13,23],exit:true,mark:'Gathering Grounds'},
];
const detours=[
  {to:[34,13],act:'up',mark:'Gathering station'},
  {to:[39,13],exit:true},
  {to:[14,13],act:'right',mark:'Unfinished bridge'},
  {to:[0,13],exit:true},
  {to:[11,37],exit:true},
  {to:[10,12],act:'down',mark:'Hidden Hollow spring'},
  {to:[11,0],exit:true},
];
const boundary={to:[26,36],mark:'Deep Woodland boundary'};
const scenarios={direct:[...direct,boundary],exploratory:[...direct,...detours,boundary]};

// Script and travel semantics are production code. Every ordinary encounter
// is counted and credited as a victory to estimate reachable XP, independent
// of individual combat decisions, retreats, and defeat recovery.
function measure(seed,route) {
  let state=placeWoodlandPlaytest(woodlandPlaytestFixture(data,'entrance',1),'village',[45,14,'right']);
  state={...state,encounter:{...state.encounter,seed}};
  let encounters=0, manualSteps=0;
  const marks=[];
  function settle(){
    while(state.scriptedEvent)state=advanceExplorationEvent(state,mapForState(state));
    while(state.dialogue)state=interactVillage(state,data);
  }
  function move(direction){
    const previous=state;
    const travel=recordTravel(state,walkVillage(state,direction),data);
    state=travel.state;
    manualSteps+=state.steps-previous.steps;
    if(travel.encounter){
      encounters++;
      const {state:begun,battle}=beginEncounter(state,travel.encounter,data);
      const xp=battle.foes.reduce((sum,foe)=>sum+data.enemies[foe.definition].xp,0);
      const party=battle.party.map(actor=>{
        const progress=awardXp(actor,xp,data.balance);
        const stats=deriveStats(data.characters[actor.id],progress.level,data.balance,actor.bonuses,data.characters);
        return {...actor,...progress,stats,hp:stats.hp,mp:stats.mp};
      });
      state=finishEncounter(begun,{...battle,party,foes:battle.foes.map(foe=>({...foe,hp:0})),outcome:'victory'});
    }
    settle();
  }
  move('right'); // Leave Willowbrook through T1.
  for(const {to,exit,act,mark} of route){
    const mapId=state.mapId;
    const atGoal=()=>exit?state.mapId!==mapId:state.x===to[0]&&state.y===to[1];
    for(let attempts=0;!atGoal();attempts++){
      if(attempts>2)throw Error('Could not reach '+mapId+':'+to);
      const map=mapForState(state);
      const block=(x,y)=>[...map.doors,...map.boundaries].some(point=>
        point.x===x&&point.y===y&&(!exit||x!==to[0]||y!==to[1]));
      const path=findRoute(map,state,[to],{blocked:block});
      if(!path?.length)throw Error('No route to '+mapId+':'+to);
      for(const direction of path){
        const beforeSteps=state.steps;
        move(direction);
        if(atGoal()||state.steps>beforeSteps+1)break; // Re-route after the friendship staging walk.
      }
    }
    if(act){
      move(act); // Face the object without crossing its solid tile.
      state=interactVillage(state,data);
      settle();
    }
    if(mark)marks.push({mark,manualSteps,scriptedSteps:state.steps-manualSteps,encounters,
      level:state.party[0].level,xp:state.party[0].xp,spring:!!state.springs.hollow_spring});
  }
  return marks;
}

const mean=values=>+(values.reduce((sum,value)=>sum+value,0)/values.length).toFixed(2);
for(const [name,route] of Object.entries(scenarios)){
  const runs=Array.from({length:200},(_,index)=>measure(42000+index,route));
  console.log(JSON.stringify({name,normalSeeds:[42000,42199],milestones:runs[0].map((mark,i)=>{
    const results=runs.map(run=>run[i]);
    const count=results.map(row=>row.encounters);
    return {location:mark.mark,manualSteps:mark.manualSteps,scriptedSteps:mark.scriptedSteps,
      encounters:[Math.min(...count),Math.max(...count)],meanEncounters:mean(count),
      meanXp:mean(results.map(row=>row.xp)),levels:[...new Set(results.map(row=>row.level))].sort(),
      spring:mark.spring};
  })}));
}
