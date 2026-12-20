import {fallenTreeSlide} from './woodland-staging.js';
import {drawElevationDiagnostics,elevationLift} from './elevation-art.js';
import {beetleGuard,boarGuard,woodlandEdition} from '../data/woodland-phase1.js';
import {loadEnemySprite} from './enemy-art.js';
import {drawWoodlandDiagnostics,drawWoodlandGround,drawWoodlandProp,drawWoodlandReflections,woodlandProps} from './woodland-phase1-art.js';
import {modeDProps,modeDUrl,drawModeDVillage,drawModeDInterior,drawModeDZone,chapter1Brook} from './mode-d-ground.js';
import {paintPurification,paintRescueHeal} from './chapter-finale-art.js';
import {gauntArtUrl} from './gaunt-art.js';
import {caveZone} from '../data/gaunt-cave.js';
import {paintCaveGround,paintCaveCorruption,paintRedesignedCave,paintRedesignedCaveSpring} from './cave-art.js';
import {decodeImage,logicalWidth} from './canvas-resolution.js';
import {drawEnhancement} from './stat-enhancement-art.js';
import {camera} from '../engine/exploration.js';
import {paintEncounterApproach} from './encounter-intro.js';
import {walkCell} from './lyra-art.js';
import {loadCharacterSheet} from './sprite-sheet.js';
import {drawWibbleNarrative} from './wibble-art.js';
import {npcSprites} from '../data/npc-sprites.js';
import {drawNpcSprite,npcSpriteUrl} from './npc-sprite-art.js';
import {springAppearance} from '../engine/woodland.js';

const tile = 24;
const view = {width:16,height:9};
export function explorationView(map,mapId,x,y,frame=view) {
  const zoom=mapId==='village' ? .72 : map.zone?.length ? .84 : 1;
  const width=frame.width/zoom,height=frame.height/zoom;
  return {...camera(map,x,y,width,height),width,height,zoom};
}
const props = 'lyra-house elder-house rose-house blue-house oak amber-tree shrub flowers fountain bank-rocks sign grass path water reeds bed hearth counter table books desk portrait mirror garden-flower rug sofa crates plant floor wall threshold blue-rug';
const chapter1Environment=[
  'trail-rock-a','trail-rock-b','sun-boulder','gray-boulder','cave-boulder','spiritstone','mightstone','berry-bush','berry-cluster',
  'brook-canoe','cottage-counter','cottage-table','cottage-desk','cottage-books',
  'elder-chair','ancient-oak','bridge-deck','bridge-rail','stepping-stone-a','stepping-stone-b',
  'ranger-tent','gatherer-tent','ranger-map-table','ranger-crate','ranger-campfire','ranger-bedroll',
  'sun-warmed-rock','hollow-spring','hollow-spring-dry','damaged-grove',
  'gaunt-cave-entrance','foothills-bedrock-a','foothills-bedrock-b','foothills-cliff',
  'strange-shrine','strange-shrine-purified','gaunt-ledge','cave-stone-shelf','cave-supplies',
  'gathering-station','workshop-bench','workshop-tool-rack','workshop-timber','workshop-frame','deep-woodland-root',
];
const contactShadowArt=new Set(['oak','amber-tree','crag','cave-rock','sun-boulder','gray-boulder',
  'cave-boulder','well','sofa','table','counter','bed','chest','chest-open','cottage-counter','cottage-table',
  'cottage-desk','cottage-books','sun-warmed-rock','damaged-grove','strange-shrine','strange-shrine-purified','gaunt-ledge',
  'cave-stone-shelf','cave-supplies','gathering-station','workshop-bench','workshop-tool-rack',
  'workshop-timber','workshop-frame','deep-woodland-root']);
const chapter1EnvironmentUrl=name=>new URL('../../assets/mode-d/chapter1/'+name+'.webp',import.meta.url).href;
const actors = 'elder elder-right elder-up elder-left tortoise hedgehog fox badger otter raccoon deer';
const trailProps='fallen-log chest chest-open crag spring spring-used spring-dry cave-mouth guard-boar chipmunk beaver goat fern scree rock-floor'.split(' ');
export const spriteUrl = name => trailProps.includes(name)
  ? new URL('../../assets/trail/' + name + '.webp',import.meta.url).href : new URL('../../assets/willowbrook-pixel/' + name + '.webp',import.meta.url).href;

