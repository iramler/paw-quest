// Test geometry only; not canonical Willowbrook.
const tiles=Array.from({length:32},(_,y)=>Array.from({length:40},(_,x)=>x===0||y===0||x===39||y===31?'#':x<4?'~':y===15||x===20?'.':'g'));
for(let y=7;y<12;y++)for(let x=16;x<24;x++)tiles[y][x]='#';
tiles[11][20]='d';
export const maps={village:{name:'Test village',tiles:tiles.map(r=>r.join('')),npcs:[{x:22,y:15,name:'Test villager',text:'Try the doorway north of here!'}],doors:[{x:20,y:11,map:'house',toX:4,toY:5}]},house:{name:'Test interior',tiles:['#########','#.......#','#.......#','#.......#','#.......#','#.......#','####d####'],npcs:[{x:4,y:2,name:'Test resident',text:'Small rooms use a fixed camera.'}],doors:[{x:4,y:6,map:'village',toX:20,toY:12}]}};
