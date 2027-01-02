// Presentation policy only. Saved legacy speed values still select a valid pace.
// Existing 2× users retain their exact animation rate and a selected Fast
// option. New selections use the three standard rates in the same save key.
const rates=[1,1.5,2,3];
export const readingChoices=current=>[1,1.5,current===2?2:3];
export const readingLabel=speed=>speed===1?'Slow':speed===1.5?'Normal':'Fast';
export const readingSpeed=value=>rates.includes(value)?value:1;
export const motionRate=speed=>speed===1 ? .72 : speed;
export const readingDuration=(notice,speed)=>{
  if(notice.critical)return Infinity;
  if(notice.routine)return speed===1?700:speed===1.5?460:280;
  const base=speed===1?1750:speed===1.5?1150:620;
  return base+Math.max(0,notice.message.length-26)*(speed===1?42:speed===1.5?30:17);
};

const statuses=[
  ['entangled','is caught in vines!','breaks free of the vines!'],
];
const statName=key=>({atk:'Attack',def:'Defense',spd:'Speed'})[key]??key.toUpperCase();
const roster=state=>[...state.party,...state.foes];

// One result per boundary. Use the same snapshots as the animations, not the
// final battle state: later hits and revivals must not appear ahead of time.
export function actionBeats({action,before,result,damage,heals,fallen,revived}){
  const beats=[];
  const add=(message,critical=false,routine=false)=>beats.push({message,critical,routine});
  const old=new Map(roster(before).map(a=>[a.id,a]));
  const name=id=>old.get(id)?.name??id;
  const actor=name(action.actor);
  if(action.skill==='defend')add(actor+' defends this round.',false,true);
  // Only the story resolver emits the captive’s wibble; animation snapshots omit bossStory.
  if(action.narration&&!damage.length&&!heals.length&&action.skill!=='wait')add(action.narration,action.skill==='wibble');
  if(action.skill==='wait'&&action.narration){
    if(action.interrupted)add(action.narration);
    else if(!old.get(action.actor)?.entangled)add(action.narration);
  }
  for(const hit of damage){
    const target=name(hit.actor);
    if(hit.type==='miss')add(actor+' misses '+target+'!',false,true);
    else if(hit.amount===0)add(target+' holds on with 1 HP!');
    else {
      const source=action.skill==='radiant_blade'?'Radiant Blade':actor;
      add((hit.critical?'Critical hit! ':'')+source+' hits '+target+' for '+hit.amount+' HP.',false,true);
    }
  }
  if(action.skill==='heal'&&!heals.length&&!action.narration){
    add(actor+' tries to heal, but no HP is restored.');
  }
  for(const hit of heals){
    const restored=revived.includes(hit.actor);
    add(name(hit.actor)+(restored?' is back with ':' recovers ')+hit.amount+' HP.',false,!restored);
  }
  for(const a of roster(result)){
    const prior=old.get(a.id);
    if(!prior)continue;
    if(fallen.includes(a.id)){
      const hero=result.party.includes(a);
      if(a.definition==='angel'&&before.bossStory)continue; // Scripted reaction follows.
      add(a.name+(hero?' is knocked out!':a.collapsed?' falls to the ground!':' is defeated!'));
      continue;
    }
    for(const [key,on,off] of statuses){
      if(!!prior[key]!==!!a[key])add(a.name+' '+(a[key]?on:off));
    }
    for(const [key,value] of Object.entries(a.modifiers??{})){
      if(prior.modifiers?.[key]?.fraction!==value.fraction)
        add(a.name+' · '+statName(key)+(value.fraction>0?' rises':' falls')+' by '+Math.round(Math.abs(value.fraction)*100)+'%.');
    }
  }
  return beats;
}

// Round-end cleanup happens after the final impact, without a new action.
// Only timed effects that actually disappear get a separate expiry notice.
export function expiredEffects(previous,current){
  if(current.outcome!=='active')return [];
  const messages=[];
  for(const a of roster(previous)){
    const next=roster(current).find(b=>b.id===a.id);
    if(!next?.hp)continue;
    for(const stat of Object.keys(a.modifiers??{})){
      if(!next.modifiers?.[stat])messages.push({message:a.name+' · '+statName(stat)+' returns to normal.'});
    }
  }
  return messages;
}
