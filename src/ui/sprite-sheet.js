export const characterAsset = (character,path) => new URL('../../assets/'+character+'/'+path,import.meta.url).href;

export async function loadCharacterSheet(character, folder, filename,{manifestCharacter=character}={}) {
  const image = new Image();
  image.src = characterAsset(character,folder+'/'+filename);
  const [,manifest] = await Promise.all([
    image.decode(),
    fetch(characterAsset(manifestCharacter,folder+'/sprites.json')).then(response=>{
      if (!response.ok) throw new Error('Cannot load '+character+' '+folder+' sprites');
      return response.json();
    }),
  ]);
  return {image,manifest};
}
