import {caveMaps} from './gaunt-cave.js';
import {woodlandMaps} from './woodland.js';

const width = 48;
const height = 32;
const grid = Array.from({length: height}, (_, y) => Array.from({length: width}, (_, x) => {
  if (x === 0 || x === width - 1 || y === 0 || y === height - 1) return '#';
  return x >= 8 && x <= 11 + Math.round(Math.sin(y / 5)) ? '~' : 'g';
}));
function fill(tiles, x, y, w, h, tile) {
  for (let row = y; row < y + h; row++) {
    for (let column = x; column < x + w; column++) tiles[row][column] = tile;
  }
}
function scenery(art, x, y, w, h, depth = y + h) {
  return {art, x, y, w, h, depth};
}

fill(grid, 15, 14, 32, 2, '.');
fill(grid, 19, 8, 2, 7, '.');
fill(grid, 36, 8, 2, 7, '.');
fill(grid, 25, 11, 8, 8, '.');
fill(grid, 28, 14, 2, 2, '#');
fill(grid, 19, 16, 2, 3, '.');
fill(grid, 38, 16, 2, 3, '.');

const villageArt = [scenery('well', 27.75, 12.7, 2.5, 3.1, 15.8)];
for (const {art, x, y, w, door} of [
  {art: 'lyra-house', x: 16, y: 3, w: 8, door: 20},
  {art: 'elder-house', x: 33, y: 3, w: 8, door: 37},
  {art: 'rose-house', x: 16, y: 19, w: 7},
  {art: 'blue-house', x: 36, y: 19, w: 7},
]) {
  fill(grid, x, y, w, 5, '#');
  if (door) grid[y + 4][door] = 'd';
  villageArt.push(scenery(art, x - .25, y - 2.15, w + .5, 7.2, y + 4.7));
}
for (const [x,y] of [
  [4,3],[6,8],[3,14],[5,21],[2,29],[14,2],[26,3],[30,5],[44,3],
  [43,9],[14,11],[44,12],[45,17],[14,25],[16,29],[43,28],[45,26],[42,11],
  [19,1],[22,1],[32,2],[38,1],[46,5],[14,19],[22,26],[34,29],
  [1,9],[2,19],[6,27],[29,30],[47,11],[47,18],[30,1],[24,30],
]) {
  grid[y][x] = '#';
  villageArt.push(scenery('oak', x - 1, y - 2.45, 3, 3.5, y + .8));
}
for (const [x,y] of [[14,6],[17,10],[23,8],[32,9],[35,10],[22,12],[35,17],[24,20],[31,21],[39,25],[15,27],[32,25],[21,28],[44,19],[39,11],[3,17],[3,24],[6,14]]) {
  villageArt.push(scenery('flowers', x, y + .15, 1, .65));
}
for (const [x,y] of [[7,4],[7,13],[7,23],[12,7],[13,17],[12,26],[45,25],[15,22]]) {
  villageArt.push(scenery('reeds', x, y - .1, 1, 1));
}
// Small shoreline stones mark the water's edge without expanding the bank.
for (const y of [3,7,10,14,18,22,26,29]) {
  const east=grid[y].indexOf('g',8);
  villageArt.push(scenery('bank-rocks',east-.74,y+.16,.89,.69));
  if (y%2===0) villageArt.push(scenery('bank-rocks',7.44,y-.75,.83,.66));
}
export const haloBush={x:24,y:24};
grid[haloBush.y][haloBush.x]='#';
// This garden has four separate blooms, using the existing pixel palette.
for (const [x,y] of [[33.7,22.1],[34.35,22.1],[33.92,22.65],[34.55,22.65]]) {
  villageArt.push(scenery('garden-flower',x,y,.48,.58));
}
villageArt.push({...scenery('shrub',24-.5,24-.5,2,1.5,24.85),haloBush:true});
export const canoeTiles=[[13,27],[14,27],[12,28],[13,28]];
for(const [x,y] of canoeTiles)grid[y][x]='#';
villageArt.push(scenery('canoe',12.05,27.15,2.5,1.35,28.48));
villageArt.push(scenery('sign', 42.9, 15.85, 1.15, 1.25, 16.85));
grid[16][43] = '#';

