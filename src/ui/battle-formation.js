// Source-image coordinates place the top edge inside the continuous clearing.
// Both art modes use the same 768 × 512 frame and these conservative bounds.
const groundByRegion = {
  woodland: {left:.035, right:.965, top:.46, bottom:.97},
  cave: {left:.045, right:.955, top:.39, bottom:.97},
};

export function battlefieldGround(region, width, height) {
  const bounds = groundByRegion[region];
  // Match the CSS cover fit and 50% / 78% background position.
  const scale = Math.max(width/768, height/512);
  const w = 768*scale, h = 512*scale;
  const x = (width-w)*.5, y = (height-h)*.78;
  return {
    left: Math.max(0,x+w*bounds.left), right: Math.min(width,x+w*bounds.right),
    top: Math.max(0,y+h*bounds.top), bottom: Math.min(height,y+h*bounds.bottom),
  };
}

export function enemyLabelSize(width,height) {
  return width<=550?9:height<420?10:Math.max(10,Math.min(15,width*.0115));
}

function informationHeight(name, available, fontSize, measure) {
  // CSS wraps normally at spaces and hyphens first. Reserve more lines if a
  // single word needs to wrap in a narrow lane.
  if(measure(name)<=available)return 12+Math.ceil(fontSize*1.05);
  let lines=1, line='';
  for (const part of name.match(/[^ -]+[- ]?/g)) {
    if (line && measure((line+part).trimEnd())>available) {lines++;line='';}
    const size=measure(part.trimEnd());
    if (size>available) lines+=Math.ceil(size/available)-1;
    line+=part;
  }
  return 12+lines*Math.ceil(fontSize*1.05);
}

// Retain all starting combatants when creating slots, including fallen actors.
// The same geometry drives rendering, hit areas and selection indicators.
export function battleFormation(state, art, field) {
  const {width,height,sideInset,menuWidth} = field;
  const ground = battlefieldGround(state.boss?'cave':'woodland',width,height);
  const margin = width>=900 ? 11 : 5;
  const middle = width/2;
  const wide = width>=900 && height>=380;
  const visualUnit = Math.min(wide?150:115,height*.33,width*.164);
  const top = ground.top+2;
  const bottom = ground.bottom-4;
  const place = (actors, side, left, right, maxSize=visualUnit) => {
    const enemy = side==='enemy';
    if(!enemy&&actors.length<=2) {
      right=Math.min(right,left+visualUnit*(actors.length===1?1.48:1.78));
    }
    const boss = actors.find(actor=>art[actor.definition].boss);
    const captive=state.bossStory&&actors.find(actor=>actor.definition==='angel');
    const ordered = captive&&boss?[captive,boss,...actors.filter(actor=>actor!==captive&&actor!==boss)]:
      boss?[boss,...actors.filter(actor=>actor!==boss)]:actors;
    const lanes = ordered.length===1?[ordered]:[
      ordered.filter((_,index)=>index%2===0), ordered.filter((_,index)=>index%2===1),
    ];
    const gap = lanes.length===2 ? margin : 0;
    const weights = lanes.map(lane=>Math.max(...lane.map(actor=>art[actor.definition].boss?1.63:1)));
    const total = weights.reduce((sum,weight)=>sum+weight,0);
    const columns = lanes.map((_,i)=>(right-left-gap)*weights[i]/total);
    const drift=wide?12:width<=550?2:4;
    const fontSize=enemyLabelSize(width,height)*(field.textScale??1);
    const measure=field.measureLabel ?? (name=>name.length*fontSize*.56);
    const metrics=lanes.map((lane,i)=>{
      const labelWidth=columns[i]-2*drift-2;
      const items=lane.map(actor=>{
        const shape=art[actor.definition];
        return {
          actor,shape,
          info:enemy?informationHeight(actor.name,Math.max(12,labelWidth-(height<420?4:8)),fontSize,measure):3,
          above:(shape.height+shape.float+(shape.headroom??0))*visualUnit,
        };
      });
      return {items,labelWidth};
    });
    function packed(items,scale) {
      const start=Math.max(top,field.header+9+items[0].above*scale);
      const used=items.slice(1).reduce((sum,item,i)=>sum+item.above*scale+items[i].info+4,0);
      return {start,used,slack:bottom-start-used-items.at(-1).info};
    }
    const widthLimit=Math.min(...lanes.map((lane,i)=>
      (columns[i]-2*drift-4)/(Math.max(...lane.map(a=>art[a.definition].width))*visualUnit)));
    // Fit the visible artwork and its information at the largest common
    // side scale. Only the first actor may extend above the standing region.
    let low=0,high=Math.min(maxSize/visualUnit,widthLimit);
    if(maxSize!==visualUnit&&metrics.every(({items})=>packed(items,high).slack>=5)){
      low=high;
    } else {
      for(let i=0;i<10;i++){
        const mid=(low+high)/2;
        if(metrics.every(({items})=>packed(items,mid).slack>=5))low=mid;
        else high=mid;
      }
    }
    const size=visualUnit*Math.max(low,.09);
    const packs=metrics.map(({items})=>packed(items,size/visualUnit));
    const heroPair=!enemy&&actors.length>2 ? packs[0].start+packs[0].slack*.22 : null;
    return metrics.flatMap(({items,labelWidth},i)=>{
      const laneLeft = left+(i?columns[0]+gap:0);
      const direction=enemy?1:-1;
      const pack=packs[i];
      const slack=Math.max(0,pack.slack);
      const depth=actors.length<=2&&side==='party'?(i?.56:.58):(i?.52:.32);
      const spacing=slack*.33/Math.max(1,items.length-1);
      const entry=heroPair===null?pack.start+slack*depth:
        Math.min(pack.start+slack*.48,Math.max(pack.start,heroPair+(i?5:0)));
      let y=entry;
      return items.map(({actor,shape,above},index)=>{
        if(index)y+=above*size/visualUnit+items[index-1].info+spacing+4;
        const w=shape.width*size, h=shape.height*size, offset=shape.float*size;
        const x=laneLeft+columns[i]/2+(index%2===0?direction:-direction)*drift;
        const spriteTop=y-h-offset;
        return {id:actor.id,side,x,y,size,w,h,offset,spriteTop,labelWidth,boss:shape.boss,
          hitWidth:Math.max(36,w+6),hitTop:spriteTop,hitHeight:Math.max(32,h+offset)};
      });
    });
  };
  // On very wide viewports bring the groups in along the sides of the menu.
  const playableHalf = Math.min(middle, height*.90+menuWidth/2);
  const left = Math.max(sideInset,ground.left,middle-playableHalf);
  const right = Math.min(width-sideInset,ground.right,middle+playableHalf);
  const enemyEdge=middle-menuWidth/2-margin,partyEdge=middle+menuWidth/2+margin;
  let enemies=place(state.foes,'enemy',left,enemyEdge);
  let party=place(state.party,'party',partyEdge,right);
  if(field.sharedScale&&enemies[0].size!==party[0].size){
    if(enemies[0].size>party[0].size)enemies=place(state.foes,'enemy',left,enemyEdge,party[0].size);
    else party=place(state.party,'party',partyEdge,right,enemies[0].size);
  }
  return {ground,spots:[...enemies,...party].sort((a,b)=>a.y-b.y)};
}
