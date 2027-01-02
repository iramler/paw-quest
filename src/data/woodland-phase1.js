import {connectWoodlandTrailWidths} from './woodland-boundaries.js';
import {redesignedCaveArrival,redesignedCaveId} from './gaunt-cave.js';
import layouts from './woodland-phase1-layouts.js';
import expansion,{removedGatheringBridgeTiles} from './woodland-phase2-layouts.js';
import outdoors from './woodland-phase3-layouts.js';
import {deepWoodlandEvent} from './deep-woodland-events.js';
import {hiddenHollowEvent} from './hidden-hollow-events.js';

export const woodlandEdition='woodland-redesign';
export const entranceId='woodland_entrance';
export const brooksideId='brookside_trail';
export const encampmentId='ranger_encampment';
export const gatheringId='gathering_grounds';
export const hollowId='hidden_hollow';
export const workshopId='beaver_workshop';
export const deepWoodlandId='deep_woodland';
export const rockyFoothillsId='rocky_foothills';
export const beetleGuard='beetle_nest';
export const mightstone='mightstone';
export const hollowSpring='hollow_spring';
export const boarGuard='guard_boar';
export const fallenTree='fallen-tree';
export const fallenTreeDisplacement={x:-3,y:1};
export const steppingStoneFlag='stepping-stone-crossing';

export const onSteppingStone=(map,x,y)=>map.terrain?.[y]?.[x]==='s'&&!map.secondaryTrails;
export function fallenTreePushPlan(scene,y) {
  const side=y<scene.y?-1:1;
  return {
    brace:{x:scene.x+2,y:scene.y+side},
    finish:{x:scene.x+2+fallenTreeDisplacement.x,y:scene.y+side+fallenTreeDisplacement.y},
  };
}

const content={
  [deepWoodlandId]:{C2:['damaged-trees','damaged-trees']},
  [rockyFoothillsId]:{
    N8:['billy','npc'], S1:['foothills-lower-sign','sign'], S2:['foothills-upper-sign','sign'],
    M2:[beetleGuard,'guard'], U2:[mightstone,'mightstone'], V1:['scenic-overlook','overlook'],
  },
  [entranceId]:{
    N1:['trail-keeper','npc','trail-keeper'], N2:['grayson','npc','gray-rabbit'],
    L1:['ancient-oak','oak'], L2:['woodland-sign','sign'], L3:['sun-rock','rock'],
  },
  [brooksideId]:{
    N2:['mary','npc','chipmunk'], F1:['reflection','scene'], L1:[fallenTree,'tree'],
    M1:[boarGuard,'guard'], U1:['spiritstone','stone'],
  },
  [workshopId]:{
    BEA:['beaver-a','npc'], OTH:['beaver-b','npc'], BENCH:['workbench','workbench'],
    LOGS:['timber','timber'], PLANKS:['planks','planks'], TOOLS:['tool-rack','tool-rack'],
    FRAME:['bridge-components','bridge-components'], X1:['unfinished-bridge','inspection'],
  },
  [hollowId]:{S1:[hollowSpring,'spring'],F2:['hollow-clearing','clearing']},
  [gatheringId]:{C1:['gathering-station','station'],S1:['gathering-north-sign','sign'],S2:['gathering-south-sign','sign']},
  [encampmentId]:{
    ROB:['robert','npc'], HEN:['henry','npc'], GEO:['george','npc'], MAR:['martha','npc'],
    FIRE:['campfire','campfire'], MAP:['camp-map-table','map-table'], SIGN:['camp-sign','sign'],
  },
};
const names={
  'trail-keeper':'Trail Keeper', grayson:'Grayson', 'woodland-sign':'Crossroads sign',
  [boarGuard]:'Stumpcrusher', spiritstone:'Glowing stone',
};
const connections={
  [entranceId]:{
    T1:['village',45,14], T3:[brooksideId,25,1], T13:[brooksideId,43,1],
    T2:[encampmentId,1,12], T4:[gatheringId,1,6],
  },
  [brooksideId]:{
    T3:[entranceId,25,32], T13:[entranceId,43,32], T6:[gatheringId,1,30],
  },
  [encampmentId]:{
    T2:[entranceId,46,12], T5:[gatheringId,13,1],
  },
  [gatheringId]:{
    T4:[entranceId,46,30], T5:[encampmentId,13,22], T6:[brooksideId,46,20],
    T7:[hollowId,11,1], T8:[workshopId,1,13], T9:[deepWoodlandId,4,1],
  },
  [hollowId]:{T7:[gatheringId,11,36]},
  [workshopId]:{T8:[gatheringId,38,13]},
  [deepWoodlandId]:{T9:[gatheringId,26,36],T10:[rockyFoothillsId,1,19]},
  [rockyFoothillsId]:{T10:[deepWoodlandId,48,19],T11:[redesignedCaveId,...redesignedCaveArrival]},
};
const xyKey=(x,y)=>x+','+y;
// The southeast exit had a disconnected painted cap across three grass tiles.
// Path paint here is independent of the authored encounter-credit terrain.
const trailApproachPaint={
  [entranceId]:[[44,30],[45,30],[46,30]],
};
const regionNames={
  [entranceId]:'Woodland Entrance',[brooksideId]:'Brookside Trail',[encampmentId]:'Ranger Encampment',
};
// Original formations are shared with the classic edition. Current maps
// own their population IDs, including when two use the same template.
const populations={
  [entranceId]:tables=>tables.lower,
  [brooksideId]:tables=>tables.middle,
  [gatheringId]:tables=>tables.middle,
  [deepWoodlandId]:tables=>tables.upper,
  [rockyFoothillsId]:({upper})=>({
    ...upper,
    // Retain all old groups (also needed for suspended battles). Original
    // weights total 10,000. Add 40% beetle encounters without changing pace.
    groups:[
      ...upper.groups.map(group=>({...group,weight:group.weight*3})),
      {enemies:['cave_beetle'],weight:8000},
      {enemies:['iron_beetle'],weight:5000},
      {enemies:['cave_beetle','iron_beetle'],weight:7000},
    ],
  }),
};
export function woodlandEncounters(tables){
  return Object.fromEntries(Object.entries(populations).map(([id,build])=>[id,build(tables)]));
}
const isScenery=point=>point.decorative||point.kind==='tent'||point.kind==='crate';
const isInspection=point=>['clearing','inspection','damaged-trees','overlook'].includes(point.kind);

