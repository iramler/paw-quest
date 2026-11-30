import {createRng} from '../engine/rng.js';
import {startPartyBattle,resolvePartyRound,availableSkills,attemptFlee,fleeChance,canRadiant} from '../engine/party-battle.js';
import {applyUpgrade} from '../engine/calculations.js';
import {lyraBattlePoses} from './lyra-art.js';
import {loadCharacterSheet} from './sprite-sheet.js';
import {drawHealing} from './healing-art.js';
const get=id=>document.getElementById(id),ctx=document.querySelector('canvas').getContext('2d');
let data,state,rng,lyra,halo,playback;
const poseDuration=330;
let idleFrame=-1;
const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const option=(value,text)=>{const e=el('option',text);e.value=value;return e;};
const name=id=>id.replace(/^(lyra|halo)_/,'').replaceAll('_',' ');
async function load(n){const r=await fetch(new URL('../data/'+n+'.json',import.meta.url));if(!r.ok)throw new Error('Cannot load '+n);const d=await r.json();if(d.schemaVersion!==1)throw new Error('Unsupported schema');return d.records;}
function render(){
 get('fighters').replaceChildren(...[...state.foes,...state.party].map(f=>el('div',f.name+' HP '+f.hp+'/'+f.stats.hp+' MP '+f.mp+'/'+f.stats.mp+(f.level?' Lv '+f.level+' XP '+f.xp:'')+(f.entangled?' | Entangled':'')+Object.entries(f.modifiers??{}).map(([stat,m])=>' | '+stat.toUpperCase()+' '+(m.fraction*100)+'%').join(''))));
 get('status').textContent='Round '+state.round+' | '+state.outcome+' | '+state.difficulty;
 get('flee').disabled=state.outcome!=='active'||state.scripted||!!playback;get('flee').textContent=state.scripted?'Flee unavailable':'Flee ('+Math.round(100*fleeChance(state,data))+'%)';
 get('upgrade').disabled=state.outcome!=='active'||!!playback;
 const selected=get('upgradeHero').value;get('upgradeHero').replaceChildren(...state.party.map(a=>option(a.id,a.name)));if(state.party.some(a=>a.id===selected))get('upgradeHero').value=selected;updateUpgradeStats();
 get('log').replaceChildren(...state.log.map(x=>el('li',x)));
 get('combo').replaceChildren();
 if(!playback&&canRadiant(state,data)){
  const target=el('select');target.setAttribute('aria-label','Radiant Blade target');for(const f of state.foes.filter(f=>f.hp>0))target.append(option(f.id,f.name));
  const button=el('button','Radiant Blade ('+data.combos.radiant_blade.mpEach+' MP each)');button.addEventListener('click',()=>{try{resolve((events)=>resolvePartyRound(state,[{skill:'radiant_blade',target:target.value}],data,rng,events));}catch(e){get('status').textContent=e.message;}});
  get('combo').append(target,button);
 }
 get('commands').replaceChildren();get('attack').disabled=state.outcome!=='active'||!!playback;
 if(state.outcome==='active'&&!playback)for(const a of state.party.filter(a=>a.hp>0)){
  const box=el('fieldset'),skill=el('select'),target=el('select');box.dataset.actor=a.id;
  box.append(el('legend',a.name));skill.setAttribute('aria-label',a.name+' action');target.setAttribute('aria-label',a.name+' target');
  for(const id of availableSkills(a,data))skill.append(option(id,name(id)+' ('+data.skills[id].mp+' MP)'));
  const update=()=>{const t=data.skills[skill.value].target;target.replaceChildren();target.disabled=!['enemy','ally'].includes(t);if(!target.disabled)for(const f of (t==='enemy'?state.foes:state.party).filter(f=>f.hp>0))target.append(option(f.id,f.name));};
  skill.addEventListener('change',update);box.append(skill,target);get('commands').append(box);update();
 }
 drawBattle(playback?.steps[0]);
}
function drawBattle(step,elapsed=0,now=performance.now()) {
 ctx.clearRect(0,0,640,240);
 ctx.imageSmoothingEnabled=false;
 for(const [group,right] of [[state.foes,false],[state.party,true]])group.forEach((f,i)=>{
  let x=(right?440:20)+(i%2)*90;
  const y=25+Math.floor(i/2)*72;
  if(f.id==='lyra'&&lyra){
   const {image,manifest}=lyra;
   const rest=(!f.hp?'defeated':!playback&&state.outcome==='victory'?'raise':'idle');
   const [col,row]=manifest.poses[step?.lyra??rest];
   const {cellWidth,cellHeight}=manifest;
   x-=55;
   ctx.drawImage(image,col*cellWidth,row*cellHeight,cellWidth,cellHeight,x,y,112,112);
   ctx.fillStyle='#f5e8c9';
   ctx.font='11px system-ui';
   ctx.fillText(f.name,x+42,y+119,85);
  }else if(f.id==='halo'){
   const {image,manifest}=halo;
   const {rows,columns,frameWidth,frameHeight,frameMs}=manifest;
   const pose=step?.halo??(!f.hp?'defeated':!playback&&state.outcome==='victory'?'victory':'idle');
   const loop=[0,1,2,1];
   const resting=pose==='idle'||pose==='victory';
   const index=step?.halo!==pose&&pose==='defeated'?columns-1:resting?loop[Math.floor(now/frameMs)%loop.length]:
     Math.min(columns-1,Math.floor(elapsed/step.duration*columns));
   x-=38;
   ctx.drawImage(image,index*frameWidth,rows.indexOf(pose)*frameHeight,frameWidth,frameHeight,
     x-(pose==='attack'&&index===2?10:0),y+14,112,112);
   ctx.fillStyle='#f5e8c9';
   ctx.font='11px system-ui';
   ctx.fillText(f.name,x+42,y+119,85);
  }else{
   ctx.globalAlpha=f.hp?1:.25;
   ctx.fillStyle=right?'#f5e8c9':'#80ad67';
   ctx.fillRect(x,y,45,40);
   ctx.globalAlpha=1;
   ctx.fillStyle='#f5e8c9';
   ctx.font='11px system-ui';
   ctx.fillText(f.name,x,y+53,85);
  }
 });
 if(step?.healing){
  const targets=step.targets.map(target=>({x:target==='lyra'?441:548,y:103}));
  drawHealing(ctx,targets,Math.min(1,elapsed/step.duration),step.healing==='healing_wave');
 }
}
function animate(now){
 if(playback){
  let elapsed=(now-playback.started)*playback.speed;
  const step=playback.steps.find(step=>{
   if(elapsed<step.duration)return true;
   elapsed-=step.duration;
   return false;
  });
  if(step) drawBattle(step,Math.max(0,elapsed),now);
  else{playback=null;render();}
 }else if(state?.party.some(actor=>actor.id==='halo')){
  const frame=Math.floor(now/halo.manifest.frameMs);
  if(frame!==idleFrame){idleFrame=frame;drawBattle(undefined,0,now);}
 }
 requestAnimationFrame(animate);
}
function resolve(action){
 const events=[];
 state=action(events);
 const steps=events.flatMap(event=>{
  const healing=['lyra_heal','halo_heal','healing_wave'].includes(event.skill)?event.skill:null;
  const effect=healing?{healing,targets:event.targets}:{};
  if(event.actor==='halo'){
   const pose=event.type==='damage'?'hurt':event.skill==='attack'?'attack':event.skill==='defend'?'guard':'cast';
   const duration=halo.manifest.columns*halo.manifest.frameMs;
   const action={halo:pose,duration,...effect};
   return event.type==='damage'&&event.defeated?[action,{halo:'defeated',duration}]:[action];
  }
  return lyraBattlePoses([event]).map((pose,index)=>({
   lyra:pose,duration:poseDuration,...effect,
   ...(event.skill==='radiant_blade'&&index===0?{halo:'cast'}:{}),
  }));
 });
 if(!steps.length){render();return;}
 let speed=1;
 try {
  const selected=JSON.parse(localStorage.getItem('paw-quest.settings'))?.battleSpeed;
  if ([.75,1,1.5].includes(selected)) speed=selected;
 } catch { /* Default speed works without storage. */ }
 playback={steps,started:performance.now(),speed};
 render();
}

