import {startPartyBattle, availableSkills, canRadiant, attemptFlee, resolvePartyRound} from '../engine/party-battle.js';
import {createRng} from '../engine/rng.js';
import {createBattlePlayback} from './battle-playback.js';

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
  const options = {radiantUnlocked:count===2 && config.radiant};
  const battle = startPartyBattle(data,participants.slice(0,2),foes,options);
  // The production initializer is capped at two. Initialize later recruits
  // with the same engine and keep their fixture content entirely in this page.
  for (const hero of participants.slice(2)) {
    battle.party.push(startPartyBattle(data,[hero],[foes[0]]).party[0]);
  }
  if (config.preset !== 'gaunt') {
    if (config.injured) battle.party[0].hp = Math.ceil(battle.party[0].hp*.4);
    if (config.status) battle.party[0].entangled = true;
    if (config.ko && count>1) battle.party.at(-1).hp = 0;
  }
  return battle;
}

export const titleCase = id => id.replace(/^(lyra|halo)_/,'').split('_')
  .map(word=>word.charAt(0).toUpperCase()+word.slice(1)).join(' ');

export function createPreviewSession(data, config) {
  const rng = createRng(5102);
  let state = previewBattle(data,config);
  let timeline, frame, elapsed=0, lastHistoryLength=state.log.length;
  let active, phase, choice, from, pending, revising=false;
  const queue=new Map();
  const living=()=>state.party.filter(actor=>actor.hp>0);
  const current=()=>living().find(actor=>actor.id===active);
  const actions=()=>living().map(actor=>queue.get(actor.id)).filter(Boolean);
  const skill=id=>data.skills[id]??data.combos[id];

  function next() {
    active=living().find(actor=>!queue.has(actor.id))?.id;
    phase=active?'command':'review';
    choice=pending=null;
    revising=false;
  }
  function targets(id=choice) {
    const kind=skill(id)?.target;
    if (kind==='self') return [current()];
    const group=kind?.startsWith('enem')?state.foes:state.party;
    return group.filter(actor=>actor.hp>0);
  }
  function blocked(id) {
    const actor=current();
    if (id==='flee') return state.scripted?'Scripted encounter':'';
    if (id==='radiant_blade') return canRadiant(state,data)?'':'Requires both heroes ready and 3 MP each';
    if (!availableSkills(actor,data).includes(id)) return 'Insufficient MP';
    if (actor.entangled && skill(id).physical) return 'Entangled';
    return '';
  }
  function hasAction() {
    return availableSkills(current(),data).some(id=>!blocked(id));
  }
  function specials() {
    const ids=data.characters[current().definition].skills.filter(id=>current().level>=(skill(id).level??1));
    if (state.radiantUnlocked && state.party.length===2) ids.push('radiant_blade');
    return ids;
  }
  function select(id,origin='command') {
    if (blocked(id)) return;
    if (id==='flee') {
      pending={actor:active,skill:id};
      phase='decision';
      return;
    }
    if (id==='defend') {
      queue.set(active,{actor:active,skill:id});
      next();
      return;
    }
    from=origin;
    choice=id;
    phase='target';
  }
  function target(id) {
    if (!targets().some(actor=>actor.id===id)) return;
    const action={actor:active,skill:choice,target:id};
    if (choice==='radiant_blade') {
      pending=action;
      phase='decision';
    } else {
      queue.set(active,action);
      next();
    }
  }
  function perform(commands, flee) {
    const before=state, events=[];
    state=flee?attemptFlee(before,data,rng,events):resolvePartyRound(before,commands,data,rng,events);
    timeline=createBattlePlayback(before,events);
    frame=timeline.frame(0);
    elapsed=0;
    phase='playback';
  }
  next();
  return {
    get state(){return state;},
    get visible(){return frame?.state??state;},
    get frame(){return frame;},
    get active(){return active;},
    get phase(){return phase;},
    get choice(){return choice;},
    get pending(){return pending;},
    get history(){return state.log.slice(config.preset==='gaunt'?1:0, lastHistoryLength);},
    actions, targets, blocked, specials, hasAction, select, target,
    openSpecial(){phase='special';},
    choose(actor) {
      if (!living().some(hero=>hero.id===actor)) return;
      revising=phase==='review'||revising;
      active=actor;
      phase='command';
    },
    skipEntangled() {
      if (hasAction()) return;
      // Existing resolver consumes a restrained physical action and clears vines.
      queue.set(active,{actor:active,skill:'attack',restrained:true});
      next();
    },
    back() {
      if (phase==='decision') phase=pending.skill==='flee'?'command':'target';
      else if (phase==='target') phase=from;
      else if (phase==='special') phase='command';
      else if (phase==='command' && (revising || queue.has(active))) next();
      else if (phase==='review' || phase==='command') {
        const action=actions().at(-1);
        if (action) this.choose(action.actor);
      }
    },
    confirm() {
      if (phase==='decision') perform([pending],pending.skill==='flee');
      if (phase==='review') perform(actions(),false);
    },
    advance(ms,speed) {
      if (!timeline) return false;
      elapsed+=ms*speed;
      if (elapsed>=timeline.duration) {
        timeline=frame=null;
        lastHistoryLength=state.log.length;
        queue.clear();
        if (state.outcome==='active') next();
        else {phase='result';active=null;}
        return true;
      }
      const before=frame;
      frame=timeline.frame(elapsed);
      return before.state!==frame.state || before.action!==frame.action;
    },
  };
}

// Relative slots belong to the starting roster. A defeated actor never
// compacts the formation. The central 32% is reserved for commands/effects.
export function formation(state) {
  const spots = (actors, side) => {
    const rows = Math.ceil(actors.length/2);
    return actors.map((actor,index) => {
      const row=Math.floor(index/2);
      const solo=row*2===actors.length-1;
      const x=(side==='enemy'?17:83)+(solo?0:(index%2===0?-8.3:8.3));
      return {id:actor.id, x, y:(row+.5)*100/rows, rows, side};
    });
  };
  const foes = state.boss
    ? [{id:'enemy_0',x:14,y:54,rows:1,side:'enemy',boss:true},
       {id:'enemy_1',x:27,y:72,rows:2,side:'enemy'}]
    : spots(state.foes,'enemy');
  return [...foes,...spots(state.party,'party')];
}