export async function createPainter(canvas,{viewport,asset=spriteUrl,smooth=false,storybook=false,modeD=false,outdoors=false,load=decodeImage}={}) {
  const ctx = canvas.getContext('2d');
  const oldNames=[...(props+' '+actors).split(' '),...trailProps];
  const modeDTerrain=['grass','path','water','floor','wall','rock-floor'];
  const sharedIllustrations=['well','cave-mushrooms','crystals'];
  const names=modeD?new Set([...modeDProps,...oldNames.filter(name=>!modeDTerrain.includes(name)&&name!=='fountain')]):[...oldNames,...sharedIllustrations];
  const [lyra,halo,angel,angelNarrative,haloBattle,sprites,npcs,gauntArt,woodlandMonsters,environment]=await Promise.all([
    loadCharacterSheet('lyra','overworld','overworld_walk.png'),
    loadCharacterSheet('halo','overworld','overworld_walk.png'),
    loadCharacterSheet('angel','overworld','overworld_walk.png'),
    loadCharacterSheet('angel','narrative','narrative.png'),
    outdoors?loadCharacterSheet('halo','battle','battle.png'):null,
    Promise.all([...names].map(async name=>{
      return [name,await load((modeD&&modeDProps.has(name)||sharedIllustrations.includes(name))?modeDUrl(name):asset(name))];
    })),
    Promise.all(Object.keys(npcSprites).map(async id=>[id,await load(npcSpriteUrl(id))])),
    Promise.all([
      ...['corrupted','purified'].map(async id=>[id,await load(gauntArtUrl('overworld',id))]),
      ...(outdoors?[load(gauntArtUrl('battle','frantic')).then(image=>['wingsOpen',image])]:[]),
    ]),
    outdoors?Promise.all(['iron_beetle','cave_beetle','shadow_touched_boar'].map(async id=>
      [id,await loadEnemySprite(id,woodlandEdition,load)])):[],
    outdoors?Promise.all(chapter1Environment.map(async name=>[name,await load(chapter1EnvironmentUrl(name))])):[],
  ]);
  const images=Object.fromEntries([...sprites,...environment]);
  const gauntImages=Object.fromEntries(gauntArt);
  const monsterImages=Object.fromEntries(woodlandMonsters);
  const npcImages=Object.fromEntries(npcs);
  ctx.imageSmoothingEnabled=false;
  const textures = modeD?{}:Object.fromEntries(['grass','path','water','floor','wall','rock-floor']
    .map(name=>{
      const image=images[name],pattern=ctx.createPattern(image,'repeat');
      if (smooth&&asset(name)!==spriteUrl(name)) {
        const repeats={grass:[144,144],path:[120,120],water:[96,96],floor:[144,72],wall:[72,24]};
        const size=repeats[name];
        if(size)pattern.setTransform(new DOMMatrix().scale(size[0]/image.width,size[1]/image.height));
      }
      return [name,pattern];
    }));
  const bounds = (x,y,w,h)=>[x*tile,y*tile,w*tile,h*tile];
  function stamp(name,x,y,w,h,mirror=false,tilt=0,groundScale=1) {
    ctx.save();
    ctx.translate(x*tile,y*tile);
    if(groundScale!==1)ctx.scale(1,groundScale);
    if (tilt) {
      ctx.translate(w*tile/2,h*tile*.85);
      ctx.rotate(tilt);
      ctx.translate(-w*tile/2,-h*tile*.85);
    }
    if (mirror) {ctx.translate(w*tile,0);ctx.scale(-1,1);}
    if(name==='canoe'){
      ctx.scale(w*tile/100,h*tile/45);
      ctx.beginPath();ctx.moveTo(3,40);ctx.quadraticCurveTo(19,4,96,3);ctx.quadraticCurveTo(78,36,3,40);
      ctx.fillStyle='#915332';ctx.fill();ctx.strokeStyle='#503323';ctx.lineWidth=3;ctx.stroke();
      ctx.beginPath();ctx.moveTo(14,34);ctx.quadraticCurveTo(31,11,88,7);ctx.quadraticCurveTo(67,30,14,34);
      ctx.fillStyle='#583828';ctx.fill();
      ctx.strokeStyle='#dabb84';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(37,19);ctx.lineTo(48,27);
      ctx.moveTo(61,13);ctx.lineTo(71,20);ctx.stroke();ctx.restore();return;
    }
    const image=images[name];
    if (modeD&&(modeDProps.has(name)||chapter1Environment.includes(name))||name==='well') {
      // Preserve the original illustration proportions within each existing
      // footprint. Align the base so doors, trunks and solid props stay grounded.
      const fit=Math.min(w*tile/image.width,h*tile/image.height);
      const width=image.width*fit,height=image.height*fit;
      if(name==='brook-canoe'){
        ctx.beginPath();
        ctx.ellipse(w*tile*.51,h*tile-height*.40,width*.44,2.2,-.41,0,Math.PI*2);
        ctx.fillStyle='#40362649';
        ctx.fill();
      }else if (contactShadowArt.has(name)||name.endsWith('-house')) {
        ctx.beginPath();
        ctx.ellipse(w*tile*.52,h*tile-1,width*.45,Math.min(6,height*.11),0,0,2*Math.PI);
        ctx.fillStyle='#352f2038';
        ctx.fill();
      }
      ctx.drawImage(image,(w*tile-width)/2,h*tile-height,width,height);
    } else ctx.drawImage(image,0,0,w*tile,h*tile);
    ctx.restore();
  }
  function purifiedShrineGlow(item,now,reduced){
    const image=images['strange-shrine-purified'];
    const fit=Math.min(item.w*tile/image.width,item.h*tile/image.height);
    const width=image.width*fit,height=image.height*fit;
    const x=item.x*tile+(item.w*tile-width)/2,y=(item.y+item.h)*tile-height;
    // Clip the light to the facets of the approved crystal, away from the stone surround.
    const facets=[[.503,.40],[.554,.49],[.55,.535],[.526,.592],[.5,.632],[.463,.592],[.448,.51]];
    ctx.save();
    ctx.beginPath();
    for(const [index,[fx,fy]] of facets.entries()){
      if(index===0)ctx.moveTo(x+fx*width,y+fy*height);
      else ctx.lineTo(x+fx*width,y+fy*height);
    }
    ctx.closePath();
    ctx.clip();
    ctx.filter='brightness('+(reduced?1.5:1.62+.18*Math.sin(now/650))+')';
    ctx.drawImage(image,x,y,width,height);
    ctx.restore();
  }
  function surface(name,x,y,w,h) {
    ctx.fillStyle=textures[name];
    ctx.fillRect(...bounds(x,y,w,h));
  }
  function path(ctx,stroke,segments,width) {
    ctx.strokeStyle=stroke;
    ctx.lineWidth=width*tile;
    ctx.lineCap='round';
    ctx.lineJoin='round';
    ctx.beginPath();
    for (const [[x,y],...points] of segments) {
      ctx.moveTo(x*tile,y*tile);
      if (storybook) {
        for (let i=0;i<points.length-1;i++) {
          const [px,py]=points[i], [nx,ny]=points[i+1];
          ctx.quadraticCurveTo(px*tile,py*tile,(px+nx)*tile/2,(py+ny)*tile/2);
        }
        const [px,py]=points.at(-1);
        ctx.lineTo(px*tile,py*tile);
      } else for (const [px,py] of points) ctx.lineTo(px*tile,py*tile);
    }
    ctx.stroke();
  }
  function village(map,ctx) {
    ctx.fillStyle=textures.grass;
    ctx.fillRect(0,0,48*tile,32*tile);
    const river = new Path2D();
    river.moveTo(8*tile,-tile);
    river.lineTo(8*tile,33*tile);
    for (let y=30;y>=1;y--) {
      let edge=8;
      while (map.tiles[y][edge]==='~') edge++;
      river.lineTo((edge+.02*Math.sin(y*2))*tile,(y+.5)*tile);
    }
    river.lineTo(12*tile,-tile);
    river.closePath();
    if (storybook) ctx.lineJoin='round';
    ctx.lineWidth=storybook?13:8;
    ctx.strokeStyle=storybook?'#9e9c6b':'#74916d';
    ctx.stroke(river);
    ctx.lineWidth=storybook?6:4;
    ctx.strokeStyle=storybook?'#c4ad88':'#b9a27e';
    ctx.stroke(river);
    ctx.fillStyle=textures.water;
    ctx.fill(river);

    const lanes = [
      [[15,14.95],[16.5,14.75],[19.9,15],[23,15.18],[27,14.9],[35,15.1],[40,14.97],[43,14.78],[50,14.7]],
      [[20,7.65],[19.88,9.4],[20.2,12.4],[19.9,15],[20.12,17],[20,19.15]],
      [[map.redesignVillage?36.72:37,7.65],[map.redesignVillage?36.97:37.15,9.9],[36.8,12.5],[36.95,15],[39,17.45],[39.13,19.25]],
    ];
    const square=new Path2D();
    const outline=[[25.15,18.1],[24.85,16.45],[25.05,13.05],[25.65,11.65],[26.35,11.2],
      [28.4,11.02],[30.8,11.15],[32.05,11.8],[32.68,13.2],[33.05,15.7],
      [32.35,17.6],[31.45,18.68],[28.85,19.05],[26.15,18.76]];
    const [first,last]=[outline[0],outline.at(-1)];
    square.moveTo((storybook?(first[0]+last[0])/2:first[0])*tile,
      (storybook?(first[1]+last[1])/2:first[1])*tile);
    for (const [i,[x,y]] of outline.entries()) {
      if (storybook) {
        const [nx,ny]=outline[(i+1)%outline.length];
        square.quadraticCurveTo(x*tile,y*tile,(x+nx)*tile/2,(y+ny)*tile/2);
      } else if(i) square.lineTo(x*tile,y*tile);
    }
    square.closePath();
    path(ctx,storybook?'#a3a16c':'#98a67d',lanes,storybook?1.88:1.98);
    ctx.lineWidth=3;
    ctx.strokeStyle=storybook?'#a3a16c':'#98a67d';
    ctx.stroke(square);
    path(ctx,textures.path,lanes,1.74);
    ctx.fillStyle=textures.path;
    ctx.fill(square);
    if (storybook) {
      for (const item of map.art) {
        if (!item.art.endsWith('-house')&&!['oak','amber-tree','well','shrub'].includes(item.art)) continue;
        const x=(item.x+item.w*.52)*tile, y=item.depth*tile;
        const radius=item.w*tile*(item.art.endsWith('-house') ? .48 : .35);
        ctx.save();
        ctx.translate(x,y);
        ctx.scale(1,.27);
        const shade=ctx.createRadialGradient(0,0,0,0,0,radius);
        shade.addColorStop(0,'#3f362968');
        shade.addColorStop(1,'#3f362900');
        ctx.fillStyle=shade;
        ctx.fillRect(-radius,-radius,radius*2,radius*2);
        ctx.restore();
      }
    }
  }
  let villageGround;
  const terrainCache=new WeakMap();
  const cleansedTerrain=new WeakMap();
  function woodland(map,cleansed) {
    const cache=cleansed?cleansedTerrain:terrainCache;
    const key=map.tiles;
    let terrain=cache.get(key);
    if (!terrain) {
      terrain=document.createElement('canvas');
      terrain.width=map.tiles[0].length*tile;
      terrain.height=map.tiles.length*tile;
      const ground=terrain.getContext('2d');
      if (map.zone===caveZone) {
        paintCaveGround(ground,cleansed?{...map,corruption:0}:map,images['rock-floor'],tile);
      } else {
        ground.fillStyle=map.rocky?'#7c756a':'#53765b';
        ground.fillRect(0,0,terrain.width,terrain.height);
        const layers=[
          [3.18,map.rocky?'#938b7a':'#638862',.20],
          [2.80,ground.createPattern(images[map.rocky?'rock-floor':'grass'],'repeat'),.19],
          [1.51,ground.createPattern(images[map.rocky?'rock-floor':'path'],'repeat'),.15],
        ];
        for (const [width,texture,wiggle] of layers) {
          const patches=new Path2D();
          for(const route of map.roads)for(let i=1;i<route.length;i++){
            const [sx,sy]=route[i-1],[ex,ey]=route[i];
            const segments=Math.ceil(Math.hypot(ex-sx,ey-sy)*4);
            for(let n=0;n<=segments;n++){
              const fraction=n/segments,x=sx+(ex-sx)*fraction+.5,y=sy+(ey-sy)*fraction+.5;
              const radius=(width+wiggle*(Math.sin(x*1.62+y*1.72)+.43*Math.sin(x*5.11-y*2.31)))*tile;
              patches.moveTo(x*tile+radius,y*tile);
              patches.arc(x*tile,y*tile,radius,0,Math.PI*2);
            }
          }
          ground.fillStyle=texture;
          ground.fill(patches);
        }
        if (!map.rocky) {
          for(let y=0;y<map.tiles.length;y++) for(let x=0;x<map.tiles[y].length;x++){
            if(map.tiles[y][x]!=='.'||(x*19+y*11)%9!==0)continue;
            ground.fillStyle='#b99b7499';
            ground.fillRect((x+.12)*tile,(y+.64)*tile,4,2);
          }
        }
      }
      cache.set(key,terrain);
    }
    ctx.drawImage(terrain,0,0);
  }
  function interior(map) {
    const w=map.tiles[0].length,h=map.tiles.length;
    ctx.save();
    ctx.shadowColor='#0c0e0d';
    ctx.shadowOffsetY=2;
    ctx.fillStyle='#241d18';
    ctx.fillRect(...bounds(0,0,w,h));
    ctx.restore();
    surface('floor',0,0,w,h);
    surface('wall',0,0,w,1);
    surface('wall',0,1,.37,h-2);
    surface('wall',w-.37,1,.37,h-2);
    surface('wall',0,h-.47,w,.47);
    stamp('threshold',map.doors[0].x,h-.48,1,.48);
    if (w===15) surface('wall',6.1,1,.76,2);
  }
  function chair(item) {
    const image=images['elder-chair'];
    const width=Math.min(item.w,item.h*image.width/image.height);
    const height=width*image.height/image.width;
    const cx=(item.x+item.w/2)*tile,base=(item.y+item.h)*tile;
    const shadow=ctx.createRadialGradient(cx,base,0,cx,base,item.w*tile*.53);
    shadow.addColorStop(0,'#4b322b76');
    shadow.addColorStop(1,'#4b322b00');
    ctx.fillStyle=shadow;
    ctx.beginPath();
    ctx.ellipse(cx,base-.06*tile,item.w*tile*.53,tile*.13,0,0,2*Math.PI);
    ctx.fill();
    ctx.drawImage(image,cx-width*tile/2,base-height*tile,width*tile,height*tile);
  }
  function actor(pose,now,reduced=false) {
    const {id,x,y,facing,moving,walkElapsed,crouching=false,tilt=0,glassesOn=false,art:override,sprite}=pose;
    const altitude=pose.altitude??0;
    if(!pose.reflectionOnly){
      const shadowScale=Math.max(.48,1-altitude*.29);
      ctx.beginPath();
      ctx.ellipse((x+.5)*tile,(y+.84)*tile,tile*.28*shadowScale,tile*.105*shadowScale,0,0,2*Math.PI);
      if(!storybook||altitude)ctx.fillStyle=altitude?'#30281f32':'#30281f46';
      else {
        const shade=ctx.createRadialGradient((x+.5)*tile,(y+.84)*tile,0,(x+.5)*tile,(y+.84)*tile,tile*.28);
        shade.addColorStop(0,'#30281f58');
        shade.addColorStop(1,'#30281f16');
        ctx.fillStyle=shade;
      }
      ctx.fill();
    }
    if (id==='lyra') {
      const {image,manifest}=lyra;
      const [column,row]=walkCell(manifest,facing,walkElapsed);
      const {frameWidth,frameHeight}=manifest;
      const scale=1.28*tile/80;
      ctx.drawImage(image,column*frameWidth,row*frameHeight,frameWidth,frameHeight,
        (x+.5)*tile-frameWidth*scale/2,(y+.89-altitude)*tile-(crouching?86:92)*scale,frameWidth*scale,frameHeight*scale);
      return;
    }
    if (id==='halo'||id==='angel') {
      const {image,manifest}=id==='angel'?angel:halo;
      const {directions,frameWidth,frameHeight,sequence,bob,frameMs}=manifest;
      const phase=reduced?0:Math.floor(now/frameMs)%sequence.length;
      const scale=1.28*tile/80;
      const center=(x+.5)*tile;
      const shadow=(y+.89-altitude)*tile;
      const hover=(modeD?-20:-4)*scale;
      const base=shadow+hover;
      if(id==='halo'&&pose.casting&&haloBattle){
        const {frameWidth:w,frameHeight:h,rows,columns}=haloBattle.manifest;
        const castScale=scale*.82;
        const column=Math.min(columns-1,Math.floor(pose.castElapsed/275));
        ctx.drawImage(haloBattle.image,column*w,rows.indexOf('cast')*h,w,h,
          center-w*castScale/2,base-100*castScale,w*castScale,h*castScale);
        return;
      }
      if(id==='angel'&&pose.narrative){
        const {key,elapsed}=pose.narrative;
        drawWibbleNarrative(ctx,angelNarrative,key,elapsed??now,center,
          base+(pose.hoverDrop??0)*19*scale,128*scale*.82,reduced);
        return;
      }
      const top=base+(reduced?0:bob[phase])*scale-76*scale;
      const turn=pose.roll??tilt;
      if(turn){
        const pivot=top+(pose.roll?frameHeight*scale*.50:0);
        ctx.save();ctx.translate(center,pivot);ctx.rotate(turn);ctx.translate(-center,-pivot);
      }
      ctx.drawImage(image,sequence[phase]*frameWidth,directions.indexOf(facing)*frameHeight,frameWidth,frameHeight,
        center-frameWidth*scale/2,top,frameWidth*scale,frameHeight*scale);
      if(turn)ctx.restore();
      return;
    }
    if(id===boarGuard&&outdoors){
      const image=monsterImages.shadow_touched_boar;
      const h=tile*1.35,w=h*image.width/image.height;
      ctx.drawImage(image,(x+.5)*tile-w/2,(y+.89)*tile-h,w,h);
      return;
    }
    if (id==='gaunt') {
      const image=gauntImages[pose.cleared?'purified':pose.wingsOpen?'wingsOpen':'corrupted'];
      const scale=(pose.scale??1)*Math.min(2.9*tile/image.width,2.30*tile/image.height);
      const width=image.width*scale,height=image.height*scale;
      const bob=pose.wince?Math.sin(now/70)*1.3:0;
      ctx.save();
      ctx.globalAlpha*=pose.opacity??1;
      ctx.drawImage(image,(x+.5)*tile-width/2,(y+.74)*tile-height+bob,width,height);
      ctx.restore();
      return;
    }
    if (sprite) {
      drawNpcSprite(ctx,npcImages[sprite],npcSprites[sprite],pose,tile);
      if(id==='dock')drawFishingLine(x,y);
      return;
    }
    const bob = moving ? Math.sin(now/29)*.043 : 0;
    const art = override??(id==='elder' && facing!=='down' ? 'elder-'+facing : id);
    const image=images[art];
    const h=(id==='finn'||id==='poppy'?.89:id==='guard_boar'?1.35:1.16)*(pose.scale??1);
    const w=h*image.width/image.height;
    stamp(art,x+.5-w/2,y+.89-h+bob,w,h,facing==='left' && id!=='elder',tilt);
    if (id==='pebble') {
      ctx.strokeStyle='#493d39';
      ctx.lineWidth=1;
      const glassesY=(y+(glassesOn ? .16 : -.16)+bob)*tile;
      ctx.strokeRect((x+.27)*tile,glassesY,4,2);
      ctx.strokeRect((x+.47)*tile,glassesY,4,2);
    }
    if(id==='dock')drawFishingLine(x,y);
  }
  function drawFishingLine(x,y) {
    ctx.strokeStyle='#756040';
    ctx.lineWidth=1.1;
    ctx.beginPath();
    ctx.moveTo((x+.35)*tile,(y+.66)*tile);
    ctx.lineTo((x-.52)*tile,(y-.01)*tile);
    ctx.stroke();
    ctx.strokeStyle='#e7d8a69c';
    ctx.lineTo((x-.52)*tile,(y+.7)*tile);
    ctx.stroke();
    ctx.fillStyle='#bc775f';
    ctx.fillRect((x-.56)*tile,(y+.7)*tile,2,2);
  }
  function sparkle(x,y,size) {
    ctx.fillStyle='#ffeab2';
    ctx.fillRect(x*tile-size,y*tile-1,size*2+1,2);
    ctx.fillRect(x*tile-1,y*tile-size,2,size*2+1);
  }
  // Bound the illustration cache to the current map, even when the player
  // visits the whole chapter. The moving camera only crops the cached layer.
  let field,fieldKey,fieldCleared,environmentDetails=[];
  function modeDField(map,mapId,cleared) {
    // Only the legacy cavern uses a purification-dependent ground cache.
    const legacyCleared=!map.caveLayout&&cleared;
    if (fieldKey!==map.tiles||fieldCleared!==legacyCleared) {
      const density=2;
      fieldKey=map.tiles;fieldCleared=legacyCleared;
      field=document.createElement('canvas');
      field.width=map.tiles[0].length*tile*density;
      field.height=map.tiles.length*tile*density;
      const ground=field.getContext('2d');
      ground.scale(density,density);
      environmentDetails=[];
      if (mapId==='village') {
        drawModeDVillage(ground,map,tile);
      } else if (map.zone) {
        const cavern=map.zone===caveZone;
        if(map.caveLayout)paintRedesignedCave(ground,map,tile,drawModeDZone);
        else drawModeDZone(ground,map,tile,{cavern,cleansed:legacyCleared});
        for(let y=1;y<map.tiles.length-2;y++) for(let x=2;x<map.tiles[y].length-2;x++){
          if(map.tiles[y][x]!=='#'||map.tiles[y+1][x]==='#'||(x*19+y*7)%13>1)continue;
          if(map.caveLayout&&map.caveLayout[y][x]!=='#')continue;
          if(map.rocky&&x>=24)continue;
          if(map.art.some(prop=>Math.abs(prop.x+prop.w/2-x)<.9&&Math.abs(prop.depth-y)<1.2)) continue;
          const crystal=cavern&&!map.caveLayout&&map.corruption>.24&&!legacyCleared&&(x+y)%3!==0;
          const art=cavern?(crystal?'crystals':(x+y)%3===0?'cave-mushrooms':map.caveLayout?'gray-boulder':'crag'):map.rocky?'scree':'shrub';
          environmentDetails.push({art,x:x-.14,y:y-.32,w:1.28,h:1.27,depth:y+.9});
        }
      } else {
        drawModeDInterior(ground,map,tile,outdoors);
      }
    }
    ctx.drawImage(field,0,0,field.width/2,field.height/2);
    if (!map.zone&&mapId!=='village') stamp('threshold',map.doors[0].x,map.tiles.length-.55,1,.47);
  }
  let brookMask;
  function paintBrookFlow(map,now,view) {
    if(view.x>(map.redesignVillage?14:13)||view.x+view.width<(map.redesignVillage?7.7:8))return;
    const brook=map.redesignVillage&&chapter1Brook(map.tiles,tile);
    if(!brook&&!brookMask){
      brookMask=new Path2D();
      for(const [y,row] of map.tiles.entries()){
        const end=row.indexOf('~',8)===8?row.lastIndexOf('~')+1:8;
        if(end>8)brookMask.rect(8.14*tile,y*tile,(end-8.30)*tile,tile);
      }
    }
    ctx.save();
    ctx.clip(brook?brook.path:brookMask);
    ctx.strokeStyle='#b9e1d8';
    ctx.lineCap='round';
    ctx.lineWidth=.045*tile;
    for(let i=0;i<(brook?24:35);i++){
      const y=(i*3.37+now*.00042)%32;
      if(y<view.y-.25||y>view.y+view.height+.25)continue;
      const band=brook&&brook.bands[Math.floor(y)];
      const x=band?band[0]+(band[1]-band[0])*(.15+(i*.351)%.69):
        8.38+(i*1.271)%3.0+Math.sin(y*.44+i)*.14;
      const length=.18+(i%5)*.10;
      ctx.globalAlpha=.09+.12*(.5+.5*Math.sin(now*.00066+i*2.7));
      ctx.beginPath();
      ctx.moveTo(x*tile,y*tile);
      ctx.quadraticCurveTo((x+length*.58)*tile,(y-.055)*tile,(x+length)*tile,y*tile);
      ctx.stroke();
    }
    ctx.restore();
  }
  return function paint(map,state,x,y,cast,now,enhancement,storyBeat=0,reduced=false,diagnostics=false,overview=false,sceneTime=0) {
    const c=overview?{x:0,y:0,width:map.tiles[0].length,height:map.tiles.length,zoom:view.width/map.tiles[0].length}:
      explorationView(map,state.mapId,x,y,viewport?.framing(canvas));
    if(viewport){canvas.fieldView=c;canvas.fieldMap=state.mapId;}
    const {zoom,width:w,height:h}=c;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.imageSmoothingEnabled=smooth;
    if (smooth) ctx.imageSmoothingQuality='high';
    ctx.fillStyle='#25241d';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    const scale=viewport?canvas.width/(w*tile):2*zoom*canvas.width/logicalWidth;
    ctx.scale(scale,scale);
    ctx.translate(smooth?-c.x*tile:Math.round(-c.x*tile*zoom)/zoom,
      smooth?-c.y*tile:Math.round(-c.y*tile*zoom)/zoom);
    const effect=state.dialogue?.lines[state.dialogue.page][2];
    const cleared=(map.caveLayout||state.mapId==='gaunt_room')&&(state.radiantUnlocked||
      state.dialogue?.lines.slice(0,state.dialogue.page+1).some(line=>line[2]==='gaunt-cleansed'));
    if(map.redesign){
      drawWoodlandGround(ctx,map,state,tile,now,reduced,images);
      drawWoodlandReflections(ctx,map,cast,(pose,time)=>actor(pose,time,reduced),now,tile);
    } else if (modeD) modeDField(map,state.mapId,cleared);
    else if (state.mapId==='village'&&smooth) {
      if (!villageGround) {
        villageGround=document.createElement('canvas');
        const density=1.5;
        villageGround.width=48*tile*density;
        villageGround.height=32*tile*density;
        const ground=villageGround.getContext('2d');
        ground.scale(density,density);
        ground.imageSmoothingQuality='high';
        village(map,ground);
      }
      ctx.drawImage(villageGround,0,0,48*tile,32*tile);
    } else if (state.mapId==='village') village(map,ctx);
    else if(map.zone)woodland(map,cleared);
    else interior(map);
    if(state.mapId==='village'&&!reduced)paintBrookFlow(map,now,c);
    if(map.caveLayout&&!cleared)paintCaveCorruption(ctx,tile,c,now,reduced);
    for(const item of map.art.filter(item=>item.ground)){
      if(item.art==='cave-pool')paintRedesignedCaveSpring(ctx,item,state,tile,now,reduced);
      else stamp(item.art,item.x,item.y,item.w,item.h);
    }
    const slide=effect==='tree-slide'?fallenTreeSlide(sceneTime,reduced):0;
    const details=map.redesign?woodlandProps(map,slide):environmentDetails;
    const visible=[];
    const nest=map.npcs.find(point=>point.id===beetleGuard);
    if(nest){
      const poses=[[0,.01],[-.75,.87],[.83,.86],[1.48,1.14],[-.82,1.72]];
      for(const [index,[dx,dy]] of poses.entries()){
        const phase=reduced?0:now/360+index*.95;
        const image=monsterImages[index===0?'iron_beetle':'cave_beetle'];
        if(image)visible.push({beetle:image,x:nest.x+dx+Math.sin(phase)*.14,
          y:nest.y+dy+Math.cos(phase)*.12,depth:nest.y+dy+.85,ground:[nest.x,nest.y],big:index===0});
      }
    }
    const depth = [...details,...map.art.filter(item=>!item.ground),...visible,...cast.map(a=>({...a,depth:a.y+.84+(a.altitude??0)}))]
      .map(item=>{
        if(!map.elevations)return item;
        const [gx,gy]=item.ground??[Math.round(item.x),Math.round(item.y)];
        const lift=item.lift??elevationLift(map,gx,gy);
        return {...item,y:item.y-lift,depth:item.depth-lift};
      });
    if(diagnostics&&map.redesign){
      drawWoodlandDiagnostics(ctx,map,state,tile);
      drawElevationDiagnostics(ctx,map,tile);
    }
    depth.sort((a,b)=>a.depth-b.depth);
    for (const item of depth) {
      if (item.x+Math.max(item.w??1,1)<c.x || item.x>c.x+w || item.y+Math.max(item.h??1,1)<c.y || item.y>c.y+h+1) continue;
      if(item.woodlandProp){
        drawWoodlandProp(ctx,item.woodlandProp,item.x,item.y,state,tile,images,now,reduced);
      } else if(item.art==='cave-shrine'){
        stamp(cleared?'strange-shrine-purified':'strange-shrine',item.x,item.y,item.w,item.h);
        if(cleared)purifiedShrineGlow(item,now,reduced);
      } else if(item.corruptionTint&&!cleared){
        ctx.save();
        ctx.filter='brightness(1.05) drop-shadow(0 0 3px #ad6bd589)';
        stamp(item.art,item.x,item.y,item.w,item.h);
        ctx.restore();
      } else if(item.art==='elder-chair'){
        chair(item);
      } else if(item.beetle){
        const h=tile*(item.big?1.12:.89),w=h*item.beetle.width/item.beetle.height;
        ctx.drawImage(item.beetle,(item.x+.5)*tile-w/2,(item.y+.92)*tile-h,w,h);
      } else if (item.approach) {
        paintEncounterApproach(ctx,item.approach,item.image,tile,item.facesLeft);
      } else if (item.id) {
        ctx.imageSmoothingEnabled=smooth&&!modeD;
        actor(item,now,reduced);
        ctx.imageSmoothingEnabled=smooth;
      }
      else {
        const shake=item.haloBush&&(effect==='bush-rustle'||state.quest==='tipped' && now%1450<460) ? Math.sin(now/29)*.09 : 0;
        const art=item.art==='spring'?springAppearance(state,item.flag==='spring'?undefined:item.flag):
          item.art==='chest'&&state.treasures.includes(item.flag==='treasure'?'boar_treasure':item.flag)?'chest-open':item.art;
        let illustration=art;
        if(modeD&&art==='crag'&&map.zone===caveZone){
          if(map.caveLayout)illustration='gray-boulder';
          else if(map.corruption>.24&&!cleared)illustration='cave-rock';
        }
        let x=item.x+shake;
        if(map.redesignVillage&&art==='bank-rocks'){
          const bands=chapter1Brook(map.tiles,tile).bands;
          const row=item.y+item.h*.53-.5;
          const index=Math.floor(row),blend=row-index,side=item.x<8?0:1;
          const bank=bands[index][side]*(1-blend)+bands[index+1][side]*blend;
          x=bank-item.w*(side===0?.61:.40);
        }
        stamp(illustration,x,item.y,item.w,item.h,false,item.tilt,item.groundScale);
        if (art==='spring') {
          const offset=Math.floor(now/240)%3;
          ctx.fillStyle='#eaffc3';
          for(const [x,y] of [[.46,.45],[1.52,.82],[.9,1.19]]){
            ctx.fillRect((item.x+x)*tile,(item.y+y-offset*.08)*tile,2,2);
          }
        }
        if (!map.redesignVillage && item.haloBush && state.quest==='tipped' && state.dialogue?.next!=='escort') {
          const y=(item.y-.22+Math.sin(now/210)*.09)*tile;
          ctx.fillStyle='#42322c';
          ctx.fillRect((item.x+.86)*tile,y,7,10);
          ctx.fillStyle='#fff0b2';
          ctx.fillRect((item.x+.99)*tile,y+2,1,4);
          ctx.fillRect((item.x+.99)*tile,y+7,1,1);
        }
        if (art==='mirror' && (['look-mirror','mirror-sparkle'].includes(effect) || now%1900<470)) {
          sparkle(item.x+item.w*.54,item.y+item.h*.42,2+Math.floor(Math.sin(now/65)**2*3));
        }
      }
    }
    drawEnhancement(ctx,enhancement,cast,tile);
    paintPurification(ctx,cast,effect,storyBeat,tile);
    paintRescueHeal(ctx,cast,effect,sceneTime,tile,reduced);
  };
}
