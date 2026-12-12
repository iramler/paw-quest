import manifest from '../../design/approved-assets/monsters/chapter1/manifest.json' with {type:'json'};

const descriptions={
  green_blob:'This little pool of green jelly bounces straight into anything that strays too close.',
  amber_blob:'A sturdy mass of amber jelly. It bounces like a Green Blob, but is much harder to squish.',
  sporeling:'A cream-spotted red cap hides a surprisingly quick little monster. It hops close before lunging.',
  buzzbloom:'Golden petals frame its round orange face. Its stem trails as it hovers, then it darts in to strike.',
  green_bramble:'This wandering tangle looks like ordinary shrubbery until its vines trap an adventurer’s feet.',
  autumn_bramble:'Autumn leaves hide tough vines and thorny lashes. Keep an eye on the ground as well as the thorns.',
  cave_beetle:'Crystal clusters grow naturally from this tunnel crawler’s sturdy shell.',
  iron_beetle:'Heavy armor and natural crystal growths make it resemble a lump of ore. It can harden its shell in battle.',
  stumpcrusher:'A broad, foliage-covered monster with heavy bark armor. It lowers its armored head before charging.',
};

export const chapter1Monsters=Object.fromEntries(Object.entries(manifest.enemies).map(([id,record])=>[
  record.replaces,{...record,id,description:descriptions[id],facesLeft:id.endsWith('_beetle')},
]));
