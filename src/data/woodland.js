// Lane coordinates serve both the collision map and painted terrain.
const lower = [[0,13],[9,13],[12,16],[19,16],[24,7],[34,7],[38,10],[45,10]];
const middle = [[0,10],[9,10],[14,15],[23,15],[27,10],[34,10],[39,15],[45,15]];
const lowerLoop=[[9,13],[11,22],[17,26],[25,26],[31,19],[33,11],[34,7]];
const middleLoop=[[9,10],[11,20],[20,25],[30,24],[39,15]];
const treasure = [[14,15],[14,8],[20,5],[27,5],[30,7],[30,10]];
const upper = [[0,15],[7,15],[12,9],[19,9],[24,14],[31,14],[36,8],[45,8]];
const blocked = [[19,9],[19,4],[23,2]];
const rocks = [[0,8],[6,8],[10,13],[16,13],[20,9],[28,9]];

const width=46;
// Units are quarter-steps. Keep early training on the main paths, then
// give players a quick Upper through route and full-credit side paths.
const trailPacing={lower:4,middle:4,upper:1};
const nearLane=(x,y,road,radius)=>road.slice(1).some(([bx,by],index)=>{
  const [ax,ay]=road[index], dx=bx-ax,dy=by-ay;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
  return Math.hypot(x-ax-t*dx,y-ay-t*dy)<=radius;
});
const npc=(id,name,x,y,art)=>({id,name,x,y,art,facing:'down'});
const object=(id,name,x,y)=>({id,name,x,y,object:true});
const door=(x,y,map,toX,toY)=>({x,y,map,toX,toY});
const prop=(art,x,y,w,h,flag)=>({art,x,y,w,h,depth:y+h,flag});
function createMap(name, roads, props, npcs, doors, rocky=false) {
  const w=rocky?29:width, height=['Lower Woodland','Middle Woodland'].includes(name)?30:22;
  const art=[...props];
  const pond=name==='Lower Woodland'?{x:21,y:22,rx:3.8,ry:2.1}:null;
  const tiles=Array.from({length:height},(_,y)=>Array.from({length:w},(_,x)=>{
    if (doors.some(d=>d.x===x&&d.y===y)) return 'd';
    if (rocky&&x>=24&&Math.abs(y-9)>1) return '#';
    if (name==='Upper Woodland'&&(y<4&&x>=18&&x<=24||y===7&&x>=39&&x<=41)) return '#';
    if (x===0||y===0||x===w-1||y===height-1) return '#';
    if (roads.some(road=>nearLane(x,y,road,1.35+.28*Math.sin(x/3+y)))) return '.';
    if (roads.some(road=>nearLane(x,y,road,2.7))) return 'g';
    return '#';
  }).join(''));
  for(let y=1;y<height-1;y++) for(let x=1;x<w-1;x++){
    if(pond&&Math.hypot((x+.5-pond.x)/(pond.rx+.35),(y+.5-pond.y)/(pond.ry+.35))<1)continue;
    if(npcs.some(n=>Math.abs(n.x-x)+Math.abs(n.y-y)<2)||props.some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<3))continue;
    if(tiles[y][x]==='#'&&((x*17+y*11)%13<2)&&roads.some(road=>nearLane(x,y,road,6))){
      art.push(prop(rocky?'crag':'oak',x-.8,y-1.55,1.9,2.4));
    } else if(tiles[y][x]==='g'&&(x*19+y*13)%11<2){
      art.push(prop(rocky?'scree':x%3?'fern':'flowers',x+.06,y+.25,.82,.62));
    }
  }
  return {name,tiles,roads,pond,art,npcs,doors,zone:'woodland',rocky};
}

function encounterTerrain(map,region){
  const mainTrail=map.tiles.map((row,y)=>Array.from(row,(_,x)=>nearLane(x,y,map.roads[0],2.7)));
  return {...map,region,mainTrail,mainTrailCredit:trailPacing[region]};
}

export const woodlandMaps={
  lower:encounterTerrain(createMap('Lower Woodland',[lower,lowerLoop],[prop('cave-mushrooms',5.11,14.18,.8,.61),prop('bank-rocks',17.2,25.35,1.4,.9),prop('reeds',19,25,1,.9)],[
    {...npc('trail-keeper','Trail Keeper',7,12),sprite:'trail-keeper'},
    {...npc('lookout','Rabbit Lookout',23,11),sprite:'gray-rabbit'},
  ],[door(0,13,'village',45,14),door(45,10,'middle',1,10)]),'lower'),
  middle:encounterTerrain(createMap('Middle Woodland',[middle,treasure,middleLoop],[
    prop('chest',23.06,4.66,.96,.78,'treasure'),
  ],[
    {...npc('chipmunk','Chipmunk',31,9),sprite:'chipmunk'},
    {...npc('guard_boar','Shadow-Touched Boar',22,5,'guard-boar'),guard:true},
    object('boar_treasure','Treasure chest',23,5),
  ],[door(0,10,'lower',44,10),door(45,15,'upper',1,15)]),'middle'),
  upper:encounterTerrain(createMap('Upper Woodland',[upper,blocked],[
    prop('fallen-log',18.7,1.83,5.2,2.08),
    prop('fallen-log',18,9.12,1.04,.66),
    prop('spring',39.3,6.15,2.35,2.05,'spring'),
  ],[
    {...npc('beaver-a','Beaver',19,5),sprite:'beaver-a'},
    {...npc('beaver-b','Other Beaver',20,4),sprite:'beaver-b'},
    object('blocked_path','Fallen trees',22,3),
    object('trail_spring','Recovery spring',40,7),
  ],[door(0,15,'middle',44,15),door(45,8,'foothills',1,8)]),'upper'),
  foothills:createMap('Rocky Foothills',[rocks],[],[
    {...npc('goat','Goat',15,12),sprite:'goat'},
  ],[door(0,8,'upper',44,8),door(28,9,'cave_outer',1,10),door(28,8,'cave_outer',1,9),door(28,10,'cave_outer',1,11)],true),
};
