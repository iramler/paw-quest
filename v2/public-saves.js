// The public V2 release and frozen Classic share an origin, but not writable
// save slots. Copy the compatible Christmas records once, never move/delete
// them, and never refill a slot that the V2 player subsequently deletes.
export const publicPrefix='paw-quest.v2.public.';
const classicPrefix='paw-quest.chapter1.';
export const migrationKey=publicPrefix+'classic-migrated';
export function migrateClassicSaves(storage,parse){
  try {
    if(storage.getItem(migrationKey))return;
    for(const slot of ['auto',1,2,3]){
      const source=storage.getItem(classicPrefix+'save.'+slot);
      const target=publicPrefix+'save.'+slot;
      if(!source||storage.getItem(target)!==null)continue;
      try {
        if(JSON.parse(source).development||!parse(source))continue;
      }catch{continue;}
      storage.setItem(target,source);
    }
    const settings=storage.getItem('paw-quest.settings');
    if(settings&&storage.getItem(publicPrefix+'settings')===null){
      let parsed;
      try{parsed=JSON.parse(settings);}catch{}
      if(parsed&&typeof parsed==='object'&&!Array.isArray(parsed))storage.setItem(publicPrefix+'settings',settings);
    }
    storage.setItem(migrationKey,'1');
  }catch{/* Storage denial must not prevent the title from loading. */}
}

// Suspended battles are separate IndexedDB records and use an atomic
// compare-and-write to prevent overwriting a newer public V2 battle.
export async function migrateClassicBattle(storage,classic,publicStore,decode){
  const marker=migrationKey+'.battle';
  try{
    if(storage.getItem(marker))return;
    const raw=await classic.read();
    if(raw!==undefined&&await publicStore.read()===undefined){
      let valid;
      try{valid=decode(raw);}catch{}
      if(valid)await publicStore.save(raw,undefined);
    }
    storage.setItem(marker,'1');
  }catch{/* Leave the Classic battle intact; retry on a later launch. */}
}