function makeMap(id,layout) {
  const safeTiles=new Set(layout.safe_tiles?.map(([x,y])=>xyKey(x,y)));
  const doors=[], boundaries=[];
  for(const {id:link,xy,local,mouth,enabled=true} of layout.transitions){
    if(!enabled)continue;
    const [x,y]=xy??local;
    const [destination,toX,toY]=connections[id][link];
    if(toX===undefined)boundaries.push({id:link,x,y,name:destination});
    else for(const [doorX,doorY] of [[x,y],...(mouth??[])]){
      doors.push({id:link,x:doorX,y:doorY,map:destination,toX,toY});
    }
  }
  const points=layout.objects.map(item=>{
    const [key,kind,sprite=item.sprite]=content[id][item.id]??[item.id,item.kind??'berry'];
    const [x,y]=item.tile??item.solid_xy??item.xy??item.tiles[0];
    const name=kind==='berry'?'Berry bush':names[key]??item.name;
    return {id:key,kind,name,x,y,sprite,interactionTile:item.approach??item.approach_xy,
      object:kind!=='npc'&&kind!=='guard',guard:kind==='guard',
      ...(item.footprint||item.tiles?{footprint:item.footprint??item.tiles}:{}),
      ...(item.directions?{directions:item.directions}:{}),
      ...(item.kind==='scenery'||item.decorative?{decorative:true}:{}),
      ...(item.narration?{narration:item.narration}:{}),
      ...(item.checkpoint?{checkpoint:{mapId:id,x:item.checkpoint[0],y:item.checkpoint[1]}}:{}),
      ...(key===boarGuard?{art:'guard-boar'}:{}),...(item.enemies?{enemies:item.enemies}:{}),facing:'down'};
  });
  const terrain=layout.rows;
  // Interactables carry their own collision so relocation and collection can open a tile.
  const tileTypes={o:'g',g:'g',p:'.','=':'.',s:'.',X:'g','~':'~'};
  if(id===deepWoodlandId||id===rockyFoothillsId)tileTypes.x='g';
  const tree=points.find(point=>point.id===fallenTree);
  const solid=new Set(points.filter(point=>['damaged-trees','overlook','tree','sign'].includes(point.kind))
    .flatMap(point=>(point.footprint??[[point.x,point.y]]).map(([x,y])=>xyKey(x,y))));
  const tiles=terrain.map((row,y)=>Array.from(row,(tile,x)=>
    solid.has(xyKey(x,y))?'#':tileTypes[tile]??'#').join(''));
  const region=Object.hasOwn(populations,id)?id:undefined;
  const plants=layout.gathering_clearings?.flatMap(({decorations},index)=>
    decorations.map(([x,y])=>({x,y,kind:['herbs','mushrooms','flowers'][index]})))??[];
  if(layout.decorative_shore_rocks){
    plants.push(...layout.decorative_shore_rocks.map(([x,y])=>({x,y,kind:'moss-rock'})));
    plants.push({x:6,y:11,kind:'flowers'},{x:16,y:12,kind:'herbs'},{x:8,y:10,kind:'herbs'});
  }
  for(const point of layout.decorative_landmarks??[]) {
    const [x,y]=point.xy;
    plants.push({x,y,kind:point.id==='ancient-root'?'root-arch':'moss-rock'});
  }
  for(const [x,y] of layout.decorative_rock_tiles??[])plants.push({x,y,kind:'foothills-rock'});
  if(id===rockyFoothillsId)plants.push({x:17,y:36,kind:'nest-overhang'},{x:34,y:30,kind:'overlook-view'},
    {x:37,y:28,kind:'cave-gate'});
  return {
    ...(layout.elevation_rows?{elevations:layout.elevation_rows,slopes:layout.slopes}:{}),
    ...(id===deepWoodlandId||id===rockyFoothillsId?{outdoorRegion:id}:{}),
    name:layout.zone?.name??regionNames[id],tiles,terrain,art:[],doors,boundaries,zone:'woodland',
    region,redesign:true,trailApproachPaint:trailApproachPaint[id]??[],
    ...(tree?{fallenTree:tree}:{}),
    npcs:points.filter(point=>point.kind!=='scene'&&!isScenery(point)&&!isInspection(point)),
    scenery:points.filter(isScenery),
    inspections:points.filter(isInspection),
    events:layout.trigger?[(id===deepWoodlandId?deepWoodlandEvent:hiddenHollowEvent)(layout.trigger)]:[],
    spring:points.find(point=>point.kind==='spring'),
    scenes:points.filter(point=>point.kind==='scene'),
    herbs:layout.decorative_herbs??[],
    secondaryTrails:!!layout.zone,
    plants,
    safe:(x,y)=>!region?'.g'.includes(tiles[y]?.[x]??'#'):safeTiles.has(xyKey(x,y)),
    mainTrail:terrain.map(row=>Array.from(row,tile=>tile==='p')),
    mainTrailCredit:id===deepWoodlandId||id===rockyFoothillsId?1:2,
  };
}

