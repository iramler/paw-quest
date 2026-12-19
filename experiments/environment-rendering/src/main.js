import {loadAssets,changePack,releasePack} from './assets.js';
import {QUALITY,validQuality} from './quality.js';
import {Renderer,canOccupy} from './renderer.js';
import {DEFAULTS,PRESETS,generate,diagnostics} from './vegetation.js';
import {WORLD,SCENES,START,SPECIES,COLORS,clamp} from './world.js';
const canvas=document.querySelector('#scene'),status=document.querySelector('#status'),controls=document.querySelector('#controls');
const clone=o=>JSON.parse(JSON.stringify(o));
let config=clone(DEFAULTS),assets,renderer,trees=[],stats,player={...START,direction:'up',moving:false},camera={...START},keys=new Set(),samples=[],last=0,ticks=0,lastHudKey="",paused=false,ready=false;
let quality=validQuality(new URLSearchParams(location.search).get('quality')),qualityBusy=false;
async function setQuality(next){
 next=validQuality(next);
 if(qualityBusy)throw Error('Quality change in progress');
 if(next===quality)return;
 qualityBusy=true;buildControls();
 try{
  const previous=assets,updated=await changePack(previous,next);
  renderer.applyQuality(next,updated);assets=updated;quality=next;
  if(previous!==updated)releasePack(previous);
 }finally{qualityBusy=false;buildControls()}
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const limits={
 seed:[0,2147483647,1],density:[.25,2.2,.05],strength:[0,5,.1],range:[70,850,10],sizeVariation:[0,1,.05],
 transitionWidth:[5,90,1],irregularity:[0,100,2],shadowOpacity:[0,1,.05],shadowSoftness:[0,10,1],shadowScale:[.65,1.5,.05],shadowOffset:[0,25,1],canopyTransparency:[.05,1,.05],zoom:[.55,1.5,.05]
};
function valid(input){
 if(!input||typeof input!=='object')throw Error('Expected configuration object');
 let next=clone(DEFAULTS);
 for(let [k,[min,max]] of Object.entries(limits)){if(k in input){if(typeof input[k]!=='number'||!Number.isFinite(input[k]))throw Error('Invalid '+k);next[k]=clamp(input[k],min,max)}}
 next.seed=Math.trunc(next.seed);
 for(let k of ['diagnostics','anchors','collisions','grid'])if(k in input)next[k]=Boolean(input[k]);
 if(input.preset in PRESETS)next.preset=input.preset;
 if(input.weights!==undefined){if(!Array.isArray(input.weights)||input.weights.length!==8||input.weights.some(w=>typeof w!=='number'||!Number.isFinite(w)||w<0)||!input.weights.some(w=>w>0))throw Error('Expected eight nonnegative species weights with positive sum');next.weights=input.weights.map(w=>clamp(w,0,10))}
 return next;
}
function safePosition(x,y){
 for(let r=0;r<200;r+=12)for(let i=0;i<12;i++){
  let nx=x+r*Math.cos(i*Math.PI/6),ny=y+r*Math.sin(i*Math.PI/6);
  if(canOccupy(nx,ny,trees))return {x:nx,y:ny};
 }
 return {...START};
}
function teleport(x,y){
 Object.assign(player,safePosition(x,y));Object.assign(camera,player);player.moving=false;renderer.reset();
}
function regenerate(){
 const start=performance.now();trees=generate(config,assets.trees);stats=diagnostics(trees);
 if(!canOccupy(player.x,player.y,trees))teleport(player.x,player.y);
 renderer.invalidateVegetation();drawMini();refreshStats();regenerateMS=performance.now()-start;
}
function download(name,value){
 const url=URL.createObjectURL(new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function setConfig(patch){const next=valid({...config,...patch}),keys=['seed','density','preset','weights','strength','range','sizeVariation'];let changed=keys.some(k=>JSON.stringify(next[k])!==JSON.stringify(config[k]));config=next;if(changed)regenerate();buildControls()}
function el(tag,attrs={},text=''){
 let n=document.createElement(tag);for(let [k,v] of Object.entries(attrs))n[k]=v;n.textContent=text;return n;
}
let mini,statBox,metricsBox,benchmarkPath=null;
let regenerateMS=0;
function drawMini(){
 if(!mini||!stats)return;
 const g=mini.getContext('2d');g.fillStyle='#283e2c';g.fillRect(0,0,mini.width,mini.height);
 g.strokeStyle='#8d9b7477';g.beginPath();g.moveTo(1000/WORLD.width*mini.width,0);g.lineTo(1000/WORLD.width*mini.width,mini.height);g.stroke();
 for(let t of trees){g.fillStyle=COLORS[SPECIES.indexOf(t.species)];g.beginPath();g.arc(t.x/WORLD.width*mini.width,t.y/WORLD.height*mini.height,t.manual?3:2,0,Math.PI*2);g.fill()}
}
function refreshStats(){
 if(!statBox||!stats)return;
 let shares=SPECIES.map(s=>s+' '+(stats.n?100*stats.counts[s]/stats.n:0).toFixed(0)+'%').join(' · ');
 statBox.textContent=shares+'\nH = '+stats.shannon.toFixed(2)+' | '+stats.n+' procedural trees\n'+Object.entries(stats.regions).map(([r,v])=>r+' H '+v.shannon.toFixed(2)+' ('+v.n+')').join(' · ')+'\nSame-species pairs: '+stats.bins.map(b=>b.hi+'px '+(100*b.rate).toFixed(0)+'%').join(' · ')+'\nRandom-label expectation '+(stats.expected*100).toFixed(1)+'%';
}
function buildControls(){
 controls.replaceChildren();
 const actions=el('div',{className:'actions'});controls.append(actions);
 function button(parent,label,fn){let b=el('button',{type:'button'},label);b.onclick=fn;parent.append(b);return b}
 function range(k,label,parent=controls,regen=false){
  let l=el('label'),txt=el('span',{},label),v=el('span',{},String(config[k])),inp=el('input',{type:k==='seed'?'number':'range',id:k,min:limits[k][0],max:limits[k][1],step:limits[k][2],value:config[k]});
  inp.setAttribute('aria-label',label);l.append(txt,v,inp);parent.append(l);
  inp.oninput=()=>{let val=Number(inp.value);if(Number.isFinite(val)){config[k]=clamp(val,limits[k][0],limits[k][1]);v.textContent=String(config[k]);if(!regen && k==='zoom')clampCamera()}};
  if(regen)inp.onchange=()=>{config=valid(config);regenerate()};
 }
 function toggle(k,label){let l=el('label',{},label),i=el('input',{type:'checkbox',id:k,checked:config[k]});l.append(i);controls.append(l);i.onchange=()=>{config[k]=i.checked;diagnosticsSection.hidden=!config.diagnostics}}
 button(actions,'Regenerate',()=>{regenerate();canvas.focus()});button(actions,'Defaults',()=>{config=clone(DEFAULTS);regenerate();teleport(START.x,START.y);buildControls()});
 let jump=el('select',{id:'scene-select'});jump.setAttribute('aria-label','Jump to scene');for(let k of Object.keys(SCENES))jump.append(el('option',{value:k},k));jump.onchange=()=>{let s=SCENES[jump.value];teleport(s.x,s.y);canvas.focus()};actions.append(jump);
 button(actions,'Go',()=>{let s=SCENES[jump.value];teleport(s.x,s.y);canvas.focus()});
 const qualityLabel=el('label',{},'Graphics quality'),qualitySelect=el('select',{id:'quality',disabled:qualityBusy});qualitySelect.setAttribute('aria-label','Graphics quality');
 for(const name of Object.keys(QUALITY))qualitySelect.append(el('option',{value:name},name[0].toUpperCase()+name.slice(1)));qualitySelect.value=quality;
 qualitySelect.onchange=()=>setQuality(qualitySelect.value).catch(e=>{status.textContent=e.message});qualityLabel.append(qualitySelect);controls.append(qualityLabel);
 range('seed','Seed',controls,true);range('density','Tree density',controls,true);
 let presetLabel=el('label',{},'Composition'),preset=el('select',{id:'preset'});for(let k of Object.keys(PRESETS))preset.append(el('option',{value:k},k));preset.value=config.preset;preset.onchange=()=>setConfig({preset:preset.value,weights:[...PRESETS[preset.value]]});presetLabel.append(preset);controls.append(presetLabel);
 range('strength','Spatial strength',controls,true);range('range','Spatial range (px)',controls,true);range('sizeVariation','Size variation',controls,true);
 let w=el('details',{className:'weights'});w.append(el('summary',{},'Species weights'));
 SPECIES.forEach((s,i)=>{let l=el('label',{},assets.trees[s].name),inp=el('input',{type:'number',min:0,max:10,step:.1,value:config.weights[i]});inp.onchange=()=>{let a=[...config.weights];a[i]=clamp(Number(inp.value)||0,0,10);if(a.some(x=>x>0)){config.weights=a;regenerate()}else inp.value=config.weights[i]};l.append(inp);w.append(l)});controls.append(w);
 range('transitionWidth','Transition width');range('irregularity','Edge irregularity');range('shadowOpacity','Shadow opacity');range('shadowSoftness','Shadow softness');range('shadowScale','Shadow scale');range('shadowOffset','Shadow offset');range('canopyTransparency','Reveal opacity');range('zoom','Camera zoom');
 button(controls,'Legacy village scale (0.72×)',()=>{config.zoom=.72;buildControls();clampCamera()});
 const diagnosticsSection=el('div');toggle('diagnostics','Diagnostics');toggle('collisions','Collision footprints');toggle('anchors','Ground anchors');toggle('grid','48 px grid');
 mini=el('canvas',{id:'mini',width:280,height:210});mini.setAttribute('aria-label','Species distribution map');diagnosticsSection.append(mini);
 const legend=el('div',{className:'stats'});SPECIES.forEach((s,i)=>{let span=el('span',{},'● '+s+' ');span.style.color=COLORS[i];legend.append(span)});diagnosticsSection.append(legend);
 statBox=el('div',{className:'stats'});metricsBox=el('div',{className:'stats'});diagnosticsSection.append(statBox,metricsBox);diagnosticsSection.hidden=!config.diagnostics;controls.append(diagnosticsSection);
 let exports=el('div',{className:'actions'});button(exports,'Export settings',()=>download('sandbox-settings.json',{version:1,config,quality}));button(exports,'Export placements',()=>download('vegetation-placements.json',{version:1,world:WORLD,config,placements:trees,diagnostics:stats}));
 let file=el('input',{type:'file',accept:'.json,application/json',id:'import-settings'});file.hidden=true;file.onchange=async()=>{try{let val=JSON.parse(await file.files[0].text());if(val.version!==1)throw Error('Unknown settings version');if(val.quality!==undefined)await setQuality(val.quality);config=valid(val.config);regenerate();buildControls();status.textContent='Settings imported'}catch(e){status.textContent=e.message}};button(exports,'Import settings',()=>file.click());exports.append(file);controls.append(exports);drawMini();refreshStats();
}
function clampCamera(){
 const hw=renderer.w/(2*config.zoom),hh=renderer.h/(2*config.zoom);
 camera.x=hw*2>=WORLD.width?WORLD.width/2:clamp(camera.x,hw,WORLD.width-hw);
 camera.y=hh*2>=WORLD.height?WORLD.height/2:clamp(camera.y,hh,WORLD.height-hh);
}
const moveKeys=['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'];
addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(moveKeys.includes(k)&&!['INPUT','SELECT','BUTTON'].includes(document.activeElement.tagName)){e.preventDefault();keys.add(k)}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());
document.addEventListener('visibilitychange',()=>keys.clear());canvas.addEventListener('pointerdown',()=>canvas.focus());
function update(t){
 if(!ready)return;
 const dt=last?Math.min(75,t-last):16.67,interval=last?t-last:0;last=t;
 if(benchmarkPath){
  if(benchmarkPath.start===null)benchmarkPath.start=t;
  const {x,y,moving}=benchmarkPath,phase=moving?(1-Math.cos((t-benchmarkPath.start)/1000*Math.PI/2))/2:0;
  Object.assign(player,{x:x-120*phase,y:y+240*phase,moving,direction:"down"});Object.assign(camera,player);clampCamera();
 }else if(!paused){
  let dx=Number(keys.has('arrowright')||keys.has('d'))-Number(keys.has('arrowleft')||keys.has('a')),
      dy=Number(keys.has('arrowdown')||keys.has('s'))-Number(keys.has('arrowup')||keys.has('w'));
  player.moving=!!(dx||dy);
  if(dx||dy){player.direction=Math.abs(dx)>Math.abs(dy)?(dx>0?'right':'left'):(dy>0?'down':'up');let step=dt*.18/Math.hypot(dx,dy),x=player.x+dx*step,y=player.y+dy*step;
   if(canOccupy(x,player.y,trees))player.x=x;if(canOccupy(player.x,y,trees))player.y=y;
  }
  let mix=reduced.matches?1:1-Math.exp(-dt/110);camera.x+=(player.x-camera.x)*mix;camera.y+=(player.y-camera.y)*mix;clampCamera();
 }
 let m=renderer.draw(player,camera,trees,config,dt,t);if(interval>0){samples.push({interval,...m});if(samples.length>600)samples.shift()}
 let hudKey=config.zoom+":"+m.total+":"+quality;
 if(++ticks%20===0||hudKey!==lastHudKey){lastHudKey=hudKey;let recent=samples.slice(-60),avg=recent.reduce((s,v)=>s+v.interval,0)/Math.max(1,recent.length);
  status.textContent=Math.round(1000/avg)+' FPS · '+m.visible+'/'+trees.length+' trees · '+config.zoom.toFixed(2)+'× · '+quality;
  if(metricsBox)metricsBox.textContent='Paint '+m.drawMS.toFixed(2)+' ms · '+m.chunks+' chunks\n'+m.faded+' revealed canopies · Asset decode estimate '+assets.decodedMiB.toFixed(1)+' MiB\nCache '+m.cachedMiB.toFixed(1)+' MiB · Shadows '+m.shadowMiB.toFixed(1)+' MiB\nEstimated retained graphics '+m.estimatedMiB.toFixed(1)+' MiB';
 }
 requestAnimationFrame(update);
}
try{
 assets=await loadAssets(quality);renderer=new Renderer(canvas,assets,quality);renderer.resize();regenerate();buildControls();teleport(START.x,START.y);ready=true;canvas.focus();requestAnimationFrame(update);
 // Local-only test instrumentation; no storage/network except static assets.
 window.sandbox={setQuality,get quality(){return quality},get qualityBusy(){return qualityBusy},get backing(){return {width:canvas.width,height:canvas.height,nativeDPR:devicePixelRatio}},canOccupy:(x,y)=>canOccupy(x,y,trees),benchmarkPath(v){benchmarkPath=v?{...v,start:null}:null;renderer.reset();},get regenerateMS(){return regenerateMS},get ready(){return ready},get config(){return clone(config)},get trees(){return clone(trees)},get player(){return {...player}},get camera(){return {...camera}},get diagnostics(){return clone(stats)},get metrics(){return clone(samples)},get assetInfo(){return {loadMS:assets.loadMS,decodedMiB:assets.decodedMiB,pack:assets.pack}},setConfig,regenerate,teleport,clearMetrics:()=>{samples=[]},pause:v=>{paused=!!v},get render(){return {...renderer.last}},revealProbe(){let best=null,score=0;for(let tree of trees.filter(t=>t.manual)){let a=assets.trees[tree.species];for(let dy=25;dy<Math.min(tree.height*.85,180);dy+=12)for(let dx=-70;dx<=70;dx+=14){let p={x:tree.x+dx,y:tree.y-dy},s=renderer.overlapScore(tree,a,p);if(s>score&&canOccupy(p.x,p.y,trees)){score=s;best={...p,treeId:tree.id,score}}}}return best},terrainProbe(){let a=renderer.terrain.get(0,1,config),b=renderer.terrain.get(1,1,config);let u=a.getContext('2d').getImageData(576,3,6,576).data,v=b.getContext('2d').getImageData(0,3,6,576).data;let sum=0,max=0;for(let i=0;i<u.length;i++){let d=Math.abs(u[i]-v[i]);sum+=d;max=Math.max(max,d)}return {mean:sum/u.length,max}}};
}catch(e){status.textContent='Initialization failed: '+e.message;console.error(e)}
