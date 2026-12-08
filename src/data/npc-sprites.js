// Art templates are independent of NPC identity and map placement.
const defaults = {
  frameWidth: 64,
  frameHeight: 96,
  directions: ['down', 'up', 'left', 'right'],
  columns: 3,
  idleFrame: 0,
  walkSequence: [0, 1, 0, 2],
  frameDurationMs: 150,
  // Fractions of a tile per source pixel. Grounding is in source pixels.
  scale: 0.016,
  foot: [32, 90],
};

export const npcSprites = {
  'calico-mother': {...defaults},
  'orange-tabby-father': {...defaults},
  hazel: {...defaults, scale: 0.015},
  'gray-rabbit': {...defaults, scale: 0.015, foot: [32, 94]},
  thimble: {...defaults, scale: 0.013},
  dagur: {...defaults, scale: 0.015},
  heather: {...defaults, scale: 0.015},
  eugene: {...defaults},
  buck: {...defaults, scale: 0.021},
  moss: {...defaults},
  velma: {...defaults, scale: 0.015},
  dock: {...defaults},
  'trail-keeper': {...defaults},
  'beaver-a': {...defaults, scale: 0.015},
  'beaver-b': {...defaults, scale: 0.015},
  chipmunk: {...defaults, scale: 0.0125},
  goat: {...defaults, scale: 0.017},
  whiskerpaw: {...defaults, frameWidth: 128, frameHeight: 192, foot: [64, 180], scale: 0.0096},
};
