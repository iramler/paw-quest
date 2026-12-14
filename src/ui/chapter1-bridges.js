// Axes and widths are in map units. They follow the existing water crossing
// masks, with short deck ends on dry ground so the artwork meets the trails.
export const chapter1Bridges={
  woodland_entrance:[
    {id:'entrance-north',from:[9.80,7.72],to:[14.03,7.28],width:3.14},
    {id:'entrance-main',from:[9.80,17.50],to:[13.20,17.50],width:3.04},
  ],
  brookside_trail:[
    {id:'brookside-west',from:[25.50,3.78],to:[25.50,7.25],width:3.02},
    {id:'brookside-east',from:[41.60,4.72],to:[40.73,8.38],width:3.48},
    {id:'brookside-middle',from:[18.76,15.52],to:[22.40,12.42],width:2.70},
  ],
  gathering_grounds:[
    {id:'gathering-north',from:[25.99,7.00],to:[29.13,10.14],width:3.38},
    {id:'gathering-west',from:[5.02,21.02],to:[12.25,15.70],width:1.88},
    {id:'gathering-east',from:[13.64,14.76],to:[18.00,17.82],width:1.90},
  ],
  beaver_workshop:[
    {id:'workshop',from:[14.70,13.50],to:[16.02,13.50],width:3.02,unfinished:true},
  ],
};

export function bridgeDimensions({from,to}){
  const dx=to[0]-from[0],dy=to[1]-from[1];
  return {length:Math.hypot(dx,dy),angle:Math.atan2(dy,dx)};
}

function drawSupports(ctx,length,width,tile,rail,unfinished){
  const beams=Math.max(2,Math.round(width/tile));
  if(unfinished){
    // The timber frame is exposed over the blocked workshop squares.
    const extension=tile*.93;
    for(let i=0;i<beams;i++){
      const y=width*((i+.5)/beams-.5);
      ctx.fillStyle='#53433978';
      ctx.fillRect(length,y+tile*.045,extension,tile*.16);
      ctx.drawImage(rail,length-tile*.07,y-tile*.06,extension+tile*.11,tile*.20);
    }
    return;
  }
  const bays=Math.max(2,Math.ceil(length/(tile*1.6)));
  for(let i=1;i<bays;i++){
    const x=i*length/bays;
    ctx.fillStyle='#5d4535';
    ctx.fillRect(x-tile*.115,-width*.51,tile*.23,width*1.05);
  }
}

function drawDeck(ctx,deck,length,width,tile){
  // Keep spacing close to four planks per tile and land any join on a seam.
  const planks=Math.max(3,Math.round(length/tile*4.1));
  const stride=length/planks;
  const sourcePlanks=16;
  for(let first=0;first<planks;first+=sourcePlanks){
    const count=Math.min(sourcePlanks,planks-first);
    const sourceW=deck.width*count/sourcePlanks;
    ctx.drawImage(deck,0,0,sourceW,deck.height,first*stride,-width/2,count*stride+.08,width);
  }
}

function drawRails(ctx,rail,length,width,tile,unfinished){
  const inset=tile*(unfinished ? .09 : .16);
  const available=length-inset*2;
  const sections=Math.max(1,Math.ceil(available/(tile*1.85)));
  const span=available/sections;
  const height=tile*(unfinished ? .23 : .31);
  for(const side of [-1,1]){
    const y=side*width/2-height/2;
    for(let i=0;i<sections;i++){
      const joint=sections>1?span*.045:0;
      const x=inset+i*span-(i>0?joint:0);
      ctx.drawImage(rail,x,y,span+(i>0?joint:0)+(i<sections-1?joint:0),height);
    }
  }
}

export function drawChapter1Bridges(ctx,mapId,tile,{deck,rail}){
  const bridges=chapter1Bridges[mapId];
  if(!bridges)return;
  for(const bridge of bridges){
    const {from,unfinished}=bridge;
    const dimensions=bridgeDimensions(bridge);
    const length=dimensions.length*tile,width=bridge.width*tile;
    ctx.save();
    ctx.translate(from[0]*tile,from[1]*tile);
    ctx.rotate(dimensions.angle);
    // Painted water contact and a shaded fascia sit beneath the deck.
    ctx.fillStyle='#26484c55';
    ctx.fillRect(tile*.04,-width/2+tile*.10,length+tile*.045,width+tile*.12);
    ctx.fillStyle='#76513a';
    ctx.fillRect(0,-width/2+tile*.065,length,width+tile*.055);
    drawSupports(ctx,length,width,tile,rail,unfinished);
    drawDeck(ctx,deck,length,width,tile);
    drawRails(ctx,rail,length,width,tile,unfinished);
    ctx.restore();
  }
}
