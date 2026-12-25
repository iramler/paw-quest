import {assignSpecies,DEFAULTS} from './vegetation.js';
import {SPECIES} from './world.js';
export const LAB_START={x:420,y:1100},LAB_TARGET={x:830,y:980,radius:36};
export const LAB_SPOTS={open:{x:420,y:1100},isolated:{x:620,y:1100},passage:{x:1050,y:1100},sealed:{x:1450,y:1100},canopy:{x:620,y:1040},far:{x:2700,y:1500},interaction:LAB_TARGET};
export function labTrees(manifest){
 const anchors=[],add=(x,y)=>anchors.push({id:'nav-'+anchors.length,manual:true,species:SPECIES[anchors.length%SPECIES.length],heightIndex:1,x,y});
 add(620,1100); // isolated obstacle; behind-canopy route north of trunk
 for(let x=925;x<=1175;x+=50){add(x,1055);add(x,1145)}
 for(let j=0;j<4;j++)for(let i=0;i<5;i++)add(1750+i*65+(j%2)*25,880+j*72);
 for(let i=0;i<16;i++){let a=i*Math.PI/8;add(1450+65*Math.cos(a),1100+65*Math.sin(a))}
 // Same registered tree radii and standard assets as the environmental sandbox.
 return assignSpecies({...DEFAULTS,seed:426},anchors,manifest);
}
export const NAV_PROTOCOL='paw-navigation-v1',NAV_DURATION=30000;
export const NAV_EVENTS=[
 {ms:0,point:{x:550,y:1100},label:'short walk'},
 {ms:1300,point:{x:750,y:1100},label:'around isolated trunk'},
 {ms:2600,point:{x:620,y:1100},label:'blocked destination'},
 {ms:4000,point:{x:1050,y:1100},run:true,label:'narrow passage'},
 {ms:5500,point:{x:1450,y:1100},label:'sealed destination'},
 {ms:7900,point:{x:2700,y:1500},run:true,label:'long run'},
 {ms:11000,point:{x:1900,y:970},label:'dense cluster'},
 {ms:12500,point:{x:2400,y:1700},run:true,label:'redirect'},
 {ms:18000,point:{x:340,y:1152},run:true,label:'sustained traversal'},
 {ms:24500,point:{x:2700,y:1500},run:true,label:'repeat long traversal'}
];
export function summarizeNavigation(events,rows){
 const times=events.filter(e=>Number.isFinite(e.ms)).map(e=>e.ms).sort((a,b)=>a-b);
 const q=p=>times.length?times[Math.ceil(p*times.length)-1]:null;
 return {requests:events.length,exact:events.filter(e=>e.status==='exact').length,nearby:events.filter(e=>e.status==='nearby').length,failed:events.filter(e=>!['exact','nearby','redirected'].includes(e.status)).length,redirected:events.filter(e=>e.status==='redirected').length,meanPathMS:times.length?times.reduce((a,b)=>a+b,0)/times.length:null,p50PathMS:q(.5),p95PathMS:q(.95),maxPathMS:q(1),maxEstimatedNavigationBytes:Math.max(0,...rows.map(r=>r.navigationBytes??0)),maxNodes:Math.max(0,...events.map(e=>e.nodes??0))};
}
