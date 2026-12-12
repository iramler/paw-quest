// The visual sequence uses the giver and recipient as anchors and can be
// shared by any stat or tier. Item acquisition remains owned by its quest.
const enhancements = {
  boar_treasure:{giver:'lyra',recipient:'halo',stat:'mp',tier:'minor',color:'#8fdcfb'},
  cave_treasure:{giver:'lyra',recipient:'lyra',stat:'atk',tier:'minor',color:'#e6ac7d'},
  mightstone:{giver:'lyra',recipient:'lyra',stat:'atk',tier:'minor',color:'#ffc96c',shape:'diamond'},
  spiritstone:{giver:'lyra',recipient:'halo',stat:'mp',tier:'minor',color:'#8ce9e5',shape:'diamond'},
  heartstone:{giver:'elder',recipient:'lyra',stat:'hp',tier:'minor',color:'#ffc66e'},
};

export function enhancementCue(effect) {
  if (!effect?.startsWith('upgrade:')) return null;
  const [,id,phase]=effect.split(':');
  const item=enhancements[id];
  return item ? {id,phase,...item} : null;
}
