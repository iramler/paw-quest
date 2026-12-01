// The visual sequence uses the giver and recipient as anchors and can be
// shared by any stat or tier. Item acquisition remains owned by its quest.
const enhancements = {
  heartstone:{giver:'elder',recipient:'lyra',stat:'hp',tier:'minor',color:'#ffc66e'},
};

export function enhancementCue(effect) {
  if (!effect?.startsWith('upgrade:')) return null;
  const [,id,phase]=effect.split(':');
  const item=enhancements[id];
  return item ? {id,phase,...item} : null;
}
