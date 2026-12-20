import {CollisionWorld,Navigator,TapSequence,clientToWorld,NAV_DEFAULTS} from './navigation.js';
import {labTrees,LAB_START,LAB_TARGET,LAB_SPOTS,NAV_PROTOCOL,NAV_DURATION,NAV_EVENTS,summarizeNavigation} from './navigation-lab.js';
import {RENDERER_VERSION,openHistory,readHistory,persistRun,clearHistory,benchmarkType,exportPayload,exportJSON,downloadJSON,shareJSON,copyJSON} from './benchmark-export.js';
import {summarizeFrames,summarizeTraversal,TRAVERSAL,traversalPosition,traversalPhase} from './benchmark.js';
import {loadAssets,changePack,releasePack} from './assets.js';
import {QUALITY,validQuality} from './quality.js';
import {Renderer,canOccupy} from './renderer.js';
import {DEFAULTS,PRESETS,generate,diagnostics} from './vegetation.js';
import {WORLD,SCENES,START,SPECIES,COLORS,clamp} from './world.js';
const canvas=document.querySelector('#scene'),status=document.querySelector('#status'),controls=document.querySelector('#controls');
const clone=o=>JSON.parse(JSON.stringify(o));
let config=clone(DEFAULTS),assets,renderer,trees=[],stats,player={...START,direction:'up',moving:false},camera={...START},keys=new Set(),samples=[],last=0,ticks=0,lastHudKey="",paused=false,ready=false;
let navigation=null,navLab=false,navDebug=false,marker=null,lastNavRoute=null,navStatus='',interactionCount=0,navMetric;
const tapSequence=new TapSequence(),navMessage=document.querySelector('#nav-status');
function sayNav(message){if(navStatus!==message){navStatus=message;navMessage.textContent=message}}
function cancelNav(reason){navigation?.cancel(reason);tapSequence.reset();marker=null;lastNavRoute=null;sayNav(reason==='manual input'?'Manual movement':'')}
function setNavLab(value){navLab=!!value;regenerate();teleport(...Object.values(navLab?LAB_START:START));buildControls();canvas.focus();sayNav(navLab?'Navigation course: isolated trunk, narrow passage, dense grove, sealed clearing and gold interaction marker.':'');}
function requestDestination(point,run=false,method='test'){
 if(!navigation||!navigation.world.inBounds(point))return false;
 const interaction=navLab&&Math.hypot(point.x-LAB_TARGET.x,point.y-LAB_TARGET.y)<=LAB_TARGET.radius?{center:LAB_TARGET,radius:LAB_TARGET.radius,complete(){interactionCount++;sayNav('Interaction complete — approach and callback verified.')}}:null;
 navigation.request(player,interaction?LAB_TARGET:point,{run,method,interaction});
 marker={...point,time:performance.now(),run,status:'pending'};lastNavRoute=null;
 sayNav(run?'Running to destination':'Walking to destination');return true;
}
function drawNav(t){
 if(!navigation||(!marker&&!navDebug&&!navLab))return;
 const g=renderer.ctx;g.save();renderer.transform(g,camera,config.zoom);
 if(navLab){g.lineWidth=2/config.zoom;g.strokeStyle='#f3d68e';g.fillStyle='#50412bbd';g.beginPath();g.arc(LAB_TARGET.x,LAB_TARGET.y,15,0,Math.PI*2);g.fill();g.stroke();g.fillStyle='#f3d68e';g.textAlign='center';g.font='bold 15px system-ui';g.fillText('!',LAB_TARGET.x,LAB_TARGET.y+5)}
 if(marker&&t-marker.time<1400){g.globalAlpha=Math.min(1,(1400-(t-marker.time))/450);g.lineWidth=2/config.zoom;g.strokeStyle=marker.status==='unreachable'||marker.status==='nearby'?'#e4aa86':'#ead9a1';g.beginPath();g.ellipse(marker.x,marker.y,marker.run?13:10,marker.run?8:6,0,0,Math.PI*2);g.stroke();g.globalAlpha=1}
 else if(marker)marker=null;
 if(navDebug){
  function line(points,color){if(!points?.length)return;g.strokeStyle=color;g.lineWidth=2/config.zoom;g.beginPath();for(const [i,p] of points.entries())i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y);g.stroke()}
  line(navigation.route?.raw,'#ffbb75aa');line(navigation.route?.path,'#a2e6ff');
  g.strokeStyle='#f0d77c';g.beginPath();g.arc(player.x,player.y,NAV_DEFAULTS.radius,0,Math.PI*2);g.stroke();
  for(const o of navigation.world.obstacles){g.strokeStyle='#f78b7270';g.beginPath();g.arc(o.x,o.y,o.radius,0,Math.PI*2);g.stroke()}
  if(navigation.route?.resolved){g.fillStyle='#a2e6ff';g.fillRect(navigation.route.resolved.x-3,navigation.route.resolved.y-3,6,6)}
  if(navigation.target){g.strokeStyle='#f6d87e';g.strokeRect(navigation.target.x-5,navigation.target.y-5,10,10)}
 }
 g.restore()
}
let quality=validQuality(new URLSearchParams(location.search).get('quality')),qualityBusy=false;
async function setQuality(next){
 next=validQuality(next);
 if(qualityBusy)throw Error('Quality change in progress');
 if(next===quality)return;
 qualityBusy=true;buildControls();syncBenchmarkUI();
 try{
  const previous=assets,updated=await changePack(previous,next);
  renderer.applyQuality(next,updated);assets=updated;quality=next;
  if(previous!==updated)releasePack(previous);
 }finally{qualityBusy=false;buildControls();syncBenchmarkUI()}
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
 cancelNav('teleport');Object.assign(player,safePosition(x,y));Object.assign(camera,player);clampCamera();player.moving=false;renderer.reset();
}
function regenerate(){
 const start=performance.now();trees=navLab?labTrees(assets.trees):generate(config,assets.trees);stats=diagnostics(trees);
 const world=new CollisionWorld(WORLD,trees);if(navigation)navigation.setWorld(world);else navigation=new Navigator(world);cancelNav('world changed');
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
 const navActions=el('div',{className:'actions'});button(navActions,navLab?'Return to seeded woodland':'Navigation test course',()=>setNavLab(!navLab)).id='nav-course';
 const labJump=el('select',{id:'nav-jump',disabled:!navLab});labJump.setAttribute('aria-label','Navigation test location');for(const k of Object.keys(LAB_SPOTS))labJump.append(el('option',{value:k},k));
 labJump.onchange=()=>{const p=LAB_SPOTS[labJump.value];teleport(p.x,p.y);canvas.focus()};navActions.append(labJump);controls.append(navActions);
 const navLabel=el('label',{},'Navigation diagnostics'),navCheck=el('input',{type:'checkbox',id:'nav-debug',checked:navDebug});navCheck.onchange=()=>{navDebug=navCheck.checked;navMetric.hidden=!navDebug};navLabel.append(navCheck);controls.append(navLabel);navMetric=el('div',{className:'stats',id:'nav-metrics',hidden:!navDebug});controls.append(navMetric);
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
const touchKeys=new Map(),pad=document.querySelector('#touch-pad');
function clearTouch(){touchKeys.clear();for(const b of pad.querySelectorAll('button'))b.classList.remove('active')}
function releaseTouch(e){const b=touchKeys.get(e.pointerId);if(!b)return;touchKeys.delete(e.pointerId);if(![...touchKeys.values()].includes(b))b.classList.remove('active')}
for(const b of pad.querySelectorAll('button')){
 b.addEventListener('pointerdown',e=>{if(deviceRun)return;cancelNav('manual input');e.preventDefault();b.setPointerCapture(e.pointerId);touchKeys.set(e.pointerId,b);b.classList.add('active');canvas.focus()});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(event,releaseTouch);
}
function isDown(k){return keys.has(k)||[...touchKeys.values()].some(b=>b.dataset.key===k)}
const benchTraversal=document.querySelector('#bench-traversal'),benchStart=document.querySelector('#bench-start'),benchCancel=document.querySelector('#bench-cancel'),benchExport=document.querySelector('#bench-export'),benchStatus=document.querySelector('#bench-status'),benchDensity=document.querySelector('#bench-density');
const benchShare=document.querySelector('#bench-share'),benchCopy=document.querySelector('#bench-copy'),benchDiagnostic=document.querySelector('#bench-diagnostic'),benchClear=document.querySelector('#bench-clear'),benchStorage=document.querySelector('#bench-storage'),benchSummary=document.querySelector('#bench-summary'),benchFeedback=document.querySelector('#bench-feedback'),benchManual=document.querySelector('#bench-manual');
const benchNav=document.querySelector('#bench-nav');
let deviceRun=null,deviceResults=[],historyDB=null,historyBusy=true,diagnostic=false,exportBusy=false;
const fmt=(v,d=1)=>Number.isFinite(v)?v.toFixed(d):'—';
function refreshHistory(){
 const latest=deviceResults.at(-1);
 benchSummary.textContent=diagnostic?'Diagnostic export selected (no performance data). Choose Download, Share or Copy JSON.':latest?deviceResults.length+' saved run(s) · Latest: '+benchmarkType(latest)+' / '+latest.quality+'\n'+fmt(latest.summary.fps)+' FPS · p95 '+fmt(latest.summary.p95MS)+' ms · p99 '+fmt(latest.summary.p99MS)+' ms\n'+(latest.summary.delayedFrames??0)+' delayed frames · '+new Date(latest.timestamp).toLocaleString():'No completed benchmarks yet.';
 syncBenchmarkUI();
}
function syncBenchmarkUI(){
 const busy=historyBusy||!!deviceRun||exportBusy;
 benchStart.disabled=!ready||qualityBusy||busy;benchTraversal.disabled=benchNav.disabled=benchStart.disabled;benchCancel.disabled=!deviceRun;benchDensity.disabled=!!deviceRun;controls.inert=!!deviceRun;
 benchExport.disabled=benchShare.disabled=benchCopy.disabled=busy||(!diagnostic&&!deviceResults.length);
 benchDiagnostic.disabled=busy;benchClear.disabled=busy||!deviceResults.length;
}
async function restoreHistory(){
 try{historyDB=await openHistory();deviceResults=await readHistory(historyDB);benchStorage.textContent=deviceResults.length?'Restored '+deviceResults.length+' locally stored run(s).':'Completed runs are stored on this device.'}
 catch(e){historyDB?.close();historyDB=null;benchStorage.textContent='Local storage unavailable: export before closing or refreshing. '+e.message}
 finally{historyBusy=false;refreshHistory()}
}
async function saveResult(result){
 if(!historyDB){benchStorage.textContent='Not persisted — export before closing or refreshing.';return}
 historyBusy=true;benchStorage.textContent='Saving result on this device…';syncBenchmarkUI();
 try{await persistRun(historyDB,result);benchStorage.textContent='Saved locally. Results survive a normal reload or browser close.'}
 catch(e){benchStorage.textContent='Local save failed; result remains in memory. Export now. '+e.message}
 finally{historyBusy=false;refreshHistory()}
}
function feedback(message){benchFeedback.textContent=message}
function currentPayload(){return exportPayload(deviceResults,diagnostic)}
function resetExport(){diagnostic=false;benchManual.hidden=true;benchManual.value='';feedback('');refreshHistory()}
benchDiagnostic.onclick=()=>{diagnostic=!diagnostic;benchDiagnostic.textContent=diagnostic?'Back to saved results':'Test export';benchManual.hidden=true;benchManual.value='';feedback(diagnostic?'Small diagnostic selected. Try any export button without running a benchmark.':'Benchmark exports selected.');refreshHistory()};
benchExport.onclick=()=>{try{const name=downloadJSON(currentPayload());feedback('Download requested: '+name+'. Check Downloads; if missing, use Share or Copy JSON.')}catch(e){feedback('Download failed: '+e.message+'. Try Share or Copy JSON.')}};
benchShare.onclick=async()=>{exportBusy=true;syncBenchmarkUI();try{await shareJSON(currentPayload());feedback('Share completed by browser. Check your selected destination.')}catch(e){feedback(e.name==='AbortError'?'Sharing canceled.':e.message||'Sharing failed. Try Download or Copy JSON.')}finally{exportBusy=false;syncBenchmarkUI()}};
benchCopy.onclick=async()=>{const payload=currentPayload();exportBusy=true;syncBenchmarkUI();try{await copyJSON(payload);feedback('JSON copied to clipboard.');benchManual.hidden=true;benchManual.value=''}catch(e){benchManual.hidden=false;benchManual.value=exportJSON(payload);benchManual.focus();benchManual.select();feedback('Automatic clipboard copy unavailable. Select all and copy the JSON below, or use Download/Share.')}finally{exportBusy=false;syncBenchmarkUI()}};
benchClear.onclick=async()=>{if(!confirm('Clear all completed benchmark results stored by this lab on this device? Export a copy first if needed.'))return;historyBusy=true;syncBenchmarkUI();try{if(historyDB)await clearHistory(historyDB);deviceResults=[];resetExport();benchDiagnostic.textContent='Test export';benchStorage.textContent=historyDB?'All stored runs cleared.':'In-memory runs cleared; local storage unavailable.';feedback('Results cleared.')}catch(e){feedback('Could not clear stored results: '+e.message)}finally{historyBusy=false;refreshHistory()}};

function startDeviceBenchmark(kind="short"){
 if(!ready||qualityBusy||deviceRun||historyBusy||exportBusy||document.hidden)return;
 resetExport();benchDiagnostic.textContent='Test export';
 const saved={config:clone(config),player:{...player},camera:{...camera},paused,navLab,navDebug};
 const density=kind==='navigation'?1:Number(benchDensity.value);
 keys.clear();clearTouch();resetGesture();cancelNav('benchmark');navLab=kind==='navigation';navDebug=false;config=valid({...DEFAULTS,seed:426,density,diagnostics:false,anchors:false,collisions:false,grid:false,zoom:1});
 regenerate();const {x,y}=SCENES.woodland;benchmarkPath=kind==='navigation'?null:{x,y,moving:true,start:null,kind};if(kind==='navigation'){teleport(LAB_START.x,LAB_START.y);paused=false}renderer.reset();samples=[];if(kind!=="short")renderer.terrain.clear({resetHistory:true});
 deviceRun={saved,quality,density,kind,evicted:false,start:null,rows:[],viewport:{width:canvas.clientWidth,height:canvas.clientHeight,nativeDPR:devicePixelRatio,backingWidth:canvas.width,backingHeight:canvas.height},config:clone(config),events:[],nextEvent:0,activeEvent:null,generationMS:regenerateMS,assetInfo:{loadMS:assets.loadMS,decodedMiB:assets.decodedMiB,pack:assets.pack}};
 benchStatus.textContent=kind==='navigation'?'Starting navigation benchmark…':kind==='traversal'?'Starting cold-cache traversal…':'Warming up (3 seconds)…';syncBenchmarkUI();
}
function finishDeviceBenchmark(reason=null){
 const run=deviceRun;if(!run)return;deviceRun=null;benchmarkPath=null;
 if(!reason){
  const traversal=run.kind==="traversal",navRun=run.kind==="navigation";if(navRun&&run.activeEvent)recordNavEvent(run);const summary=navRun?{...summarizeTraversal(run.rows),...summarizeNavigation(run.events,run.rows)}:traversal?summarizeTraversal(run.rows):summarizeFrames(run.rows);
  const result={schemaVersion:1,rendererVersion:RENDERER_VERSION,runId:globalThis.crypto?.randomUUID?.()||Date.now()+'-'+Math.random().toString(36).slice(2),protocol:navRun?NAV_PROTOCOL:traversal?'paw-traversal-v1':'paw-device-v1',navigationVersion:'navigation-v1',...(navRun?{navigationEvents:run.events}:{}),timestamp:new Date().toISOString(),userAgent:navigator.userAgent,quality:run.quality,density:run.density,viewport:run.viewport,config:run.config,warmupMS:traversal||navRun?0:3000,measurementMS:navRun?NAV_DURATION:traversal?TRAVERSAL.durationMS:12000,path:navRun?NAV_EVENTS:traversal?TRAVERSAL:{scene:'woodland',durationMS:4000,offsetX:-120,offsetY:240},phases:traversal?Object.fromEntries(['cold','repeated','after-forced-eviction'].map(k=>[k,summarizeTraversal(run.rows.filter(r=>r.phase===k))])):undefined,generationMS:run.generationMS,assetInfo:run.assetInfo,summary,frames:run.rows};
  deviceResults.push(result);refreshHistory();void saveResult(result);benchStatus.textContent=summary.fps.toFixed(1)+' FPS · p95 '+summary.p95MS.toFixed(1)+' ms · '+summary.delayedFrames+' delayed frames · '+deviceResults.length+' saved run(s)';
 }else benchStatus.textContent='Test canceled: '+reason+'. Prior results retained.';
 cancelNav('benchmark ended');navLab=run.saved.navLab;navDebug=run.saved.navDebug;config=run.saved.config;Object.assign(player,run.saved.player);Object.assign(camera,run.saved.camera);paused=run.saved.paused;regenerate();renderer.reset();buildControls();syncBenchmarkUI();
}
function recordNavEvent(run){
 const e=run.activeEvent;if(!e)return;const r=navigation.route;
 run.events.push({...e,status:r?.status??'redirected',ms:r?.ms??navigation.search?.ms,nodes:r?.nodes??navigation.search?.nodes,arrival:navigation.state==='idle'&&!!r?.resolved});run.activeEvent=null
}
benchNav.addEventListener('click',()=>startDeviceBenchmark('navigation'));
benchStart.addEventListener('click',()=>startDeviceBenchmark('short'));benchTraversal.addEventListener('click',()=>startDeviceBenchmark('traversal'));benchCancel.addEventListener('click',()=>finishDeviceBenchmark('canceled by tester'));
addEventListener('resize',()=>{resetGesture();if(deviceRun)finishDeviceBenchmark('viewport resized')});
const moveKeys=['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'];
addEventListener('keydown',e=>{let k=e.key.toLowerCase();if(moveKeys.includes(k)&&!document.activeElement.closest('input,select,button,textarea,summary,[contenteditable]')){e.preventDefault();if(!deviceRun){cancelNav('manual input');keys.add(k)}}});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>{keys.clear();clearTouch();resetGesture();cancelNav('focus lost');if(deviceRun)finishDeviceBenchmark('window lost focus')});
document.addEventListener('visibilitychange',()=>{keys.clear();clearTouch();resetGesture();if(document.hidden)cancelNav('page hidden');if(document.hidden&&deviceRun)finishDeviceBenchmark('page hidden')});
const pointers=new Set();let gesture=null,lastTappedWorld=null;
function resetGesture(){gesture=null;pointers.clear();tapSequence.reset()}
addEventListener('pointerdown',e=>{pointers.add(e.pointerId);if(pointers.size>1){gesture=null;tapSequence.reset()}},true);
canvas.addEventListener('pointerdown',e=>{
 if(deviceRun||paused||!ready||e.button!==0||!e.isPrimary||pointers.size!==1)return;
 canvas.focus({preventScroll:true});gesture={id:e.pointerId,x:e.clientX,y:e.clientY,time:performance.now(),method:e.pointerType||'mouse'};canvas.setPointerCapture(e.pointerId)
});
addEventListener('pointermove',e=>{if(gesture?.id===e.pointerId&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>12){gesture=null;tapSequence.reset()}},true);
addEventListener('pointerup',e=>{
 const current=gesture;gesture=null;pointers.delete(e.pointerId);
 if(!current||current.id!==e.pointerId||pointers.size||deviceRun||paused||performance.now()-current.time>650||Math.hypot(e.clientX-current.x,e.clientY-current.y)>12)return;
 const r=canvas.getBoundingClientRect(),p={x:e.clientX,y:e.clientY};
 if(p.x<r.left||p.x>r.right||p.y<r.top||p.y>r.bottom||document.elementFromPoint(p.x,p.y)!==canvas)return;
 const dest=clientToWorld(p,r,{...camera},{width:renderer.w,height:renderer.h},config.zoom);
 if(!navigation.world.inBounds(dest)){tapSequence.reset();return}
 const run=tapSequence.accept(p,performance.now(),current.method),first=lastTappedWorld;lastTappedWorld=run?null:dest;requestDestination(run&&first?first:dest,run,current.method)
},true);
addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);gesture=null;tapSequence.reset()},true);
canvas.addEventListener('lostpointercapture',()=>{gesture=null});
canvas.addEventListener('dblclick',e=>e.preventDefault());

