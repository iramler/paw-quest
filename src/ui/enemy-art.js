import {chapter1Monsters} from '../data/chapter1-monsters.js';
import {woodlandEdition} from '../data/woodland-phase1.js';
import {characterPortrait} from './character-portrait.js';
import {decodeImage} from './canvas-resolution.js';

export const approvedMonster=(id,edition)=>edition===woodlandEdition&&Object.hasOwn(chapter1Monsters,id)
  ?chapter1Monsters[id]:undefined;

export function enemySprite(id,edition) {
  const approved=approvedMonster(id,edition);
  return characterPortrait(id)??new URL('../../assets/'+(approved?'trail/chapter1/'+approved.id+'.png':
    ['cave_beetle','iron_beetle'].includes(id)?'experimental/battle-visual/beetle.webp':'trail/'+id+'.webp'
  ),import.meta.url).href;
}

// The approved file stays intact. All destinations use the same visible crop.
export async function loadEnemySprite(id,edition,load=decodeImage) {
  const image=await load(enemySprite(id,edition));
  const approved=approvedMonster(id,edition);
  if(!approved)return image;
  const [left,top,right,bottom]=approved.content_box;
  const width=right-left,height=bottom-top;
  const crop=document.createElement('canvas');
  crop.width=width;
  crop.height=height;
  crop.getContext('2d').drawImage(image,left,top,width,height,0,0,width,height);
  return crop;
}