function interior(w, h, door, furniture, divider) {
  const tiles = Array.from({length:h}, (_,y) => Array.from({length:w}, (_,x) =>
    x === 0 || x === w - 1 || y === 0 || y === h - 1 ? '#' : '.'));
  tiles[h - 1][door] = 'd';
  if (divider) fill(tiles, ...divider, '#');
  for (const item of furniture) if (item.block) fill(tiles, ...item.block, '#');
  return tiles.map(row => row.join(''));
}
export const mirrorPosition = {x:3,y:1};
const homeArt = [
  {...scenery('bed', 1.06, .84, 2.08, 2.47), block:[1,1,2,2]},
  {...scenery('plant', 4.6, .8, 1.3, 1.55), block:[5,1,1,1]},
  {...scenery('counter', 8.03, .59, 3.91, 2.56), block:[8,1,4,2]},
  {...scenery('hearth', 11.85, .1, 2.15, 3), block:[12,1,2,2]},
  {...scenery('table', 10.03, 4.61, 2.94, 2.38), block:[10,5,3,2]},
  {...scenery('sofa', 1.25, 4.95, 3.7, 2.2), block:[1,6,4,1]},
  {...scenery('mirror', mirrorPosition.x+.22, mirrorPosition.y-.76, .81, 1.32), block:[mirrorPosition.x,mirrorPosition.y,1,1]},
  {...scenery('books', 4.10, .12, 1.18, 1.74), block:[4,1,1,1]},
  {...scenery('blue-rug', 5.85, 4.2, 3.4, 3.55), ground:true},
  {...scenery('rug', 1.2, 3.35, 3, 1.7), ground:true},
];
const elderArt = [
  {...scenery('books', .9, 0, 2.5, 2.7), block:[1,1,2,1]},
  {...scenery('portrait', 5.7, .02, 1.65, 1.2), block:[6,1,1,1]},
  {...scenery('hearth', 9.72, .02, 2.3, 2.75), block:[10,1,2,1]},
  {...scenery('desk', 1.2, 3.25, 3.3, 2.55), block:[1,4,3,1]},
  {...scenery('crates', 9.85, 3.55, 2.1, 1.9), block:[10,4,2,1]},
  {...scenery('rug', 4.25, 2.9, 4.5, 2.7), ground:true},
];
const actor = (id, name, x, y, facing = 'down') => ({id, name, x, y, facing});
export const maps = {
  ...woodlandMaps,
  ...caveMaps,
  village: {
    name: 'Willowbrook',
    well:{id:'willowbrook-well',arrival:{x:29,y:16}},
    guardApproach:{x:44,rows:[12,16]},
    boundaryThought:'I should stick to the path when leaving town.',
    tiles: grid.map(row => row.join('')), art: villageArt,
    npcs: [
      {...actor('thimble','Thimble',22,9,'left'),sprite:'thimble'},
      {...actor('pebble','Velma',41,13,'left'),sprite:'velma'},
      {...actor('hazel','Hazel',24,22,'right'),sprite:'hazel'},
      {...actor('finn','Dagur',25,11,'right'),sprite:'dagur'},
      {...actor('poppy','Heather',26,11,'left'),sprite:'heather'},
      {...actor('moss','Moss',34,21,'up'),sprite:'moss'},
      {...actor('dock','Dock',12,14,'left'),sprite:'dock'},
      {...actor('eugene','Eugene',24,12,'right'),sprite:'eugene'},
      {...actor('buck','Buck',46,14,'left'),sprite:'buck'},
      {id:'bush',name:'Bush',...haloBush,object:true},
      {id:'sign',name:'Trail sign',x:43,y:16,object:true},
    ],
    doors: [{x:20,y:7,map:'home',toX:7,toY:7},{x:37,y:7,map:'elder',toX:6,toY:5}],
  },
  home: {
    name: 'Lyra’s home', tiles: interior(15,9,7,homeArt,[6,1,1,2]), art: homeArt,
    npcs:[
      {...actor('mother','Mom',10,3),sprite:'calico-mother'},
      {...actor('father','Dad',4,4,'right'),sprite:'orange-tabby-father'},
      {id:'bed',name:'Lyra’s bed',x:2,y:2,object:true},
      {id:'mirror',name:'Change Difficulty',...mirrorPosition,object:true}],
    doors:[{x:7,y:8,map:'village',toX:20,toY:8}],
  },
  elder: {
    name: 'Whiskerpaw’s cottage', tiles: interior(13,7,6,elderArt), art: elderArt,
    npcs:[{...actor('elder','Elder Whiskerpaw',6,2),sprite:'whiskerpaw'},
      {id:'portrait',name:'Old portrait',x:6,y:1,object:true},
      {id:'desk',name:'Map table',x:3,y:4,object:true}],
    doors:[{x:6,y:6,map:'village',toX:37,toY:8}],
  },
};

export const buckAside = {x:45,y:13,facing:'down'};
export const woodlandOpen = state => state.quest==='ready' && state.opening?.buckCleared===true;

// Buck's farewell, rather than mentor authorization, clears the entrance.
export function villageMap(state, village = maps.village) {
  if (!woodlandOpen(state)) return village;
  const npcs=village.npcs.map(npc=>npc.id==='buck' ? {...npc,...buckAside} : npc);
  return {...village,npcs};
}
