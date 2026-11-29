import {createRng} from '../engine/rng.js';
import {startBattle,attackRound} from '../engine/battle.js';
const get=id=>document.getElementById(id);
const ctx=document.querySelector('canvas').getContext('2d');
let state,rng,hero,enemy,balance;
async function load(name){
 const response=await fetch(new URL('../data/'+name+'.json',import.meta.url));
 if(!response.ok) throw new Error('Cannot load '+name);
 const data=await response.json();
 if(data.schemaVersion!==1) throw new Error('Unsupported schema');
 return data.records;
}
function render(){
 get('fighters').textContent=[state.enemy,state.hero].map(f=>f.name+': HP '+f.hp+'/'+f.stats.hp+' | MP '+f.mp+'/'+f.stats.mp).join(' • ');
 get('status').textContent='Round '+state.round+' | '+state.outcome+' | Lyra level '+state.hero.level+' | XP '+state.hero.xp;
 get('attack').disabled=state.outcome!=='active';
 get('log').replaceChildren(...state.log.map(line=>{const li=document.createElement('li');li.textContent=line;return li;}));
 ctx.clearRect(0,0,640,240);
 for(const [f,x,color] of [[state.enemy,80,'#80ad67'],[state.hero,480,'#f5e8c9']]){
  ctx.globalAlpha=f.hp>0?1:.25;ctx.fillStyle=color;ctx.fillRect(x,100,80,80);
  ctx.globalAlpha=1;ctx.fillStyle='#f5e8c9';ctx.font='16px system-ui';ctx.fillText(f.name,x-10,90);
 }
}
function reset(){
 try{rng=createRng(get('seed').valueAsNumber);state=startBattle(hero,enemy,balance);render();}
 catch(error){get('status').textContent=error.message;get('attack').disabled=true;}
}
get('reset').addEventListener('click',reset);
get('attack').addEventListener('click',()=>{state=attackRound(state,{hero,enemy,balance,rng});render();});
try{
 const [characters,enemies,b]=await Promise.all(['characters','enemies','balance'].map(load));
 hero=characters.lyra;enemy=enemies.green_slime;balance=b;
 get('reset').disabled=false;reset();
}catch(error){get('status').textContent=error.message;}
