import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {npcSprites} from '../src/data/npc-sprites.js';
import {maps} from '../src/data/willowbrook.js';
import {walkable} from '../src/engine/exploration.js';
import {findTarget,interactVillage} from '../src/engine/willowbrook.js';
import {drawNpcSprite,npcSpriteFrame,npcSpriteUrl} from '../src/ui/npc-sprite-art.js';
import {residentPose} from '../src/ui/willowbrook-staging.js';

test('NPC sheets resolve each direction, idle frame and three-pose walk',()=>{
  for (const [id,template] of Object.entries(npcSprites)) {
    const png=readFileSync(new URL(npcSpriteUrl(id)));
    const {frameWidth:w,frameHeight:h}=template;
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[template.columns*w,template.directions.length*h]);
    assert.deepEqual([w,h],id==='whiskerpaw'?[128,192]:[64,96]);
    assert.equal(png[25],6,'RGBA production sheet');
    for (const [row,direction] of ['down','up','left','right'].entries()) {
      const frame=column=>[column*w,row*h,w,h];
      assert.deepEqual(npcSpriteFrame(template,direction),frame(0));
      for(const [time,column] of [[0,0],[149,0],[150,1],[299,1],[300,0],[450,2],[600,0]]) {
        assert.deepEqual(npcSpriteFrame(template,direction,time),frame(column));
      }
    }
  }
});

test('walking cells share a ground point and suspended residents select idle',()=>{
  const npc=maps.home.npcs.find(n=>n.id==='mother');
  const walking=residentPose(npc,4810,true);
  const paused=residentPose(npc,4810,false);
  assert.equal(walking.moving,true);
  assert.equal(walking.walkElapsed,210);
  assert.equal(paused.moving,false);
  assert.equal(paused.x,walking.x);
  let args;
  const ctx={drawImage:(...draw)=>{args=draw;}};
  const template=npcSprites[npc.sprite], image={};
  drawNpcSprite(ctx,image,template,walking,24);
  assert.deepEqual(args.slice(0,5),[image,64,288,64,96]);
  const movingPosition=args.slice(5);
  drawNpcSprite(ctx,image,template,paused,24);
  assert.deepEqual(args.slice(0,5),[image,0,288,64,96]);
  assert.deepEqual(args.slice(5),movingPosition);
  for (const id of ['hazel','gray-rabbit']) {
    const rabbit=npcSprites[id];
    drawNpcSprite(ctx,image,rabbit,{x:23,y:11,facing:'left'},24);
    assert.equal(args[6]+rabbit.foot[1]*rabbit.scale*24,(11+.89)*24);
  }
});

test('sprite assignments leave NPC identities, collision and lookout warning intact',()=>{
  for (const [map,id,sprite,x,y] of [
    ['home','mother','calico-mother',10,3],['home','father','orange-tabby-father',4,4],
    ['village','hazel','hazel',24,22],['lower','lookout','gray-rabbit',23,11],
    ['village','thimble','thimble',22,9],['village','pebble','velma',41,13],
    ['village','finn','dagur',25,11],['village','poppy','heather',26,11],
    ['village','moss','moss',34,21],['village','dock','dock',12,14],
    ['village','eugene','eugene',24,12],['village','buck','buck',46,14],
    ['elder','elder','whiskerpaw',6,2],['lower','trail-keeper','trail-keeper',7,12],
    ['middle','chipmunk','chipmunk',31,9],['upper','beaver-a','beaver-a',19,5],
    ['upper','beaver-b','beaver-b',20,4],['foothills','goat','goat',15,12],
  ]) {
    const npc=maps[map].npcs.find(n=>n.id===id);
    assert.deepEqual([npc.sprite,npc.x,npc.y],[sprite,x,y]);
    assert.equal(walkable(maps[map],x,y),false);
  }
  const people=['home','village','elder','lower','middle','upper','foothills'].flatMap(id=>
    maps[id].npcs.filter(npc=>!npc.object&&!npc.guard));
  assert.equal(new Set(people.map(npc=>npc.sprite)).size,people.length);
  assert.ok(people.every(npc=>Object.hasOwn(npcSprites,npc.sprite)));
  const adjacent={mapId:'lower',x:23,y:12,facing:'up',dialogue:null};
  const lookout=findTarget(adjacent);
  assert.equal(lookout.id,'lookout');
  assert.equal(residentPose(lookout,2000,true),lookout);
  const warning=interactVillage(adjacent,{}).dialogue.lines[0];
  assert.equal(warning[0],'Rabbit Lookout');
  assert.match(warning[1],/boar.*chest/i);
});
