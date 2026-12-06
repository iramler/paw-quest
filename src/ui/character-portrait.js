import {characterAsset} from './sprite-sheet.js';
import {finaleSpriteUrl} from './chapter-finale-art.js';

// Portrait selection is independent from the exploration and combat sheets.
export function characterPortrait(id) {
  if(id==='lyra'||id==='halo')return characterAsset(id,'overworld/portrait.png');
  if(id==='gaunt'||id==='angel')return finaleSpriteUrl(id);
}
