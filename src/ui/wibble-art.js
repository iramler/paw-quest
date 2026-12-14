export const captiveHurtColumn=1;

// The exhausted pose uses the KO artwork without changing any combat state.
export function wibblePose(actor,{key,hurt=false,victory=false,captive=false,exhausted=false}={}) {
  if(!actor.hp)return 'defeated';
  if(hurt)return 'hurt';
  if(captive)return key==='cast'?'cast':exhausted||actor.mp===0?'defeated':'hurt';
  if(key)return key==='defend'?'guard':key;
  return actor.defendMultiplier?'guard':victory?'victory':'idle';
}
