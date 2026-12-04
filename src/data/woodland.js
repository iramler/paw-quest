// Lane coordinates serve both the collision map and painted terrain.
const lower = [[0,13],[9,13],[12,16],[19,16],[24,7],[34,7],[38,10],[45,10]];
const middle = [[0,10],[9,10],[14,15],[23,15],[27,10],[34,10],[39,15],[45,15]];
const treasure = [[14,15],[14,8],[20,5],[27,5],[30,7],[30,10]];
const upper = [[0,15],[7,15],[12,9],[19,9],[24,14],[31,14],[36,8],[45,8]];
const blocked = [[19,9],[19,4],[23,2]];
const rocks = [[0,8],[6,8],[10,13],[16,13],[20,9],[27,9]];

const width=46,height=22;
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
  const w=rocky?29:width;
  const art=[...props];
  const tiles=Array.from({length:height},(_,y)=>Array.from({length:w},(_,x)=>{
    if (doors.some(d=>d.x===x&&d.y===y)) return 'd';
    if (name==='Upper Woodland'&&(y<4&&x>=18&&x<=24||y===7&&x>=39&&x<=41)) return '#';
    if (x===0||y===0||x===w-1||y===height-1) return '#';
    if (roads.some(road=>nearLane(x,y,road,1.35+.28*Math.sin(x/3+y)))) return '.';
    if (roads.some(road=>nearLane(x,y,road,2.7))) return 'g';
    return '#';
  }).join(''));
  for(let y=1;y<height-1;y++) for(let x=1;x<w-1;x++){
    if(npcs.some(n=>Math.abs(n.x-x)+Math.abs(n.y-y)<2)||props.some(p=>Math.abs(p.x-x)+Math.abs(p.y-y)<3))continue;
    if(tiles[y][x]==='#'&&((x*17+y*11)%13<2)&&roads.some(road=>nearLane(x,y,road,6))){
      art.push(prop(rocky?'crag':x%4===0?'amber-tree':'oak',x-.8,y-1.55,1.9,2.4));
    } else if(tiles[y][x]==='g'&&(x*19+y*13)%11<2){
      art.push(prop(rocky?'scree':x%3?'fern':'flowers',x+.06,y+.25,.82,.62));
    }
  }
  return {name,tiles,roads,art,npcs,doors,zone:'woodland',rocky};
}

export const woodlandMaps={
  lower:{...createMap('Lower Woodland',[lower],[prop('cave-mushrooms',5.11,14.18,.8,.61)],[
    npc('trail-keeper','Trail Keeper',7,12,'tortoise'),
    {...npc('lookout','Rabbit Lookout',23,11),sprite:'gray-rabbit'},
  ],[door(0,13,'village',45,14),door(45,10,'middle',1,10)]),region:'lower'},
  middle:{...createMap('Middle Woodland',[middle,treasure],[
    prop('chest',23.06,4.66,.96,.78,'treasure'),
  ],[
    npc('chipmunk','Chipmunk',31,9,'chipmunk'),
    {...npc('guard_boar','Shadow-Touched Boar',22,5,'guard-boar'),guard:true},
    object('boar_treasure','Treasure chest',23,5),
  ],[door(0,10,'lower',44,10),door(45,15,'upper',1,15)]),region:'middle'},
  upper:{...createMap('Upper Woodland',[upper,blocked],[
    prop('fallen-log',18.7,1.83,5.2,2.08),
    prop('fallen-log',18,9.12,1.04,.66),
    prop('spring',39.3,6.15,2.35,2.05,'spring'),
  ],[
    npc('beaver-a','Beaver',19,5,'beaver'),
    npc('beaver-b','Other Beaver',20,4,'beaver'),
    object('blocked_path','Fallen trees',22,3),
    object('trail_spring','Recovery spring',40,7),
  ],[door(0,15,'middle',44,15),door(45,8,'foothills',1,8)]),region:'upper'},
  foothills:createMap('Rocky Foothills',[rocks],[
    {...prop('cave-mouth',24.5,5.8,4.5,4.6),depth:9.25},
  ],[
    npc('goat','Goat',15,12,'goat'),
  ],[door(0,8,'upper',44,8),door(27,9,'cave_outer',1,10)],true),
};
