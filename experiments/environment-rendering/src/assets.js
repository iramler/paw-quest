async function image(path){
 let im=new Image();im.src=new URL('../'+path,import.meta.url).href;await im.decode();return im;
}
export async function loadAssets(){
 let start=performance.now();
 let manifest=await fetch(new URL('../assets/manifest.json',import.meta.url)).then(r=>{if(!r.ok)throw new Error('Asset manifest unavailable');return r.json()});
 const trees=Object.fromEntries(await Promise.all(manifest.trees.map(async t=>[t.id,{...t,images:Object.fromEntries(await Promise.all(Object.entries(t.assets).map(async ([k,v])=>[k,await image(v.path)])))}])));
 const terrain=Object.fromEntries(await Promise.all(Object.entries(manifest.terrain).map(async ([k,v])=>[k,{...v,image:await image(v.path)}])));
 const lyra=await image('assets/lyra/overworld_walk.png');
 const sprite=await fetch(new URL('../assets/lyra/sprites.json',import.meta.url)).then(r=>r.json());
 const all=[lyra,...Object.values(terrain).map(v=>v.image),...Object.values(trees).flatMap(t=>Object.values(t.images))];
 return {manifest,trees,terrain,lyra,sprite,loadMS:performance.now()-start,decodedMiB:all.reduce((s,i)=>s+i.width*i.height*4,0)/1048576};
}