function update(t){
 if(!ready)return;
 const dt=last?Math.min(75,t-last):16.67,interval=last?t-last:0;last=t;
 if(benchmarkPath){
  if(benchmarkPath.start===null)benchmarkPath.start=t;
  const {x,y,moving}=benchmarkPath,phase=moving?(1-Math.cos((t-benchmarkPath.start)/1000*Math.PI/2))/2:0;
  Object.assign(player,benchmarkPath.kind==="traversal"?traversalPosition(t-benchmarkPath.start):{x:x-120*phase,y:y+240*phase,moving,direction:"down"});Object.assign(camera,player);clampCamera();
 }else if(!paused){
  if(deviceRun?.kind==='navigation'){
   const run=deviceRun,elapsed=run.start===null?0:t-run.start;
   if(run.nextEvent<NAV_EVENTS.length&&elapsed>=NAV_EVENTS[run.nextEvent].ms){recordNavEvent(run);const e=NAV_EVENTS[run.nextEvent++];requestDestination(e.point,!!e.run,'benchmark');run.activeEvent={label:e.label,scheduledMS:e.ms,run:!!e.run}}
  }
  let dx=Number(isDown('arrowright')||isDown('d'))-Number(isDown('arrowleft')||isDown('a')),
      dy=Number(isDown('arrowdown')||isDown('s'))-Number(isDown('arrowup')||isDown('w'));
  const before={x:player.x,y:player.y};
  if(dx||dy){if(navigation.state!=='idle')cancelNav('manual input');let step=dt*.18/Math.hypot(dx,dy),x=player.x+dx*step,y=player.y+dy*step;
   if(navigation.world.clear(player,{x,y})){player.x=x;player.y=y}else{if(navigation.world.clear(player,{x,y:player.y}))player.x=x;if(navigation.world.clear(player,{x:player.x,y}))player.y=y}
  }else navigation.update(player,dt);
  const vx=player.x-before.x,vy=player.y-before.y;player.moving=Math.hypot(vx,vy)>.001;
  if(player.moving)player.direction=Math.abs(vx)>Math.abs(vy)?(vx>0?'right':'left'):(vy>0?'down':'up');
  if(navigation.route&&navigation.route!==lastNavRoute){lastNavRoute=navigation.route;if(marker){marker.status=navigation.route.status;marker.time=t}if(navigation.route.status==='nearby')sayNav('Destination blocked — approaching nearby ground');else if(navigation.route.status!=='exact')sayNav('That destination is unreachable')}
  if(navigation.route&&navigation.state==='idle'&&navigation.route.status==='exact'&&!navigation.interaction&&navStatus!=='Interaction complete — approach and callback verified.')sayNav('Arrived');
  let mix=reduced.matches?1:1-Math.exp(-dt/110);camera.x+=(player.x-camera.x)*mix;camera.y+=(player.y-camera.y)*mix;clampCamera();
 }
 if(deviceRun&&deviceRun.kind==="traversal"&&!deviceRun.evicted&&benchmarkPath.start!==null&&t-benchmarkPath.start>=TRAVERSAL.evictMS){renderer.terrain.clear();deviceRun.evicted=true}
 let m=renderer.draw(player,camera,trees,config,dt,t);if(!benchmarkPath)drawNav(t);if(interval>0){samples.push({interval,...m});if(samples.length>600)samples.shift()}
 if(deviceRun){
  const run=deviceRun;
  if(run.start===null)run.start=t;
  const elapsed=t-run.start;
  if(devicePixelRatio!==run.viewport.nativeDPR||canvas.width!==run.viewport.backingWidth||canvas.height!==run.viewport.backingHeight){finishDeviceBenchmark('rendering resolution changed')}
  else if(run.kind==="navigation"){
   if(interval>0)run.rows.push({interval,elapsedMS:elapsed,navigationBytes:navigation.estimatedBytes,...m});
   if(elapsed>=NAV_DURATION)finishDeviceBenchmark();else if(ticks%20===0)benchStatus.textContent="Navigation · "+Math.ceil((NAV_DURATION-elapsed)/1000)+" s remaining";
  }else if(run.kind==="traversal"){
   if(run.rows.length===0&&elapsed===0)run.rows.push({interval:0,elapsedMS:0,phase:"cold",...m});
   else if(elapsed>0)run.rows.push({interval,elapsedMS:elapsed,phase:traversalPhase(elapsed),...m});
   if(elapsed>=TRAVERSAL.durationMS){finishDeviceBenchmark()}
   else if(ticks%20===0)benchStatus.textContent=traversalPhase(elapsed)+' · '+Math.ceil((TRAVERSAL.durationMS-elapsed)/1000)+' s remaining';
  }else if(elapsed>=15000){if(run.rows.length)finishDeviceBenchmark();else finishDeviceBenchmark('no samples')}
  else if(elapsed>=3000&&interval>0&&elapsed-interval>=3000){run.rows.push({interval,elapsedMS:elapsed-3000,...m});if(ticks%20===0)benchStatus.textContent='Measuring… '+Math.ceil((15000-elapsed)/1000)+' s remaining'}
 }
 let hudKey=config.zoom+":"+m.total+":"+quality;
 if(++ticks%20===0||hudKey!==lastHudKey){lastHudKey=hudKey;let recent=samples.slice(-60),avg=recent.reduce((s,v)=>s+v.interval,0)/Math.max(1,recent.length);
  const cadence=summarizeFrames(recent);status.textContent=(avg>0?Math.round(1000/avg):'–')+' FPS · p95 '+(cadence.p95MS?.toFixed(1)??'–')+' ms · '+canvas.width+'×'+canvas.height+' · '+quality+' · '+m.estimatedMiB.toFixed(1)+' MiB est.';
  if(navDebug&&navMetric)navMetric.textContent='State '+navigation.state+' · '+navigation.method+' · '+navigation.speed.toFixed(0)+' units/s\n'+(navigation.reason??'planning')+' · '+(navigation.route?.nodes??navigation.search?.nodes??0)+' nodes · '+(navigation.route?.ms??navigation.search?.ms??0).toFixed(2)+' ms\nEstimated navigation '+Math.round(navigation.estimatedBytes/1024)+' KiB';
  if(metricsBox)metricsBox.textContent='Paint '+m.drawMS.toFixed(2)+' ms · '+m.chunks+' chunks\n'+m.faded+' revealed canopies · Asset decode estimate '+assets.decodedMiB.toFixed(1)+' MiB\nCache '+m.cachedMiB.toFixed(1)+' MiB · Shadows '+m.shadowMiB.toFixed(1)+' MiB\nEstimated retained graphics '+m.estimatedMiB.toFixed(1)+' MiB\nTerrain hits '+m.terrainHits+' · misses '+m.terrainMisses+' · builds '+m.terrainBuilds+' · evictions '+m.terrainEvictions+'\nTerrain work '+m.chunkBuildMS.toFixed(2)+' ms';
 }
 requestAnimationFrame(update);
}
try{
 assets=await loadAssets(quality);renderer=new Renderer(canvas,assets,quality);renderer.resize();regenerate();buildControls();teleport(START.x,START.y);ready=true;benchStatus.textContent='Choose quality and density, then run the test.';syncBenchmarkUI();void restoreHistory();canvas.focus();requestAnimationFrame(update);
 // Local-only test instrumentation; benchmark history is local IndexedDB, no network except static assets.
 window.sandbox={get navigation(){return {state:navigation.state,route:clone(navigation.route),target:clone(navigation.target),speed:navigation.speed,method:navigation.method,reason:navigation.reason,interactionCount,lab:navLab,estimatedBytes:navigation.estimatedBytes}},setNavLab,requestDestination,screenToWorld:(x,y)=>clientToWorld({x,y},canvas.getBoundingClientRect(),camera,{width:renderer.w,height:renderer.h},config.zoom),async seamComparison(scaleX,scaleY,offsetX,offsetY){const {compareTerrainSeams}=await import('./seam-probe.js');return compareTerrainSeams(assets.terrain,config,scaleX,scaleY,offsetX,offsetY)},get deviceBenchmarkResults(){return clone(deviceResults)},setQuality,get quality(){return quality},get qualityBusy(){return qualityBusy},get backing(){return {width:canvas.width,height:canvas.height,nativeDPR:devicePixelRatio}},canOccupy:(x,y)=>canOccupy(x,y,trees),benchmarkPath(v){cancelNav('benchmark');benchmarkPath=v?{...v,start:null}:null;renderer.reset();},get regenerateMS(){return regenerateMS},get ready(){return ready},get config(){return clone(config)},get trees(){return clone(trees)},get player(){return {...player}},get camera(){return {...camera}},get diagnostics(){return clone(stats)},get metrics(){return clone(samples)},get assetInfo(){return {loadMS:assets.loadMS,decodedMiB:assets.decodedMiB,pack:assets.pack}},setConfig,regenerate,teleport,clearMetrics:()=>{samples=[]},pause:v=>{paused=!!v;if(paused)cancelNav('paused')},get render(){return {...renderer.last}},revealProbe(){let best=null,score=0;for(let tree of trees.filter(t=>t.manual)){let a=assets.trees[tree.species];for(let dy=25;dy<Math.min(tree.height*.85,180);dy+=12)for(let dx=-70;dx<=70;dx+=14){let p={x:tree.x+dx,y:tree.y-dy},s=renderer.overlapScore(tree,a,p);if(s>score&&canOccupy(p.x,p.y,trees)){score=s;best={...p,treeId:tree.id,score}}}}return best},terrainProbe(){let a=renderer.terrain.get(0,1,config),u=a.getContext('2d').getImageData(576,3,6,576).data,b=renderer.terrain.get(1,1,config),v=b.getContext('2d').getImageData(0,3,6,576).data;let sum=0,max=0;for(let i=0;i<u.length;i++){let d=Math.abs(u[i]-v[i]);sum+=d;max=Math.max(max,d)}return {mean:sum/u.length,max}}};
}catch(e){status.textContent='Initialization failed: '+e.message;console.error(e)}

