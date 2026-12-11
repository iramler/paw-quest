// A map has one surface per coordinate. Undefined cells on older maps are level zero.
export function elevationAt(map,x,y) {
  const level=map.elevations?.[y]?.[x];
  return level===undefined||level==='#'?0:Number(level);
}

const matches=([x,y],point)=>point.x===x&&point.y===y;

export function elevationEdge(map,from,to) {
  return elevationAt(map,from.x,from.y)===elevationAt(map,to.x,to.y)||
    !!map.slopes?.some(({a,b,bidirectional})=>
      matches(a,from)&&matches(b,to)||bidirectional&&matches(b,from)&&matches(a,to));
}

export const sameElevation=(map,x,y,otherX,otherY)=>
  elevationAt(map,x,y)===elevationAt(map,otherX,otherY);

export function placeAt(map,position,x,y) {
  const {elevation,...rest}=position;
  return {...rest,x,y,...(map.elevations?{elevation:elevationAt(map,x,y)}:{})};
}

export function validSavedElevation(map,position) {
  return position.elevation===undefined||map.elevations!==undefined&&
    position.elevation===elevationAt(map,position.x,position.y);
}
