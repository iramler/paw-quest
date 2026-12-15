import assert from 'node:assert/strict';
import {mapsForEdition,dataForEdition} from '../src/data/game-editions.js';
import {entranceId,rockyFoothillsId,woodlandEdition,woodlandVillageDepartures} from '../src/data/woodland-phase1.js';
import {caveAreaAt,caveAreaNames} from '../src/data/gaunt-cave-redesign.js';
import {canStep,directions,walkable} from '../src/engine/exploration.js';
import {mapForState,walkVillage} from '../src/engine/willowbrook.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';
import {data} from './simulate-trail.mjs';

const maps=mapsForEdition(woodlandEdition);
const editionData=dataForEdition(data,woodlandEdition);
const ready=woodlandPlaytestFixture(editionData,'deep-first');
const purified=woodlandPlaytestFixture(editionData,'cave-cleansed');
const arrivals=[];
const external=[];
for(const [mapId,map] of Object.entries(maps)){
  const doors=map.doors.map(door=>({...door}));
  if(mapId==='village')doors.push(...woodlandVillageDepartures);
  for(const door of new Map(doors.map(d=>[[d.x,d.y,d.map].join(),d])).values()){
    const {x,y,map:destination,toX,toY}=door;
    const sameOpening=doors.filter(candidate=>candidate.id&&candidate.id===door.id&&candidate.map===destination);
    const id=`${mapId}-${door.id??`${x}-${y}`}${sameOpening.length>1?`-${x}-${y}`:''}`;
    const readyMap=mapForState(placeWoodlandPlaytest(ready,mapId,[x,y,'up']),maps);
    const approaches=Object.entries(directions).flatMap(([dir,[dx,dy]])=>{
      const from={x:x-dx,y:y-dy};
      if(!walkable(readyMap,from.x,from.y)||doors.some(d=>d.x===from.x&&d.y===from.y))return [];
      const scripted=mapId==='village'&&destination===entranceId;
      if(!scripted&&!canStep(readyMap,from,x,y))return [];
      const next=walkVillage(placeWoodlandPlaytest(ready,mapId,[from.x,from.y,dir]),dir,maps);
      assert.deepEqual([next.mapId,next.x,next.y,next.facing],[destination,toX,toY,door.facing??dir],id+': '+dir);
      assert.ok(next.followers.every(f=>f.x===toX&&f.y===toY),id);
      if(door.facing){
        const onward=walkVillage(next,door.facing,maps);
        assert.equal(onward.mapId,destination,id+' immediate return');
      }
      return [[from.x,from.y,dir]];
    });
    // A shared portal can contain a trailing tile reached only from its mouth.
    assert.ok(approaches.length||sameOpening.some(other=>canStep(readyMap,other,x,y)),id);
    arrivals.push([destination,toX,toY]);
    external.push({id,link:door.id??(mapId==='gaunts_cave'?'T11':destination==='village'?mapId:destination),
      source:mapId,tile:[x,y],destination,arrival:[toX,toY],approaches,
      ...(door.facing?{facing:door.facing}:{}),...(door.lane?{lane:door.lane}:{}),
      gate:mapId==='village'&&destination===entranceId?'buck':mapId===rockyFoothillsId&&door.id==='T11'?'rangers':null});
  }
}
for(const [mapId,x,y] of arrivals)assert.ok(walkable(mapForState(placeWoodlandPlaytest(ready,mapId,[x,y,'up']),maps),x,y),[mapId,x,y]);
// Every mapped connection has a reverse link. The cave uses three exit lanes
// that land at the same Foothills approach, with a shared three-tile mouth.
for(const exit of external){
  assert.ok(external.some(back=>back.source===exit.destination&&back.destination===exit.source&&back.link===exit.link),exit.id);
}

const cave=maps.gaunts_cave, internal={};
for(const [y,row] of cave.tiles.entries())for(let x=0;x<row.length;x++){
  for(const dir of ['right','down']){
    const [dx,dy]=directions[dir],nx=x+dx,ny=y+dy;
    const a=caveAreaAt(x,y),b=caveAreaAt(nx,ny);
    if(a===b||!walkable(cave,x,y)||!canStep(cave,{x,y},nx,ny))continue;
    const opposite=dir==='right'?'left':'up';
    const id=[a,b].sort().join('');
    const poses=[[x,y,dir],[nx,ny,opposite]];
    poses.forEach(([px,py,facing],index)=>{
      const moved=walkVillage(placeWoodlandPlaytest(purified,'gaunts_cave',[px,py,facing]),facing,maps);
      assert.equal(caveAreaAt(moved.x,moved.y),index===0?b:a,id);
    });
    (internal[id]??=[]).push({areas:[a,b],poses});
  }
}
const lockedVillage=placeWoodlandPlaytest({...ready,opening:{...ready.opening,buckCleared:false}},'village',[45,14,'right']);
assert.equal(walkVillage(lockedVillage,'right',maps).mapId,'village');
assert.equal(walkVillage({...lockedVillage,y:15},'right',maps).mapId,'village');
const lockedCave=placeWoodlandPlaytest({...ready,woodland:{...ready.woodland,flags:[]}},rockyFoothillsId,[36,28,'right']);
const stopped=walkVillage(lockedCave,'right',maps);
assert.equal(stopped.mapId,rockyFoothillsId);
assert.ok(stopped.dialogue);

assert.equal(external.filter(exit=>exit.lane).length,13);
const start=placeWoodlandPlaytest(ready,entranceId,[46,13,'right']);
const east=walkVillage(start,'right',maps);
assert.deepEqual([east.mapId,east.x,east.y],['ranger_encampment',1,13]);
const west=walkVillage(east,'left',maps);
assert.deepEqual([west.mapId,west.x,west.y],[entranceId,46,13]);
assert.deepEqual(walkVillage(west,'right',maps),{...east,steps:east.steps+2});

console.log(JSON.stringify({external,internal,caveAreaNames},null,2));
