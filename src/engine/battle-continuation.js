import {chapter1Monsters} from '../data/chapter1-monsters.js';
import {caveMaps,isGauntBattleMap,redesignedCaveId} from '../data/gaunt-cave.js';
import {caveAreaAt} from '../data/gaunt-cave-redesign.js';
import {beetleGuard,isPhase4RelocationTile,woodlandEdition} from '../data/woodland-phase1.js';
import {mapsForEdition} from '../data/game-editions.js';
import {startPartyBattle} from './party-battle.js';
import {createRng} from './rng.js';
import {parseSave} from './willowbrook.js';

const format='paw-quest-battle-continuation';
const version=1;
const phases=['command','special','target','group','decision','warning','review','awakening','awakeningChoice'];

function checksum(text) {
  let hash=2166136261;
  for(let i=0;i<text.length;i++)hash=Math.imul(hash^text.charCodeAt(i),16777619);
  return hash>>>0;
}

// Keep the entire rules state, including script and ability flags, instead of
// maintaining a second list of fields that combat is allowed to persist.
export function encodeBattleContinuation(snapshot) {
  const payload=JSON.stringify(snapshot);
  const id=crypto.randomUUID?.()??crypto.getRandomValues(new Uint32Array(4)).join('-');
  return JSON.stringify({format,version,id,payload,checksum:checksum(payload)});
}

