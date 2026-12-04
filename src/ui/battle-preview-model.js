import {startPartyBattle} from '../engine/party-battle.js';
import {createRng} from '../engine/rng.js';
import {createBattleSession} from './battle-session.js';
export {titleCase} from './battle-session.js';

export const heroes = ['lyra', 'halo', 'tibbons', 'silkena', 'spruce'];
export const presets = {
  woodland: {title:'Woodland encounter', party:2, foes:['green_slime','green_bramble','shadow_touched_squirrel']},
  gaunt: {title:'Gaunt’s Cave', party:2, foes:['gaunt','angel']},
  stress: {title:'Maximum battlefield', party:5, foes:['green_slime','green_slime','green_bramble','green_bramble','shadow_touched_squirrel','cave_beetle']},
};

const laterHeroes = {
  tibbons: {name:'Tibbons', primaryStat:'atk', ratings:{hp:5,mp:6,atk:10,def:4,spd:10}, skills:['quick_strike']},
  silkena: {name:'Silkena', primaryStat:'atk', ratings:{hp:5,mp:9,atk:8,def:4,spd:8}, skills:['silk_burst']},
  spruce: {name:'Spruce', primaryStat:'def', ratings:{hp:10,mp:4,atk:8,def:10,spd:4}, skills:['heavy_blow']},
};

export function previewData(data) {
  return {...data, characters:{...data.characters,...laterHeroes}, skills:{...data.skills,
    quick_strike:{target:'enemy',mp:2,multiplier:1.5,physical:true},
    silk_burst:{target:'enemies',mp:3,multiplier:1,physical:false},
    heavy_blow:{target:'enemy',mp:2,multiplier:1.75,physical:true},
  }};
}

export function previewBattle(data, config) {
  const preset = presets[config.preset];
  const foes = preset?.foes ?? config.foes;
  const count = preset?.party ?? config.party;
  const level = config.preset === 'gaunt' ? 5 : config.level ?? 3;
  const participants = heroes.slice(0,count).map(id=>({id,level}));
  const options = {radiantUnlocked:count===2 && config.radiant, scripted:config.scripted};
  const battle = startPartyBattle(data,participants.slice(0,2),foes,options);
  // The production initializer is capped at two. Initialize later recruits
  // with the same engine and keep their fixture content entirely in this page.
  for (const hero of participants.slice(2)) {
    battle.party.push(startPartyBattle(data,[hero],[foes[0]]).party[0]);
  }
  if (config.preset !== 'gaunt') {
    if (config.injured) battle.party[0].hp = Math.ceil(battle.party[0].hp*.4);
    if (config.ko && count>1) battle.party.at(-1).hp = 0;
  }
  for (const [index,actor] of battle.party.entries()) {
    if (actor.hp && (config.status==='party'||index===0&&config.status)) actor.entangled=true;
    if (config.emptyMp) actor.mp=0;
  }
  return battle;
}

export function createPreviewSession(data,config) {
  return createBattleSession({data,battle:previewBattle(data,config),rng:createRng(5102),historyOffset:config.preset==='gaunt'?1:0});
}
