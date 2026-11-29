// Working layout, not final artwork or quest scripts.
const grid=Array.from({length:32},(_,y)=>Array.from({length:40},(_,x)=>x===0||x===39||y===0||y===31?'#':x<=3+Math.round(Math.sin(y/5))?'~':'g'));
function rect(x,y,w,h,t){for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)grid[j][i]=t;}
rect(7,14,32,2,'.');rect(11,8,2,7,'.');rect(28,8,2,7,'.');rect(17,11,8,8,'.');rect(19,13,3,3,'~');
rect(8,3,8,5,'#');grid[7][12]='d';rect(25,3,8,5,'#');grid[7][29]='d';
rect(8,19,7,5,'#');rect(28,19,7,5,'#');rect(11,16,2,3,'.');rect(30,16,2,3,'.');
for(const [x,y] of [[6,2],[18,3],[22,5],[36,3],[35,9],[6,11],[36,12],[37,17],[6,25],[8,29],[35,28],[37,26],[34,11]])grid[y][x]='#';
grid[13][36]='#'; // future Halo bush
const home=['###############','#.....#.......#','#.....#.......#','#.............#','#.............#','#.............#','#.............#','#.............#','#######d#######'];
const elder=['#############','#...........#','#...........#','#...........#','#...........#','#...........#','######d######'];
export const maps={village:{name:'Willowbrook',tiles:grid.map((r,y)=>y===0||y===31?'#'.repeat(48):'#'+'g'.repeat(7)+r.map((v,x)=>x===0?'~':v).join('')),npcs:[{x:32,y:16,name:'Villager (placeholder)',text:'Welcome to Willowbrook!'},{x:45,y:14,name:'Woodland exit (preview gate)',text:'The woodland is not open in this layout preview.'}],doors:[{x:20,y:7,map:'home',toX:7,toY:7},{x:37,y:7,map:'elder',toX:6,toY:5}]},home:{name:"Lyra's home",tiles:home,npcs:[{x:3,y:4,name:'Parent (placeholder)',text:'Good morning, Lyra!'},{x:11,y:4,name:'Parent (placeholder)',text:'Enjoy your adventure!'}],doors:[{x:7,y:8,map:'village',toX:20,toY:8}]},elder:{name:"Whiskerpaw's cottage",tiles:elder,npcs:[{x:6,y:2,name:'Elder Whiskerpaw',text:'Welcome, young adventurer. (Quest scripting pending.)'}],doors:[{x:6,y:6,map:'village',toX:37,toY:8}]}};
