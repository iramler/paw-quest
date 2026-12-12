import { mapsForEdition } from '../../../src/data/game-editions.js';
import { dialoguePortraitSets } from '../../../src/data/dialogue-portraits.js';
import { npcSprites } from '../../../src/data/npc-sprites.js';
import { modeDProps } from '../../../src/ui/mode-d-ground.js';
import { woodlandProps } from '../../../src/ui/woodland-phase1-art.js';
import { mapForState } from '../../../src/engine/willowbrook.js';
import { woodlandEdition } from '../../../src/data/woodland-phase1.js';

const editions = { chapter1: woodlandEdition, willowbrook: undefined };
const snapshot = ({ stage, edition, mapId, extra }) => {
  const state = {
    edition, mapId, quest: stage === 'opening' ? 'opening' : 'ready',
    opening: { buckCleared: stage !== 'opening' }, followers: [], treasures: [],
    woodland: { flags: [], harvested: [] }, scriptedDefeats: [],
    difficulty: 'normal', springs: {}, ...extra,
  };
  const map = mapForState(state);
  const props = map.redesign ? woodlandProps(map) : [];
  return {
    name: map.name, tiles: map.tiles, terrain: map.terrain, caveLayout: map.caveLayout,
    art: map.art, npcs: map.npcs, props, scenery: map.scenery, inspections: map.inspections,
    boundaries: map.boundaries, slopes: map.slopes, doors: map.doors,
    spring: map.spring, fallenTree: map.fallenTree,
  };
};
const maps = Object.fromEntries(Object.entries(editions).map(([name, edition]) => [
  name, Object.fromEntries(Object.keys(mapsForEdition(edition)).map(mapId => [
    mapId, Object.fromEntries(Object.entries({
      opening: {}, before: {}, purified: { radiantUnlocked: true },
      cleared: {
        radiantUnlocked: true, woodland: { flags: ['fallen-tree'], harvested: [] },
        scriptedDefeats: ['guard_boar', 'beetle_nest'], treasures: ['spiritstone', 'mightstone'],
      },
    }).map(([stage, extra]) => [stage, snapshot({ stage, edition, mapId, extra })])),
  ])),
]));
console.log(JSON.stringify({ maps, portraitSets: dialoguePortraitSets, npcSprites, modeDProps: [...modeDProps] }));
