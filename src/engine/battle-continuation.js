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
  const {game,guardId,encounterId,battle,selection,rngState,marked}=JSON.parse(envelope.payload);
  const parsed=parseSave(JSON.stringify({format:'paw-quest',version:1,edition:game.edition,game}),data,{battleContinuation:true,edition});
  const map=mapsForEdition(edition)[parsed.mapId];
  const boss=!!battle.bossStory;
  const guard=map.npcs.some(npc=>npc.id===guardId&&npc.guard);
  const encounter=boss?data.encounters.gaunt:guard?data.encounters[guardId]:undefined;
  const group=battle.foes.map(actor=>actor.definition);
  const sameGroup=enemies=>group.length===enemies.length&&group.every((id,i)=>id===enemies[i]);
  if(game.dialogue||game.mapId!==parsed.mapId||game.x!==parsed.x||game.y!==parsed.y||
      !Number.isInteger(game.encounter.seed)||game.encounter.zone!==parsed.encounter.zone||
      battle.difficulty!==parsed.difficulty||
      (boss&&(parsed.mapId!=='gaunt_room'||!parsed.gauntAttempted||parsed.radiantUnlocked||guardId))||
      (guardId&&(!guard||parsed.scriptedDefeats.includes(guardId)))||
      (encounter?!sameGroup(encounter.enemies):!map.region||!data.encounters[map.region].groups.some(entry=>sameGroup(entry.enemies)))||
      encounterId!==(encounter?.soundtrack??(boss?'gaunt':guardId))) {
    throw new Error('The suspended encounter does not match this adventure.');
  }
  const initial=startPartyBattle(data,parsed.party,group,{
    difficulty:parsed.difficulty,bossStory:boss,scripted:!!encounter,radiantUnlocked:parsed.radiantUnlocked,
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
  const validAction=action=>action&&isHero(action.actor)&&isSkill(action.skill)&&
    (action.target===undefined||isActor(action.target));
  if(!matches(battle.party,initial.party)||!matches(battle.foes,initial.foes)||
      battle.boss!==initial.boss||battle.scripted!==initial.scripted||
      !Number.isSafeInteger(battle.round)||battle.round<0||
      !Array.isArray(battle.log)||!battle.log.every(line=>typeof line==='string')||
      !phases.includes(selection.phase)||(awakening?!boss||battle.outcome!=='awakening':battle.outcome!=='active')||
      !living.length||(selection.phase==='review'?selection.active!==undefined:!isHero(selection.active))||
      !Array.isArray(selection.actions)||!selection.actions.every(validAction)||
      (selection.choice!=null&&!isSkill(selection.choice))||
      (selection.origin!=null&&!['command','special'].includes(selection.origin))||
      (selection.pending!=null&&!validAction(selection.pending))||
      (marked!=null&&!isActor(marked))||
      !Array.isArray(selection.observed)||!selection.observed.every(entry=>
        Array.isArray(entry)&&group.includes(entry[0])&&Array.isArray(entry[1])&&
        entry[1].every(id=>isSkill(id)||id==='wibble'||id==='heal'))) {
    throw new Error('The suspended battle is missing command or combatant data.');
  }
  return {game,guardId,encounterId,battle,initial,selection,marked,rng:createRng(rngState)};
}
