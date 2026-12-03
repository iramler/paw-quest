import {audioPreferences} from './audio-manager.js';

export const sharedSettingsKey='paw-quest.settings';

export function readSettings(storage,key=sharedSettingsKey) {
  try {
    const value=JSON.parse(storage.getItem(key));
    return value&&typeof value==='object'&&!Array.isArray(value)?value:{};
  } catch {return {};}
}

export function saveAudioPreferences(storage,patch) {
  const settings=readSettings(storage);
  const next=audioPreferences({...settings,...patch});
  try {storage.setItem(sharedSettingsKey,JSON.stringify({...settings,...next}));} catch { /* In-memory fallback. */ }
  return next;
}
