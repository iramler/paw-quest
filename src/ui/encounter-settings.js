const announcementModes=[['manual','Manual'],['extended','Automatic — Extended'],['quick','Automatic — Quick'],['off','Off']];
const notificationModes=[['minimal','Minimal'],['standard','Standard'],['detailed','Detailed']];
export const combatPreferences=saved=>({
  combatNotifications:notificationModes.some(([id])=>id===saved?.combatNotifications)?saved.combatNotifications:'standard',
});

const introductionModes=[['dynamic','Dynamic'],['classic','Classic']];

export function encounterPreferences(saved={}) {
  return {
    enemyAnnouncements:announcementModes.some(([id])=>id===saved.enemyAnnouncements)?saved.enemyAnnouncements:'manual',
    encounterIntroduction:saved.encounterIntroduction==='classic'?'classic':'dynamic',
  };
}

export function encounterSetting(key,settings,change) {
  const [name,choices]=key==='combatNotifications'
    ? ['Combat Notifications',notificationModes] : key==='enemyAnnouncements'
    ? ['Battle Ability Announcements',announcementModes] : ['Encounter Introduction',introductionModes];
  const label=document.createElement('label'), select=document.createElement('select');
  label.textContent=name+' ';
  select.setAttribute("aria-label",name);
  for(const [value,text] of choices)select.add(new Option(text,value));
  select.value=settings[key];
  select.onchange=()=>change({[key]:select.value});
  label.append(select);
  return label;
}

export function enemyAbilityAnnouncement(action) {
  return action.actor.startsWith('enemy_')&&!['attack','wait','wibble','defend'].includes(action.skill);
}

export function announcementDuration(mode,speed) {
  return mode==='extended'?2000:mode==='quick'?650/speed:Infinity;
}

export const enemyAbilityName=skill=>({
  harden_shell:'Hardened Shell',heal:'Forced Healing',reckless_charge:'Reckless Charge',
}[skill]??skill.replaceAll('_',' ').replace(/\b\w/g,char=>char.toUpperCase()));