export function decodeBattleContinuation(raw,data,{edition}={}) {
  const envelope=JSON.parse(raw);
  if(envelope?.format!==format||envelope.version!==version||
      typeof envelope.id!=='string'||!envelope.id||
      typeof envelope.payload!=='string'||checksum(envelope.payload)!==envelope.checksum) {
    throw new Error('Invalid or incompatible suspended battle.');
  }
  const {game,guardId,encounterId,battle,selection,rngState,marked,legacyCaveRegion}=JSON.parse(envelope.payload);
  const parsed=parseSave(JSON.stringify({format:'paw-quest',version:1,edition:game.edition,game}),data,{battleContinuation:true,edition});
  const map=mapsForEdition(edition)[parsed.mapId];
  const boss=!!battle.bossStory;
  const guard=map.npcs.some(npc=>npc.id===guardId&&npc.guard);
  const encounter=boss?data.encounters.gaunt:guard?data.encounters[guardId]:undefined;
  const migrated=edition===woodlandEdition&&parsed.mapId===redesignedCaveId&&Object.hasOwn(caveMaps,game.mapId);
  const relocated=edition===woodlandEdition&&parsed.mapId===game.mapId&&
    isPhase4RelocationTile(game.mapId,game.x,game.y);
  const inheritedRegion=migrated?caveMaps[game.mapId].region:legacyCaveRegion;
  const region=map.region??inheritedRegion;
  const group=battle.foes.map(actor=>actor.definition);
  const sameGroup=enemies=>group.length===enemies.length&&group.every((id,i)=>id===enemies[i]);
  // Keep the original formation for a battle already underway when the nest changed.
  const previousNest=guardId===beetleGuard&&edition===woodlandEdition&&
    sameGroup(['iron_beetle','cave_beetle','cave_beetle','cave_beetle','cave_beetle']);
  if(game.dialogue||(!migrated&&!relocated&&(game.mapId!==parsed.mapId||game.x!==parsed.x||game.y!==parsed.y))||
      (legacyCaveRegion!==undefined&&(migrated||boss||guardId||parsed.mapId!==redesignedCaveId||
        !['cave_outer','cave_deep'].includes(legacyCaveRegion)))||
      !Number.isInteger(game.encounter.seed)||game.encounter.zone!==parsed.encounter.zone||
      battle.difficulty!==parsed.difficulty||
      (boss&&(!isGauntBattleMap(parsed.mapId)||!parsed.gauntAttempted||parsed.radiantUnlocked||guardId||
        parsed.mapId===redesignedCaveId&&caveAreaAt(parsed.x,parsed.y)!=='B'))||
      (guardId&&(!guard||parsed.scriptedDefeats.includes(guardId)))||
      (encounter?!sameGroup(encounter.enemies)&&!previousNest:!region||!data.encounters[region].groups.some(entry=>sameGroup(entry.enemies)))||
      encounterId!==(encounter?.soundtrack??(boss?'gaunt':guardId))) {
    throw new Error('The suspended encounter does not match this adventure.');
  }
  const initial=startPartyBattle(data,parsed.party,group,{
    encounterKind:encounter?.kind,xpEligible:encounter?.xpEligible,xpParticipation:encounter?.xpParticipation,
    difficulty:parsed.difficulty,bossStory:boss,scripted:!!encounter,allowFlee:encounter?.allowFlee,radiantUnlocked:parsed.radiantUnlocked,
  });
  const matches=(actors,base)=>actors.length===base.length&&actors.every((actor,i)=>
    actor.id===base[i].id&&actor.definition===base[i].definition&&
    ['hp','mp'].every(key=>Number.isInteger(actor[key])&&actor[key]>=0&&actor[key]<=base[i].stats[key]));
  const awakening=['awakening','awakeningChoice'].includes(selection.phase);
  const actors=[...battle.party,...battle.foes];
  const living=battle.party.filter(actor=>actor.hp>0);
  const isHero=id=>living.some(actor=>actor.id===id);
  const isActor=id=>actors.some(actor=>actor.id===id);
  const isSkill=id=>Object.hasOwn(data.skills,id)||Object.hasOwn(data.combos,id)||['wait','flee'].includes(id);
  const lettingGo=selection.phase==='decision'&&selection.pending?.skill==='let_go';
  const validAction=action=>action&&isHero(action.actor)&&isSkill(action.skill)&&
    (action.target===undefined||isActor(action.target));
  if(!matches(battle.party,initial.party)||!matches(battle.foes,initial.foes)||
      battle.boss!==initial.boss||battle.scripted!==initial.scripted||
      !Number.isSafeInteger(battle.round)||battle.round<0||
      !Array.isArray(battle.log)||!battle.log.every(line=>typeof line==='string')||
      !phases.includes(selection.phase)||(awakening?!boss||battle.outcome!=='awakening':battle.outcome!=='active')||
      !living.length||(selection.phase==='review'?selection.active!==undefined:!isHero(selection.active))||
      !Array.isArray(selection.actions)||!selection.actions.every(validAction)||
      (selection.choice!=null&&!isSkill(selection.choice)&&!(initial.letGo&&selection.choice==='let_go'))||
      (lettingGo&&(!initial.letGo||selection.choice!=='let_go'||selection.pending.actor!==selection.active))||
      (selection.origin!=null&&!['command','special'].includes(selection.origin))||
      (selection.pending!=null&&!lettingGo&&!validAction(selection.pending))||
      (marked!=null&&!isActor(marked))||
      !Array.isArray(selection.observed)||!selection.observed.every(entry=>
        Array.isArray(entry)&&group.includes(entry[0])&&Array.isArray(entry[1])&&
        entry[1].every(id=>isSkill(id)||id==='wibble'||id==='heal'))) {
    throw new Error('The suspended battle is missing command or combatant data.');
  }
  const presented=edition===woodlandEdition?restoreMonsterNames(battle,initial):battle;
  // Encounter rules come from the current edition, including old suspensions.
  const {allowFlee:storedPolicy,...restored}=presented;
  if(initial.allowFlee)restored.allowFlee=true;
  delete restored.letGo;
  if(initial.letGo)restored.letGo=true;
  const tracking=battle.individualXp;
  if(tracking){
    // Re-derive authored rewards from the validated encounter, including older saves.
    delete tracking.basePercent;
    if(encounter?.kind==='miniboss'&&encounter.xpPercent)tracking.basePercent=encounter.xpPercent;
    const expected=initial.individualXp;
    const ids=initial.party.map(hero=>hero.id);
    if(!expected||tracking.eligible!==expected.eligible||tracking.policy!==expected.policy||
        !tracking.startingLevels||!tracking.consciousRounds||
        Object.keys(tracking.startingLevels).length!==ids.length||Object.keys(tracking.consciousRounds).length!==ids.length||
        !initial.party.every(({id,level,xp},index)=>{
          const count=tracking.consciousRounds[id], current=battle.party[index];
          return tracking.startingLevels[id]===level&&current.level===level&&current.xp===xp&&
            Number.isSafeInteger(count)&&count>=0&&count<=battle.round;
        }))throw new Error('Invalid suspended XP participation.');
  }else if(initial.individualXp){
    // Legacy shared-XP suspensions lack round history. Keep that battle
    // shared; all newly generated battles start individual tracking.
    delete restored.letGo;
  }
  return {game:migrated||relocated?parsed:game,guardId,encounterId,battle:restored,initial,selection,marked,rng:createRng(rngState),
    ...(inheritedRegion?{legacyCaveRegion:inheritedRegion}:{})};
}

function restoreMonsterNames(battle,initial) {
  const names=new Map();
  const foes=battle.foes.map((actor,index)=>{
    const expected=initial.foes[index].name;
    if(!Object.hasOwn(chapter1Monsters,actor.definition)||actor.name===expected)return actor;
    names.set(actor.name,expected);
    return {...actor,name:expected};
  });
  if(!names.size)return battle;
  const log=battle.log.map(line=>{
    for(const [oldName,name] of names){
      if(typeof oldName==='string'&&oldName)line=line.replaceAll(oldName,name);
    }
    return line;
  });
  return {...battle,foes,log};
}
