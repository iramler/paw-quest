import {drawWoodland,drawInterior} from './woodland-art.js';
import {maps as fixture} from '../data/exploration-fixture.js';
import {maps as willowbrook} from '../data/willowbrook.js';
const villagePreview=location.pathname.includes('/willowbrook/'),maps=villagePreview?willowbrook:fixture;
import {startExploration,step,interact,recruit,camera} from '../engine/exploration.js';
let state=(villagePreview?startExploration(maps,'home',3,2):startExploration(maps,'village',20,15)),previous=state,started=0,paused=false;
const canvas=document.querySelector('#world'),ctx=canvas.getContext('2d'),status=document.querySelector('#status'),dialogue=document.querySelector('#dialogue'),held=new Map(),duration=150,tile=32;
const keys={ArrowUp:'up',w:'up',ArrowDown:'down',s:'down',ArrowLeft:'left',a:'left',ArrowRight:'right',d:'right'};
function action(){if(paused){paused=false;return;}if(performance.now()-started>=duration)state=interact(state,maps);}
function cancel(){paused=false;state={...state,dialogue:null};held.clear();}
function menu(){paused=!paused;held.clear();}
addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'&&['Enter',' '].includes(e.key))return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(keys[k]){e.preventDefault();held.set(k,keys[k]);}else if(['Enter','z','Escape','x','Tab'].includes(k)){e.preventDefault();if(!e.repeat){if(k==='Tab')menu();else if(k==='Escape'||k==='x')cancel();else action();}}});
addEventListener('keyup',e=>held.delete(e.key.length===1?e.key.toLowerCase():e.key));addEventListener('blur',()=>held.clear());
for(const b of document.querySelectorAll('[data-dir]')){b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.dir);});for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,e=>held.delete(e.pointerId));}
document.querySelector('#confirm').onclick=action;document.querySelector('#cancel').onclick=cancel;document.querySelector('#menu').onclick=menu;if(document.querySelector('#recruit'))document.querySelector('#recruit').onclick=()=>{if(!paused&&!state.dialogue)state=state.followers.length?{...state,followers:[]}:recruit(state,'halo');};
function frame(now){if(!paused&&!state.dialogue&&held.size&&now-started>=duration){previous=state;state=step(state,[...held.values()].at(-1),maps);started=now;if(previous.mapId!==state.mapId)previous=state;}
const t=Math.min(1,(now-started)/duration),lerp=(a,b)=>a+(b-a)*t,x=lerp(previous.x,state.x),y=lerp(previous.y,state.y),map=maps[state.mapId],c=camera(map,x,y,20,12);
ctx.fillStyle='#101713';ctx.fillRect(0,0,640,384);const colors={'#':'#3b513e','~':'#4889a4','g':'#83a968','.':'#cdbb90','d':'#a77c4c'};
if(villagePreview){if(state.mapId==='village')drawWoodland(ctx,map,c,now);else drawInterior(ctx,map,c);}else for(let j=0;j<map.tiles.length;j++)for(let i=0;i<map.tiles[j].length;i++){ctx.fillStyle=colors[map.tiles[j][i]];ctx.fillRect(Math.floor((i-c.x)*tile),Math.floor((j-c.y)*tile),tile+1,tile+1);}
function actor(ax,ay,color,label){const px=(ax-c.x+.5)*tile,py=(ay-c.y+.5)*tile;ctx.fillStyle=color;ctx.beginPath();ctx.arc(px,py,11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#111';ctx.font='bold 12px sans-serif';ctx.textAlign='center';ctx.fillText(label,px,py+4);}
for(const n of map.npcs)actor(n.x,n.y,'#e1c7f2','N');for(const f of [...state.followers].reverse()){const old=previous.followers.find(p=>p.id===f.id)??f;actor(lerp(old.x,f.x),lerp(old.y,f.y),'#91d9ff','H');}actor(x,y,'#f7bc68','L');ctx.fillStyle='#222';const d={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]}[state.facing];ctx.fillRect((x-c.x+.5)*tile+d[0]*10-2,(y-c.y+.5)*tile+d[1]*10-2,4,4);
status.textContent=map.name+' · '+state.x+', '+state.y+' · Steps '+state.steps;dialogue.hidden=!paused&&!state.dialogue;dialogue.textContent=paused?'Test menu — A or B to close':state.dialogue?state.dialogue.name+': '+state.dialogue.text:'';requestAnimationFrame(frame);}
requestAnimationFrame(frame);
