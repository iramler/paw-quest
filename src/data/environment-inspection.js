import {canoeTiles} from './willowbrook.js';

// Provisional flavor. IDs remain stable when the same prop has several tiles.
const prop=(id,name,x,y,text,area=[1,1])=>({id,name,x,y,text,area,object:true,inspection:true});
export const inspections={
  home:[
    prop('bookshelf','Bookshelf',4,1,'Stories about brave adventurers. Maybe someday someone will write a book about me!'),
    prop('kitchen','Kitchen counter',8,2,"I wonder what's for dinner.",[4,1]),
    prop('house-plant','Potted plant',5,1,'The newest leaf is bright green.'),
    prop('dining-table','Dining table',10,5,'There’s a little nick in the table where I used to do my homework.',[3,2]),
    prop('sofa','Couch',1,6,'The cushions are softer in Dad’s favorite spot.',[4,1]),
    prop('home-hearth','Fireplace',12,2,'The ashes are cold. It still smells a little like woodsmoke.',[2,1]),
  ],
  elder:[
    prop('study-books','Study books',1,1,'Some are about plants. Some are about places I’ve never heard of.',[2,1]),
    prop('study-crates','Crates',10,4,'The top crate rattles when I brush past it.',[2,1]),
    prop('study-hearth','Fireplace',10,2,'A few embers glow under the ash.',[2,1]),
  ],
  village:[
    prop('willowbrook-well','Village well',28,14,'The stone lip feels cool. A drop of water echoes far below.',[2,2]),
    prop('garden-blooms','Garden flowers',33,22,'Four little flowers, all leaning toward the light.',[2,1]),
    prop('square-flowers','Wildflowers',22,12,'Someone left a patch of wildflowers growing by the square.'),
    prop('rose-door','Hazel’s house',19,23,"This is Hazel’s house. Oh, it looks like she’s outside. I should talk to her."),
    {...prop('canoe','Canoe',13,28,'Someday I want to go on a canoeing trip.'),tiles:canoeTiles},
    prop('blue-door','Cottage door',39,23,'A tiny mat is tucked against the door.'),
  ],
  lower:[prop('trail-mushrooms','Mushrooms',5,14,'These little mushrooms are lined up like they’re waiting for something.')],
  upper:[prop('trail-log','Fallen branch',18,9,'The bark is beginning to peel. Moss has taken over underneath.')],
  cave_outer:[prop('cave-formation','Rock formation',10,10,'A thin line of pale stone runs through the darker rock.')],
  cave_central:[prop('cave-crystals','Crystal seam',17,11,'A few crystals catch the light when I move.')],
  cave_deep:[prop('cave-scree','Loose stones',28,16,'The loose stones click softly underfoot.')],
};
