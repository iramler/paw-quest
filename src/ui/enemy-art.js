import {finaleActors,finaleSpriteUrl} from './chapter-finale-art.js';

export const enemySprite=id=>finaleActors.includes(id)?finaleSpriteUrl(id):new URL('../../assets/'+(
  ['cave_beetle','iron_beetle'].includes(id)?'experimental/battle-visual/beetle.webp':'trail/'+id+'.webp'
),import.meta.url).href;
