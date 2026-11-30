import {directions, recruit, startExploration, step, walkable} from './exploration.js';
import {applyUpgrade, deriveStats, cumulativeXp} from './calculations.js';
import {maps} from '../data/willowbrook.js';

export const difficulties = {
  easy: 'Springs fully restore HP and MP and can be reused. Fleeing always succeeds.',
  normal: 'Springs restore half of max HP and MP once per zone visit. Fleeing gets easier with each attempt.',
  hard: 'Chapter 1 springs are dry. Fleeing succeeds 75% of the time. Level-ups restore only stat growth.',
};

export const objectives = {
  opening:'Visit Elder Whiskerpaw in his cottage northeast of the square.',
  looking:'Find someone in Willowbrook who needs help.',
  tipped:'Investigate the rustling bush near the eastern trail.',
  escort:'Bring the winged slime back to Elder Whiskerpaw.',
  ready:'Halo has joined the party. The eastern trail is open.',
};
const scripts = {
  assignment:[
    ['elder','Morning, Lyra. So, you want to be an adventurer?'],
    ['lyra','I do! What should I fight first?'],
    ['elder','Start by finding someone who needs help. Then come tell me what happened.'],
  ],
  discovery:[
    ['halo','Gloop!'],
    ['lyra','Oh! Are you hurt? Come with me. Elder Whiskerpaw will know what to do.'],
  ],
  rescue:[
    ['elder','What happened, little one?'],
    ['halo','Glooop!'],
    ['','The little slime beats her wings, then clasps them around an imaginary companion.'],
    ['lyra','A chicken snatched your friend? Wait … a bat?'],
    ['elder','That sounds like Gaunt. He keeps to the cave past the foothills. He’s usually peaceful.'],
    ['lyra','Then something must have frightened him. We’ll find your friend.'],
    ['elder','Take this. And stay together on the trail.'],
    ['','Lyra gains +5 maximum HP. Halo joins the party!'],
  ],
};
export const people = {
  lyra:'Lyra',halo:'Halo',elder:'Elder Whiskerpaw',mother:'Mother',father:'Father',
  duck:'Mallow',rabbit:'Bramble',mouse:'Pip',tortoise:'Alder',
};
function hero(id, data, xp = 0, level = 1) {
  const character = data.characters[id];
  const stats = deriveStats(character, level, data.balance);
  return {id,definition:id,name:character.name,level,xp,bonuses:{},stats,hp:stats.hp,mp:stats.mp};
}
const home = {mapId:'home',x:3,y:3};
export function newGame(data, difficulty) {
  if (!Object.hasOwn(difficulties, difficulty)) throw new Error('Invalid difficulty');
  return {
    ...startExploration(maps,home.mapId,home.x,home.y),
    checkpoint:{...home},difficulty,quest:'opening',party:[hero('lyra',data)],
    treasures:[],scriptedDefeats:[],bestiary:[],springs:{},
    encounter:{zone:null,steps:0,threshold:null},chapter:1,
  };
}
export function changeDifficulty(state, difficulty) {
  if (state.mapId !== 'home' || !Object.hasOwn(difficulties,difficulty)) return state;
  return {...state,difficulty,checkpoint:{...home}};
}
export function findTarget(state, activeMaps = maps) {
  const [dx,dy] = directions[state.facing];
  const map = activeMaps[state.mapId];
  // Furniture can span several collision tiles around a single anchor.
  const furniture = state.mapId === 'home' && state.y + dy <= 2 && state.x + dx <= 2 &&
    state.x + dx >= 1 && state.y + dy >= 1;
  return map.npcs.find(n => n.x === state.x + dx && n.y === state.y + dy)
    ?? (furniture ? map.npcs.find(n => n.id === 'bed') : undefined);
}
const say = (state, id, text, next = null) => cue(state, [[id,text]], next);
const cue = (state, lines, next) => ({...state,dialogue:{lines,page:0,next}});
const flavor = {
  mother:'Off to become an adventurer? Wonderful. Take your cape. It might get breezy.',
  father:'If you meet anything with enormous teeth, ask whether it’s eaten breakfast.',
  rabbit:'It’s a lovely morning. The elder’s cottage is the one with the green roof.',
  mouse:'I’m seeing how many times I can run round the fountain before lunch.',
  tortoise:'If trouble lays you low, you’ll wake at your last resting place. You keep what you earned. Try gaining a little experience before you go back.',
  portrait:'A younger Whiskerpaw stands with a group of travelers. One has enormous antlers.',
  sign:'East: Woodland Trail. West: Willowbrook Square.',
  desk:'A map shows the brook, the trail, and a rocky rise well beyond the village.',
};
export function interactVillage(state, data, activeMaps = maps) {
  if (state.dialogue) {
    const {lines,page,next} = state.dialogue;
    if (page + 1 < lines.length) return {...state,dialogue:{...state.dialogue,page:page+1}};
    const closed = {...state,dialogue:null};
    if (next === 'escort') return {...recruit(closed,'halo'),quest:next};
    if (next === 'ready') {
      const lyra = applyUpgrade(state.party[0],data.characters.lyra,'hp','minor',data.balance);
      return {...closed,quest:next,party:[lyra,hero('halo',data,lyra.xp,lyra.level)]};
    }
    if (next === 'rest') return {
      ...closed, checkpoint:{...home},
      party:state.party.map(member=>({...member,hp:member.stats.hp,mp:member.stats.mp})),
    };
    return next ? {...closed,quest:next} : closed;
  }
  const target = findTarget(state,activeMaps);
  const id = target?.id;
  if (!id) return state;
  if (id === 'elder') {
    if (state.quest === 'opening') return cue(state,scripts.assignment,'looking');
    if (state.quest === 'escort') return cue(state,scripts.rescue,'ready');
    if (state.quest === 'ready') return say(state,id,'Follow the eastern trail toward the foothills. Take care of each other.');
    return say(state,id,'Take a walk around the square. Someone may have noticed something.');
  }
  if (id === 'duck') {
    if (state.quest === 'looking') return say(state,id,'Something’s making the bush on the north side of the eastern trail rustle. Would you take a look?','tipped');
    if (state.quest === 'tipped') return say(state,id,'The bush is just north of the trail near the village edge.');
    if (state.quest === 'escort' || state.quest === 'ready') return say(state,id,'You found what was hiding there! I’m glad the little one is all right.');
    return say(state,id,'Morning, Lyra! Lovely day for a walk around the square.');
  }
  if (id === 'bush') return state.quest === 'tipped'
    ? cue(state,scripts.discovery,'escort')
    : say(state,'','A leafy bush grows beside the trail.');
  if (id === 'exit') return say(state,'',state.quest === 'ready'
    ? 'The woodland trail is open. Your Willowbrook playtest ends here.'
    : 'Better finish up in Willowbrook before heading into the woods.');
  if (id === 'bed') return say(state,'','Lyra rests. The party’s HP and MP are fully restored.','rest');
  return flavor[id] ? say(state,people[id] ? id : target.name,flavor[id]) : state;
}
export function walkVillage(state, direction, activeMaps = maps) {
  if (state.mapId === 'village' && state.quest === 'ready' && state.x === 45 && state.y === 14 && direction === 'right') {
    return interactVillage({...state,facing:direction},null,activeMaps);
  }
  return step(state,direction,activeMaps);
}

