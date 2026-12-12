import {narrate,speak} from './dialogue.js';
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

export function redesignedCottage(map) {
  const tiles=[...map.tiles];
  replaceTile(tiles,chairTile,'#');
  return {...map,tiles,scriptedResidents:true,events:[elderChairEvent],
    art:[...map.art,{art:'elder-chair',x:8.99,y:.73,w:.96,h:1.45,depth:2.18}]};
}

export function redesignedVillage(map) {
  const tiles=[...map.tiles];
  replaceTile(tiles,treeBefore,'g');
  replaceTile(tiles,treeAfter,'#');
  const art=map.art.map(item=>item.art==='oak'&&item.x===treeBefore.x-1&&item.y===treeBefore.y-2.45?
    {...item,y:treeAfter.y-2.45,depth:treeAfter.y+.8}:item);
  return {...map,tiles,art,name:'Willowbrook Village',redesignVillage:true};
}

export const buckPracticeId='buck_practice';
export const buckPracticeOpponent={
  name:'Buck',level:1,stats:{hp:46,mp:0,atk:17,def:12,spd:8},xp:0,ai:{attack:100},
  description:'Lyra’s swordsmanship instructor. He’s helping the party practice before they leave Willowbrook.',
};

export const buckPracticeDialogue={
  invitation:speak('buck','Want a quick practice round before you go? Halo can join us, too.','friendly_amused'),
  lesson:[
    speak('buck','Choose a command for each of you, then start the round. Try Attack, use an Ability, or Defend to brace for a hit.','focused_determined'),
    speak('buck','Your health and magic will be just as they were when we finish. Choose End Practice whenever you’re ready.','friendly_amused'),
  ],
  victory:speak('buck','Nicely done, both of you. Keep looking out for each other like that.','proud_approving'),
  defeat:speak('buck','Let’s call it there. Every round teaches us something. You’ll do fine out there.','friendly_amused'),
  stopped:speak('buck','Good practice, you two. Knowing when to stop is part of the lesson.','proud_approving'),
};

export const unseatedFarewell=[
  narrate('Whiskerpaw looks warmly at Lyra and Halo.'),
  ...scripts.farewell.slice(1),
];
