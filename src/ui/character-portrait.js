import {characterAsset} from './sprite-sheet.js';
import {gauntArtUrl} from './gaunt-art.js';

// Portrait selection is independent from the exploration and combat sheets.
export function characterPortrait(id,{purified=false}={}) {
  if(['lyra','halo','angel'].includes(id))return characterAsset(id,'overworld/portrait.png');
  if(id==='gaunt')return gauntArtUrl('overworld',purified?'purified':'corrupted');
}
