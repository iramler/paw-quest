// One private record per game namespace. A read/compare/write transaction
// serializes claims across tabs and rolls back if mounting or deletion fails.
export function createBattleContinuationStore(getIndexedDB,key) {
  const entries='continuations';
  async function transaction(mode,operation) {
    const db=await new Promise((resolve,reject)=>{
      const open=getIndexedDB().open('paw-quest-battle',1);
      let blocked=false;
      open.onupgradeneeded=()=>open.result.createObjectStore(entries);
      open.onerror=()=>reject(open.error);
      open.onblocked=()=>{
        blocked=true;
        reject(new Error('Suspended battle storage is busy.'));
      };
      open.onsuccess=()=>{
        if(blocked)open.result.close();
        else resolve(open.result);
      };
    });
    try {
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction(entries,mode,{durability:mode==='readwrite'?'strict':'default'});
        const store=tx.objectStore(entries);
        let value, failure;
        tx.oncomplete=()=>resolve(value);
        tx.onabort=()=>reject(failure??tx.error??new Error('Suspended battle storage was interrupted.'));
        const read=store.get(key);
        read.onsuccess=()=>{
          try {
            const raw=read.result;
            value=operation(store,typeof raw==='string'||raw===undefined?raw:null);
          } catch(error) {
            failure=error;
            tx.abort();
          }
        };
      });
    } finally {
      db.close();
    }
  }
  function change(expected,update) {
    return transaction('readwrite',(store,current)=>{
      if(current!==expected)throw new Error('The suspended battle changed in another tab.');
      update(store);
    });
  }
  return {
    read:()=>transaction('readonly',(_store,current)=>current),
    save:(raw,expected)=>change(expected,store=>store.put(raw,key)),
    resume:(expected,mount)=>change(expected,store=>{
      // Mount synchronously. Leave input locked until oncomplete confirms
      // consumption. An exception or aborted write leaves the record intact.
      mount();
      store.delete(key);
    }),
  };
}
