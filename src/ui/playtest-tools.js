import {maps} from '../data/willowbrook.js';
import {newGame} from '../engine/willowbrook.js';
import {deriveStats,cumulativeXp} from '../engine/calculations.js';

export const playtestDestinations={
  village:[29,16], home:[3,3], elder:[6,5], lower:[1,13], middle:[1,10], upper:[1,15],
  foothills:[1,8], cave_outer:[1,10], cave_central:[1,11], cave_treasure_room:[7,14], cave_deep:[1,9], gaunt_room:[1,8],
};

export function playtestParty(data,edition){
  const state=newGame(data,'normal',edition);
  const party=['lyra','halo'].map(id=>{
    const character=data.characters[id], bonuses=id==='lyra'?{hp:5}:{};
    const stats=deriveStats(character,1,data.balance,bonuses);
    return {id,definition:id,name:character.name,level:1,xp:0,bonuses,stats,hp:stats.hp,mp:stats.mp};
  });
  return {...state,quest:'ready',dialogue:null,party,
    ...(edition?{treasures:['heartstone']}:{}),opening:{
    ...state.opening,wakeSeen:true,titleSeen:true,heartstone:true,tutorial:'declined',buckCleared:true,
  },followers:[{id:'halo',x:29,y:16}]};
}

export function placePlaytestParty(state,mapId){
  const [x,y]=playtestDestinations[mapId], zone=maps[mapId].zone??null;
  return {...state,mapId,x,y,facing:'down',dialogue:null,chapterTitle:false,
    followers:state.followers.map(follower=>({...follower,x,y})),
    encounter:{zone,seed:state.encounter.seed,steps:0,threshold:null},
    springs:zone===state.encounter.zone?state.springs:{},
  };
}

export function levelPlaytestParty(state,level,data){
  const cap=data.balance.individualXp?data.balance.globalCap:Math.min(data.balance.globalCap,data.balance.chapterCap);
  if(!Number.isInteger(level)||level<1||level>cap)return state;
  return {...state,party:state.party.map(hero=>{
    const stats=deriveStats(data.characters[hero.id],level,data.balance,hero.bonuses,data.characters);
    return {...hero,level,stats,xp:cumulativeXp(level,data.balance),hp:stats.hp,mp:stats.mp};
  })};
}
