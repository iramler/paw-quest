import {narrate} from './dialogue.js';
import {scripts} from './willowbrook-dialogue.js';

const chairTile={x:9,y:1};
const treeBefore={x:22,y:26}, treeAfter={x:22,y:29};
export const changedWillowbrookTiles={elder:chairTile,village:treeAfter};

function replaceTile(rows,{x,y},value) {
  rows[y]=rows[y].slice(0,x)+value+rows[y].slice(x+1);
}

export const elderChairEvent={
  id:'whiskerpaw-chair',
  variants:[{
    id:'adventuring-lesson',
    eligible:state=>state.quest==='escort'&&state.opening.tutorial==='completed',
    lines:[...scripts.tutorialYes,...scripts.tutorial,...scripts.farewell],
    stateOnComplete:{quest:'ready'},
  }],
};

export const chairApproaches=[[9,2],[8,2],[9,3]];

// Keep the authored blocked cells and interactions. Fit each lower-profile
// illustration to the front of its original floor footprint.
const homeFurnishings={
  counter:{art:'cottage-counter',x:8.04,y:1.12,w:3.92,h:1.90,depth:3.02},
  table:{art:'cottage-table',x:10.04,y:5.10,w:2.92,h:1.87,depth:6.97},
};
const elderFurnishings={
  books:{art:'cottage-books',x:1.01,y:.01,w:1.98,h:2.04,depth:2.05},
  desk:{art:'cottage-desk',x:1.04,y:3.33,w:2.92,h:1.66,depth:4.99},
};

function refitFurnishings(art,placements) {
  return art.map(item=>Object.hasOwn(placements,item.art)?{...item,...placements[item.art]}:item);
}

export function redesignedHome(map) {
  return {...map,art:refitFurnishings(map.art,homeFurnishings)};
}

export function redesignedCottage(map) {
  const tiles=[...map.tiles];
  replaceTile(tiles,chairTile,'#');
  const npcs=map.npcs.map(npc=>npc.id==='desk'?{...npc,footprint:[[1,4],[2,4],[3,4]]}:npc);
  return {...map,tiles,npcs,scriptedResidents:true,events:[elderChairEvent],
    art:[...refitFurnishings(map.art,elderFurnishings),{art:'elder-chair',x:8.99,y:.73,w:.96,h:1.45,depth:2.18}]};
}

export function redesignedVillage(map) {
  const tiles=[...map.tiles];
  replaceTile(tiles,treeBefore,'g');
  replaceTile(tiles,treeAfter,'#');
  const art=map.art.map(item=>{
    if(item.art==='oak'&&item.x===treeBefore.x-1&&item.y===treeBefore.y-2.45){
      return {...item,y:treeAfter.y-2.45,depth:treeAfter.y+.8};
    }
    if(item.art==='canoe')return {...item,art:'brook-canoe'};
    return item;
  });
  return {...map,tiles,art,name:'Willowbrook Village',redesignVillage:true};
}

export const unseatedFarewell=[
  narrate('Whiskerpaw looks warmly at Lyra and Halo.'),
  ...scripts.farewell.slice(1),
];
