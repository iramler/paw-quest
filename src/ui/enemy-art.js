import {characterPortrait} from './character-portrait.js';

export const enemySprite=id=>characterPortrait(id)??new URL('../../assets/'+(
  ['cave_beetle','iron_beetle'].includes(id)?'experimental/battle-visual/beetle.webp':'trail/'+id+'.webp'
),import.meta.url).href;
