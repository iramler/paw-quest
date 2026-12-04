export const caveZone='gaunts_cave';
const door=(x,y,map,toX,toY)=>({x,y,map,toX,toY});
const object=(id,name,x,y)=>({id,name,x,y,object:true});
const prop=(art,x,y,w,h,flag)=>({art,x,y,w,h,depth:y+h,flag});
const near=(x,y,[[ax,ay],[bx,by],radius])=>{
  const dx=bx-ax,dy=by-ay;
  const t=Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy)));
  return Math.hypot(x-ax-t*dx,y-ay-t*dy)<=radius;
};

function cavern(name,width,height,{paths,doors,art=[],npcs=[],blockers=[],region,corruption=0}) {
  const passages=paths.flatMap(([radius,...points])=>
    points.slice(1).map((point,index)=>[points[index],point,radius]));
  const tiles=Array.from({length:height},(_,y)=>Array.from({length:width},(_,x)=>{
    if (doors.some(d=>d.x===x&&d.y===y)) return 'd';
    if (x===0||y===0||x===width-1||y===height-1||blockers.some(([a,b])=>x===a&&y===b)) return '#';
    return passages.some(passage=>near(x,y,passage))?'.':'#';
  }).join(''));
  return {name,tiles,doors,art,npcs,zone:caveZone,musicRegion:'cave',region,corruption};
}

export const caveTreasure='cave_treasure';
export const caveSpring='cave_spring';
export const caveSpringCheckpoint={mapId:'cave_recovery',x:7,y:8};

export const caveMaps={
  cave_outer:cavern('Gaunt’s Cave · Entrance',29,17,{
    paths:[[2.25,[0,10],[6,10],[10,13],[15,13]],
      [2.55,[15,13],[20,6],[28,6]],[3.3,[8,10],[10,11]]],
    doors:[door(0,10,'foothills',26,9),door(28,6,'cave_central',1,11)],
    region:'cave_outer',blockers:[[10,10],[24,6]],
    art:[prop('fern',2,8,.9,.65),prop('crag',9.4,7.7,2.4,2.7),prop('fern',13.3,14,.85,.65),
      prop('scree',19.2,8,.8,.8),prop('crag',23.2,3.6,2.2,2.7)],
  }),
  cave_central:cavern('Gaunt’s Cave · Splitstone Cavern',31,21,{
    paths:[[2.45,[0,11],[7,11],[13,14],[20,14],[24,9],[30,9]],
      [2.2,[12,13],[13,7],[17,4]],[2,[17,4],[22,4]],[4.3,[16,14],[20,13]]],
    doors:[door(0,11,'cave_outer',27,6),door(30,9,'cave_deep',1,9)],
    region:'cave_outer',corruption:.27,blockers:[[11,11],[17,11],[25,8]],
    npcs:[object(caveTreasure,'Treasure chest',21,4)],
    art:[prop('crag',9.7,8.4,2.8,3.6),prop('crag',16.6,8.2,2.4,3.3),prop('crystals',17,10.56,.96,1.34),
      prop('crag',24.2,6.2,2.2,2.8),prop('chest',21.06,4.05,.9,.78,caveTreasure)],
  }),
  cave_deep:cavern('Gaunt’s Cave · Deep Cavern',34,22,{
    paths:[[2,[0,9],[7,9],[12,5],[19,5]],
      [2.65,[19,5],[24,14],[28,16],[33,16]],[3.7,[19,6],[22,8]]],
    doors:[door(0,9,'cave_central',29,9),door(33,16,'cave_recovery',1,8)],
    region:'cave_deep',corruption:.65,blockers:[[11,10],[17,9],[26,13]],
    art:[prop('crag',10.4,7.6,2.25,2.8),prop('crag',16.6,6.5,2.5,3.4),
      prop('crag',25.4,10.9,2.5,3.2),prop('scree',28.3,15.1,.8,.7)],
  }),
  cave_recovery:cavern('Gaunt’s Cave · Quiet Spring',16,13,{
    paths:[[2.55,[0,8],[7,8],[12,8],[15,6]],[3.1,[6,6],[8,6]]],
    doors:[door(0,8,'cave_deep',32,16),door(15,6,'gaunt_room',1,8)],
    npcs:[object(caveSpring,'Recovery spring',7,7)],
    art:[prop('spring',6.28,6.1,2,1.63,caveSpring),
      prop('cave-mouth',12.5,2.7,3.5,3.7)],
    corruption:.42,
  }),
  gaunt_room:{
    ...cavern('Gaunt’s Chamber',19,15,{
      paths:[[2.6,[0,8],[6,8]],[5.4,[6,8],[12,8]]],
      doors:[door(0,8,'cave_recovery',14,6)],
      npcs:[object('gaunt_confrontation','Approach Gaunt',13,7)],
      art:[prop('crag',9.1,1.8,2.3,3),prop('crag',14.1,4.4,2.5,3.1),
        prop('crag',11.6,10.6,2.8,3.4)],
      corruption:1,blockers:[[10,4],[15,7],[13,13]],
    }),
    musicRegion:'gaunt_room',
    // Open ground reserved for the encounter, away from the exit and preview marker.
    staging:{gaunt:[12,6],angel:[15,8],lyra:[9,8],halo:[8,8]},
  },
};
