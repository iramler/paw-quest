// Local-only benchmark history and export. No server, network or game saves.
export const RENDERER_VERSION='terrain-streaming-v2';
const DB='paw-quest-environment-benchmarks', STORE='runs';
export function openHistory(factory=globalThis.indexedDB){
 return new Promise((resolve,reject)=>{
  if(!factory){reject(new Error('IndexedDB unavailable'));return}
  const request=factory.open(DB,1);
  request.onupgradeneeded=()=>{request.result.createObjectStore(STORE,{keyPath:'id'})};
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(new Error('Benchmark storage blocked by another tab'));
  request.onsuccess=()=>{request.result.onversionchange=()=>request.result.close();resolve(request.result)};
 });
}
function transaction(db,mode,operation){
 return new Promise((resolve,reject)=>{
  const tx=db.transaction(STORE,mode),request=operation(tx.objectStore(STORE));
  tx.oncomplete=()=>resolve(request.result);
  tx.onabort=()=>reject(tx.error||request.error||new Error('Storage transaction aborted'));
  tx.onerror=()=>reject(tx.error||request.error||new Error('Storage transaction failed'));
 });
}
export async function readHistory(db){
 const records=await transaction(db,'readonly',store=>store.getAll());
 return records.map(r=>r.run).sort((a,b)=>a.timestamp.localeCompare(b.timestamp));
}
export function persistRun(db,run){
 // Add rather than replace: independent tabs cannot overwrite prior runs.
 return transaction(db,'readwrite',store=>store.add({id:run.runId,run}));
}
export function clearHistory(db){return transaction(db,'readwrite',store=>store.clear())}
export function benchmarkType(run){return run.protocol==='paw-traversal-v1'?'120s-traversal':run.protocol==='paw-device-v1'?'15s-test':run.protocol==='paw-navigation-v1'?'30s-navigation':'unknown'}
export function exportPayload(runs,diagnostic=false,now=new Date()){
 return {schemaVersion:1,rendererVersion:RENDERER_VERSION,exportedAt:now.toISOString(),...(diagnostic?{diagnostic:{kind:'export-check',note:'Synthetic diagnostic only; no performance data.'},runs:[]}:{runs})};
}
export function exportFilename(payload){
 const types=[...new Set(payload.runs.map(benchmarkType))].sort(),type=payload.diagnostic?'diagnostic':types.length===1?types[0]:'mixed-tests';
 const versions=[...new Set(payload.runs.map(r=>r.rendererVersion||'unknown'))],version=payload.diagnostic?RENDERER_VERSION:versions.length===1?versions[0]:'mixed-renderers';
 return 'paw-quest-'+type+'-'+version+'-'+payload.exportedAt.replace(/[:.]/g,'-')+'.json';
}
export function exportJSON(payload){return JSON.stringify(payload)+'\n'}
export function downloadJSON(payload){
 const name=exportFilename(payload),url=URL.createObjectURL(new Blob([exportJSON(payload)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download=name;a.style.display='none';document.body.append(a);
 try{a.click()}finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
 return name;
}
export async function shareJSON(payload,nav=globalThis.navigator){
 const file=new File([exportJSON(payload)],exportFilename(payload),{type:'application/json'});
 if(typeof nav.share!=='function'||typeof nav.canShare!=='function'||!nav.canShare({files:[file]}))throw new Error('File sharing is not supported here. Use Download JSON or Copy JSON.');
 await nav.share({files:[file]});
}
export async function copyJSON(payload,nav=globalThis.navigator){
 if(!nav.clipboard?.writeText)throw new Error('Clipboard unavailable');
 await nav.clipboard.writeText(exportJSON(payload));
}