function reset(){try{const level=get('level').valueAsNumber;if(!Number.isInteger(level)||level<1||level>8)throw new Error('Choose level 1–8');const heroes=[{id:'lyra',level}];if(get('halo').checked)heroes.push({id:'halo',level});const foes=[...get('groups').querySelectorAll('select')].map(s=>s.value).filter(Boolean);const nextRng=createRng(get('seed').valueAsNumber);state=startPartyBattle(data,heroes,get('boss').checked?['gaunt','angel']:foes,{radiantUnlocked:get('radiant').checked,difficulty:get('difficulty').value,scripted:get('scripted').checked});rng=nextRng;playback=null;render();}catch(e){get('status').textContent=e.message;}}
function updateUpgradeStats(){const a=state.party.find(a=>a.id===get('upgradeHero').value);const old=get('upgradeStat').value;const stats=['hp','mp',data.characters[a.definition].primaryStat];get('upgradeStat').replaceChildren(...stats.map(s=>option(s,s.toUpperCase())));if(stats.includes(old))get('upgradeStat').value=old;}
get('upgradeHero').addEventListener('change',updateUpgradeStats);
get('upgrade').addEventListener('click',()=>{try{const id=get('upgradeHero').value;const a=state.party.find(a=>a.id===id);const stat=get('upgradeStat').value,tier=get('upgradeTier').value;const n=applyUpgrade(a,data.characters[a.definition],stat,tier,data.balance);state={...state,party:state.party.map(x=>x.id===id?n:x),log:[...state.log,a.name+' receives '+(n.stats[stat]-a.stats[stat])+' permanent '+stat.toUpperCase()+'.']};render();}catch(e){get('status').textContent=e.message;}});
get('flee').addEventListener('click',()=>{try{resolve(events=>attemptFlee(state,data,rng,events));}catch(e){get('status').textContent=e.message;}});
get('reset').addEventListener('click',reset);
get('attack').addEventListener('click',()=>{try{const commands=[...get('commands').querySelectorAll('fieldset')].map(b=>{const [s,t]=b.querySelectorAll('select');return {actor:b.dataset.actor,skill:s.value,target:t.value};});resolve(events=>resolvePartyRound(state,commands,data,rng,events));}catch(e){get('status').textContent=e.message;}});
try{[lyra,halo]=await Promise.all(['lyra','halo'].map(hero=>loadCharacterSheet(hero,'battle','battle.png')));const keys=['characters','enemies','skills','balance','combos'];data=Object.fromEntries(await Promise.all(keys.map(async k=>[k,await load(k)])));for(let i=0;i<6;i++){const s=el('select');s.setAttribute('aria-label','Enemy slot '+(i+1));s.append(option('','Empty'));for(const [id,e] of Object.entries(data.enemies))if(!['gaunt','angel'].includes(id))s.append(option(id,e.name));s.value=i===0?'green_slime':'';get('groups').append(s);}get('reset').disabled=false;reset();requestAnimationFrame(animate);}catch(e){get('status').textContent=e.message;}
