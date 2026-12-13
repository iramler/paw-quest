// Deterministic commands for the production browser run. Plans are generated
// with the same engine and map data, then played through the browser UI.
import {data as legacyData,route} from './simulate-trail.mjs';
import {policy} from './simulate.mjs';
import {bossCommands} from './simulate-gaunt-route.mjs';
import {dataForEdition,mapsForEdition} from '../src/data/game-editions.js';
import {woodlandEdition} from '../src/data/woodland-phase1.js';
import {advanceExplorationEvent} from '../src/engine/proximity-events.js';
import {findRoute} from '../src/engine/pathfinding.js';
import {interactVillage,mapForState,newGame,dialogueChoices,walkVillage,findTarget} from '../src/engine/willowbrook.js';
import {recordTravel,beginEncounter,releaseDeferredEncounter} from '../src/engine/woodland.js';
import {finishStoryBattle} from '../src/engine/chapter-finale.js';
import {awakenRadiantBlade,canRadiant,resolvePartyRound} from '../src/engine/party-battle.js';
import {createChoreographedPlayback} from '../src/ui/battle-animation.js';
import {finaleScenes} from '../src/data/chapter-finale.js';
import {castFieldSpecial} from '../src/engine/restoration.js';

const seed=Number(process.argv[2]??42000);
const edition=process.argv.includes('--redesigned')?woodlandEdition:undefined;
const data=dataForEdition(legacyData,edition), maps=mapsForEdition(edition);
let state={...newGame(data,'normal',edition),encounter:{zone:null,steps:0,threshold:null,seed}};
const script=[];
const timingEnabled=process.argv.includes('--timing');
let fieldTested=false, radiantTested=false;
const add=(type,params={})=>script.push({type,...params});
function pages(pick=0) {
  while(state.dialogue){
    const choice=dialogueChoices(state.dialogue)?(typeof pick==='function'?pick(state.dialogue):pick):undefined;
    const [speaker,text,beat]=state.dialogue.lines[state.dialogue.page];
    add('dialogue',{choice,text,narration:speaker===null,beat});
    state=interactVillage(state,data,maps,choice);
  }
}
function interactAt(id,choice=0){
  if(findTarget(state)?.id!==id)throw new Error('Expected '+id+' at '+state.mapId+' '+[state.x,state.y,state.facing]);
  add('act',{id});
  state=interactVillage(state,data);
  settle(choice);
}
function fight(encounter,guardId,bossStory=false) {
  const begun=beginEncounter(state,encounter,data,{bossStory});
  let battle=begun.battle;
  const rounds=[],timing={animationMs:0,awakeningMs:0,enemyAnnouncements:0,scriptedPages:[]};
  function measure(before,events,awakening=false) {
    if(!timingEnabled)return;
    const playback=createChoreographedPlayback(before,events);
    timing[awakening?'awakeningMs':'animationMs']+=playback.duration;
    timing.enemyAnnouncements+=playback.announcements.length;
    for(const {scene} of playback.dialogues)timing.scriptedPages.push(...finaleScenes[scene].map(([,text])=>text));
  }
  while(battle.outcome==='active'&&rounds.length<80){
    const actions=bossStory?bossCommands(battle,edition?'conserve':'tactical'):policy(battle,'coordinated',data);
    const combo=!radiantTested&&canRadiant(battle,data);
    const selected=combo?[{actor:'halo',skill:'radiant_blade',target:battle.foes.find(foe=>foe.hp).id},
      ...actions.filter(action=>!['lyra','halo'].includes(action.actor))]:
      actions.map(action=>battle.party.find(hero=>hero.id===action.actor)?.entangled&&data.skills[action.skill].physical
        ? {actor:action.actor,skill:'wait'} : action);
    if(combo)radiantTested=true;
    rounds.push(selected);
    const events=timingEnabled?[]:undefined, before=battle;
    battle=resolvePartyRound(before,selected,data,begun.rng,events);
    measure(before,events);
  }
  if(edition&&battle.outcome==='defeat')throw Error('Seed did not survive '+state.mapId);
  if(battle.outcome==='active')throw new Error('Battle exceeded route limit');
  if(timingEnabled&&battle.outcome==='defeat')throw new Error('Timing route ended in a defeat.');
  if(battle.outcome==='awakening'){
    const before=battle,events=timingEnabled?[]:undefined;
    battle=awakenRadiantBlade(before,data,events);
    measure(before,events,true);
  }
  if(timingEnabled)timing.levels=battle.party[0].level-begun.battle.party[0].level;
  add('battle',{bossStory,guardId,rounds,outcome:battle.outcome,companions:battle.party.map(hero=>hero.id),...(timingEnabled?{timing}:{})});
  state=finishStoryBattle(begun.state,battle,guardId);
  settle();
  if(!bossStory&&!fieldTested&&battle.outcome==='victory'){
    const result=castFieldSpecial(state.party,'halo','halo_heal','lyra',data);
    if(!result.reason){
      fieldTested=true;
      add('field',{changes:result.changes,mp:result.party[1].mp});
      state={...state,party:result.party};
    }
  }
}
function walk(direction) {
  const last=script.at(-1);
  if(last?.type==='move')last.directions.push(direction);
  else add('move',{directions:[direction]});
  const moved=recordTravel(state,walkVillage(state,direction),data);
  state=moved.state;
  if(moved.encounter)fight(moved.encounter);
  if(state.chapterTitle){
    add('chapter-title');
    state=interactVillage(state,data);
  }
  settle(dialogue=>dialogue.choice==='buck-practice'?1:0);
}
function settle(pick=0) {
  if(state.scriptedEvent){
    while(state.scriptedEvent)state=advanceExplorationEvent(state,mapForState(state));
  }
  if(state.dialogue)pages(pick);
  const released=releaseDeferredEncounter(state,data);
  state=released.state;
  if(released.encounter)fight(released.encounter);
}
function goRedesigned(x,y,exit=false,boss=false) {
  const from=state.mapId;
  const arrived=()=>boss?state.startGaunt:exit?state.mapId!==from:state.x===x&&state.y===y;
  for(let attempt=0;!arrived();attempt++){
    if(attempt>4)throw Error('Route did not reach '+from+':'+[x,y]);
    const map=mapForState(state);
    const path=findRoute(map,state,[[x,y]],{blocked:(tx,ty)=>map.doors.some(door=>
      door.x===tx&&door.y===ty&&(!exit||x!==tx||y!==ty))});
    if(!path?.length)throw Error('No route to '+from+':'+[x,y]);
    for(const direction of path){
      const before=state.steps;
      walk(direction);
      if(arrived()||state.steps>before+1)break;
    }
  }
}
function go(x,y,nextMap=state.mapId){
  const from=state.mapId;
  for(const direction of route(state,[x,y],mapForState(state))){
    walk(direction);
    if(state.mapId!==from)break;
  }
  if(state.mapId!==nextMap||(nextMap===from&&(state.x!==x||state.y!==y))){
    throw new Error('Route diverged at '+state.mapId+' '+[state.x,state.y]+' toward '+nextMap+' '+[x,y]);
  }
}
function facing(direction){walk(direction);}
function door(destination){
  const exit=maps[state.mapId].doors.find(candidate=>candidate.map===destination);
  go(exit.x,exit.y,destination);
}
function redesignedRoute(){
  // Use ordinary authored difficulty, routes, encounters, dialogue, recovery
  // and scripted movement from the first frame of a real Chapter 1 New Game.
  const go=goRedesigned;
  const leave=(x,y)=>go(x,y,true);
  const speak=(x,y,direction,id,choice)=>{go(x,y);facing(direction);interactAt(id,choice);};
  const enterHome=()=>leave(20,7);
  const enterElder=()=>leave(37,7);
  const exitHome=()=>leave(7,8);
  const exitElder=()=>leave(6,6);
  exitHome();
  enterElder();
  speak(6,3,'up','elder');
  exitElder();
  speak(23,22,'right','hazel');
  speak(23,24,'right','bush');
  enterElder();
  speak(6,3,'up','elder',1);
  exitElder();
  go(44,14);
  // Stepping into Buck’s range can open dialogue; walk() declines practice.
  go(45,14);
  if(!state.opening.buckCleared)throw Error('Buck did not clear the gate');
  leave(46,14);leave(47,12);
  speak(7,12,'up','robert');
  leave(13,23);
  // Take the Hidden Hollow detour for encounters and a recovery spring.
  leave(11,37);
  speak(10,12,'down','hollow_spring');
  leave(11,0);
  leave(26,37);leave(49,19);leave(37,28);
  speak(6,16,'left','cave_spring');
  go(18,10,false,true);
  const {startGaunt,...ready}=state;
  state=ready;
  fight(data.encounters.gaunt,undefined,true);
  if(state.finale!=='escort')throw Error('Gaunt did not purify');
  for(const [x,y] of [[12,31],[0,19],[4,0],[13,0],[0,12],[0,17]])leave(x,y);
  enterElder();
  speak(6,3,'up','elder');
  exitElder();enterHome();
  speak(4,3,'down','father');
  speak(2,3,'up','bed',dialogue=>dialogue.choice==='bedtime'?1:0);
}