export const {maps:phaseOneMaps,villageDepartures:woodlandVillageDepartures}=connectWoodlandTrailWidths(
  Object.fromEntries(Object.entries({...layouts,...expansion,...outdoors}).map(([id,layout])=>[id,makeMap(id,layout)])),
  entranceId,
);
export function isPhase4RelocationTile(mapId,x,y) {
  if(mapId===gatheringId&&removedGatheringBridgeTiles.some(tile=>tile[0]===x&&tile[1]===y))return true;
  return phaseOneMaps[mapId]?.npcs.some(point=>point.x===x&&point.y===y&&
    (point.id==='nest-approach-berries'||point.id==='gathering-north-sign'||point.id==='sun-rock'||point.id.startsWith('hollow-approach-berries-')))??false;
}

export const villageGrayson={id:'grayson',kind:'npc',name:'Grayson',sprite:'gray-rabbit',x:24,y:21,facing:'down'};

export function phaseOneMapForState(state,map) {
  if(!map.redesign)return map;
  const tree=map.fallenTree;
  const cleared=tree&&(state.woodland?.flags.includes(fallenTree)||
    state.scriptedDefeats?.includes(boarGuard)||state.radiantUnlocked);
  const npcs=map.npcs.filter(point=>
    !(cleared&&point.id===fallenTree)&&
    !(point.id==='grayson'&&state.radiantUnlocked)&&
    !(point.guard&&state.scriptedDefeats?.includes(point.id))&&
    !(point.id==='spiritstone'&&state.treasures?.includes(point.id)));
  if(!cleared)return {...map,npcs};
  const tiles=[...map.tiles];
  for(const [x,y] of tree.footprint){
    tiles[y]=tiles[y].slice(0,x)+(map.terrain[y][x]==='p'?'.':'g')+tiles[y].slice(x+1);
  }
  const settledTreeTiles=tree.footprint.map(([x,y])=>[x+fallenTreeDisplacement.x,y+fallenTreeDisplacement.y]);
  for(const [x,y] of settledTreeTiles){
    tiles[y]=tiles[y].slice(0,x)+'#'+tiles[y].slice(x+1);
  }
  return {...map,npcs,tiles,fallenTreeCleared:true,settledTreeTiles};
}