export function serializeSave(state) {
  if (state.dialogue) throw new Error('Finish the conversation before saving.');
  const {dialogue, ...game} = state;
  return JSON.stringify({format:'paw-quest',version:1,game});
}
function validPosition(map, x, y) {
  return walkable({...map,npcs:map.npcs.filter(n=>!n.roam)},x,y);
}
export function parseSave(text, data) {
  const save = JSON.parse(text);
  if (save?.format !== 'paw-quest' || save.version !== 1) throw new Error('Unsupported Paw Quest save version.');
  let s = save.game;
  // The original kitchen counter let players save on its front row.
  if (s?.mapId === 'home' && s.y === 2 && [8,9,10,11].includes(s.x)) {
    s = {...s,x:s.x===10 ? 11 : s.x,y:3};
  }
  if (!s || !Object.hasOwn(maps,s.mapId) || !validPosition(maps[s.mapId],s.x,s.y) ||
      !Object.hasOwn(directions,s.facing) || !Object.hasOwn(difficulties,s.difficulty) ||
      !Object.hasOwn(objectives,s.quest) || s.chapter !== 1 || !Number.isSafeInteger(s.steps) || s.steps < 0) {
    throw new Error('Invalid Willowbrook save.');
  }
  const expected = s.quest === 'ready' ? ['lyra','halo'] : ['lyra'];
  if (!Array.isArray(s.party) || s.party.length !== expected.length ||
      !s.checkpoint || !Object.hasOwn(maps,s.checkpoint.mapId) ||
      !walkable(maps[s.checkpoint.mapId],s.checkpoint.x,s.checkpoint.y) ||
      !['treasures','scriptedDefeats','bestiary'].every(key=>Array.isArray(s[key])) ||
      !s.springs || !s.encounter) throw new Error('Save is missing progress data.');
  const party = s.party.map((member,index) => {
    const id = expected[index];
    const max = Math.min(data.balance.globalCap,data.balance.chapterCap);
    if (member?.id !== id || !Number.isInteger(member.level) || member.level < 1 ||
        member.level > max || !Number.isSafeInteger(member.xp) ||
        member.xp < cumulativeXp(member.level,data.balance) ||
        (member.level < max && member.xp >= cumulativeXp(member.level+1,data.balance)) ||
        !member.bonuses || !Object.entries(member.bonuses).every(([key,value]) =>
          ['hp','mp','atk','def','spd'].includes(key) && Number.isSafeInteger(value) && value >= 0) ||
        (id === 'lyra' && s.quest === 'ready' && !(member.bonuses.hp >= 5))) {
      throw new Error('Invalid party progression in save.');
    }
    const base = hero(id,data,member.xp,member.level);
    const stats = deriveStats(data.characters[id],member.level,data.balance,member.bonuses);
    if (!['hp','mp'].every(key=>Number.isInteger(member[key]) && member[key] >= 0 && member[key] <= stats[key])) {
      throw new Error('Invalid party resources in save.');
    }
    return {...base,stats,bonuses:member.bonuses,hp:member.hp,mp:member.mp};
  });
  const activeFollower = s.quest === 'escort' || s.quest === 'ready';
  const savedFollower = s.followers?.[0];
  const follower = savedFollower?.id === 'halo' && validPosition(maps[s.mapId],savedFollower.x,savedFollower.y)
    ? {id:'halo',x:savedFollower.x,y:savedFollower.y} : {id:'halo',x:s.x,y:s.y};
  return {...s,party,dialogue:null,followers:activeFollower?[follower]:[]};
}