function legacyRoute(){
  door('village');
  door('elder');
  go(6,3);facing('up');interactAt('elder');
  door('village');
  go(23,22);facing('right');interactAt('hazel');
  go(23,24);facing('right');interactAt('bush');
  door('elder');
  go(6,3);facing('up');interactAt('elder',1);
  door('village');
  go(45,14);
  if(!state.opening.buckCleared)throw Error('Buck did not prompt at the departure approach');
  go(46,14,'lower');
  door('middle');
  door('upper');
  go(40,8);facing('up');interactAt('trail_spring');
  door('foothills');
  door('cave_outer');
  door('cave_central');
  if(process.argv.includes('--treasure')){
    door('cave_treasure_room');
    go(7,4);facing('right');interactAt('cave_treasure');
    door('cave_central');
  }
  door('cave_deep');
  door('cave_recovery');
  go(7,8);facing('up');interactAt('cave_spring');
  door('gaunt_room');
  go(11,8);facing('right');interactAt('gaunt_confrontation');
  if(!state.startGaunt)throw new Error('Missing confrontation');
  delete state.startGaunt;
  fight(data.encounters.gaunt,undefined,true);
  if(state.finale!=='escort')throw new Error('Expected a successful boss route');
  for(const destination of ['cave_recovery','cave_deep','cave_central','cave_outer','foothills','upper','middle','lower','village','elder'])door(destination);
  go(6,3);facing('up');interactAt('elder');
  if(state.finale!=='homecoming')throw new Error('Elder report must lead home');
  door('village');
  door('home');
  go(4,5);facing('up');interactAt('father');
  if(state.finale!=='bedtime')throw new Error('Parents must prepare bedtime');
  go(2,3);facing('up');interactAt('bed',dialogue=>dialogue.choice==='bedtime'?1:0);
}

pages();
if(edition)redesignedRoute();
else legacyRoute();
if(state.finale!=='complete'||!fieldTested||!edition&&!radiantTested)throw new Error('Route omitted required coverage');
add('complete',{party:state.party.map(({id,hp,mp,level,xp})=>({id,hp,mp,level,xp}))});
console.log(JSON.stringify({seed,script,...(edition?{redesigned:true}:{})}));
