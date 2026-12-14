export const isManualSlot=slot=>[1,2,3].includes(slot);

export function deleteManualSave(storage,keyForSlot,slot,confirmedRaw) {
  if(!isManualSlot(slot)||typeof confirmedRaw!=='string')return false;
  const key=keyForSlot(slot);
  if(storage.getItem(key)!==confirmedRaw)return false;
  storage.removeItem(key);
  return true;
}
