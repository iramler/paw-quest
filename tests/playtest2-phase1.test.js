import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {scripts} from '../src/data/willowbrook-dialogue.js';
import {dataForEdition,mapsForEdition} from '../src/data/game-editions.js';
import {beetleGuard,boarGuard,woodlandEdition} from '../src/data/woodland-phase1.js';
import {canCancelDialogue,cancelVillageDialogue,dialogueChoices,findTarget,interactVillage,mapForState,parseSave,serializeSave,walkVillage} from '../src/engine/willowbrook.js';
import {directions,walkable} from '../src/engine/exploration.js';
import {attemptFlee,canFlee,fleeChance,startPartyBattle} from '../src/engine/party-battle.js';
import {beginEncounter,finishEncounter,recordTravel,releaseDeferredEncounter} from '../src/engine/woodland.js';
import {adjustPadControl,readGamepad} from '../src/ui/gamepad.js';
import {battleResultScreens} from '../src/ui/battle-results-view.js';
import {animationClock,animationFor,createChoreographedPlayback} from '../src/ui/battle-animation.js';
import {battleSpeeds} from '../src/ui/battle-interface-view.js';
import {battleEvents,createBattleSound} from '../src/ui/battle-audio-cues.js';
import {playtestParty} from '../src/ui/playtest-tools.js';
import {placeWoodlandPlaytest,woodlandPlaytestFixture} from '../src/ui/woodland-playtest.js';

const original=Object.fromEntries(['balance','characters','combos','encounters','enemies','skills'].map(id=>
  [id,JSON.parse(readFileSync(new URL('../src/data/'+id+'.json',import.meta.url))).records]));
const edition=woodlandEdition, data=dataForEdition(original,edition);
const act=(state,selection)=>interactVillage(state,data,undefined,selection);
const text=state=>state.dialogue.lines.map(([,line])=>line).join('\n');
const reload=state=>parseSave(serializeSave(state),data,{edition});
const at=(state,mapId,x,y,facing)=>placeWoodlandPlaytest(state,mapId,[x,y,facing]);
function advance(state) {
  while(state.dialogue&&!dialogueChoices(state.dialogue))state=act(state);
  return state;
}
function face(state,point) {
  const [x,y]=point.interactionTile;
  const facing=Object.keys(directions).find(key=>directions[key][0]===point.x-x&&directions[key][1]===point.y-y);
  return at(state,state.mapId,x,y,facing);
}

test('pad confirm and cancel follow face positions, and native choices emit the settings events',()=>{
  const buttons=Array.from({length:17},()=>({pressed:false}));
  const pad={mapping:'standard',connected:true,buttons,axes:[0,0]};
  buttons[0].pressed=true;
  assert.equal(readGamepad([pad]).confirm,true);
  assert.equal(readGamepad([pad]).cancel,false);
  buttons[0].pressed=false;buttons[1].pressed=true;
  assert.equal(readGamepad([pad]).confirm,false);
  assert.equal(readGamepad([pad]).cancel,true);
  const events=[], options=[false,true,false].map(disabled=>({disabled,closest:()=>null}));
  const select={tagName:'SELECT',options,selectedIndex:0,dispatchEvent:event=>events.push(event.type)};
  assert.equal(adjustPadControl(select,'confirm'),true);
  assert.equal(select.selectedIndex,2);
  assert.equal(adjustPadControl(select,'up'),false);
  adjustPadControl(select,'right');
  assert.equal(select.selectedIndex,0);
  adjustPadControl(select,'left');
  assert.equal(select.selectedIndex,2);
  const range={type:'range',min:'0',max:'100',value:'95',get valueAsNumber(){return +this.value;},
    stepDown(){this.value=String(+this.value-5);},stepUp(){this.value=String(+this.value+5);},
    dispatchEvent:event=>events.push(event.type)};
  adjustPadControl(range,'confirm');
  assert.equal(range.value,'100');
  adjustPadControl(range,'confirm');
  assert.equal(range.value,'0');
  adjustPadControl(range,'right');
  adjustPadControl(range,'left');
  assert.equal(range.value,'0');
  assert.deepEqual(events,['change','change','change','input','input','input','input']);
});

test('Thimble answers once, legacy answers survive the tutorial, and completed chats can close',()=>{
  const start=at(playtestParty(data,edition),'village',21,9,'right');
  const asked=advance(act(start));
  assert.deepEqual(dialogueChoices(asked.dialogue),['Yes','No']);
  for(const answer of [0,1]){
    const response=act(asked,answer);
    assert.equal(response.conversations?.includes('thimble:hat-answered'),undefined);
    const rested=reload(advance(response));
    assert.ok(rested.conversations.includes('thimble:hat-answered'));
    const followup=act(rested);
    assert.match(text(followup),/hat.*brim/s);
    assert.ok(canCancelDialogue(followup));
    assert.deepEqual(cancelVillageDialogue(followup),rested);
  }
  for(const history of ['looking','tipped','escort','ready']){
    const restored=reload({...start,conversations:['thimble:'+history]});
    assert.ok(canCancelDialogue(act(restored)));
    assert.doesNotMatch(text(act(restored)),/look taller/);
  }
  assert.equal(advance(act({...start,conversations:['thimble:opening']})).dialogue.choice,'hat');
});

test('Moss remembers flower counting and Heather repeats the approved persuasion until Yes',()=>{
  const village=placeWoodlandPlaytest(playtestParty(data,edition),'village');
  const map=mapForState(village), moss=map.npcs.find(npc=>npc.id==='moss');
  const before=at(village,'village',moss.x,moss.y+1,'up');
  const first=act(before);
  assert.match(text(first),/I count five/);
  const followed=act(reload(advance(first)));
  assert.equal(text(followed),'Still four flowers. I checked this morning!');
  assert.ok(canCancelDialogue(followed));

  let choice=advance(act(at(village,'village',25,12,'up')));
  for(let i=0;i<3;i++){
    choice=advance(act(choice,1));
    assert.equal(choice.dialogue.lines.at(-1)[1],"But couldn't there be two dragons?");
    assert.deepEqual(dialogueChoices(choice.dialogue),['Yes','No']);
  }
  assert.deepEqual(act(choice,0).dialogue.lines,scripts.foxYes);
  assert.ok(reload(advance(act(choice,0))).conversations.includes('foxes:helped'));
});

test('Trail Keeper closes both conversations with the approved lines and honors saved meeting flags',()=>{
  const entrance=woodlandPlaytestFixture(data,'entrance'), map=mapForState(entrance);
  const keeper=face(entrance,map.npcs.find(npc=>npc.id==='trail-keeper'));
  const initial=act(keeper);
  assert.deepEqual(initial.dialogue.lines[4],[null,'Halo proudly flutters in place.']);
  assert.deepEqual(initial.dialogue.lines.slice(7),[
    ['trail-keeper','Be careful, though. The monsters have been unusually aggressive lately. Even the little Blobs have been causing trouble!'],
    ['lyra','Thanks for the directions!'],
    ['trail-keeper','Good luck finding your friend!'],
  ]);
  const met=reload(advance(initial));
  assert.deepEqual(met.woodland.flags,['trail-first']);
  assert.ok(canCancelDialogue(act(met)));

  const afterRangers=act(reload({...met,woodland:{...met.woodland,flags:['trail-first','rangers']}}));
  const farewell=['trail-keeper','Then I wish you both the best of luck. The trails get a little rougher deeper in the woods.'];
  assert.deepEqual(afterRangers.dialogue.lines,[
    ['trail-keeper','Did the rangers have any luck helping you?'],
    ['lyra',"They gave us some ideas about where to look. We're going farther into the woodland."],
    farewell,
  ]);
  const finished=reload(advance(afterRangers));
  assert.deepEqual(finished.woodland.flags,['trail-first','rangers','trail-rangers']);
  const repeat=act(finished);
  assert.deepEqual(repeat.dialogue.lines,[farewell]);
  assert.ok(canCancelDialogue(repeat));
});

test('Grayson gives the exact berry advice once, including on older saves',()=>{
  const entrance=woodlandPlaytestFixture(data,'entrance'), map=mapForState(entrance);
  const grayson=face(entrance,map.npcs.find(npc=>npc.id==='grayson'));
  for(const flags of [[],['grayson-woodland']]){
    const first=act(reload({...grayson,woodland:{...grayson.woodland,flags}}));
    const advice=first.dialogue.lines.findIndex(([,line])=>line.startsWith('There are plenty of ripe berries'));
    assert.notEqual(advice,-1);
    assert.deepEqual(first.dialogue.lines.slice(advice,advice+2),[
      ['grayson','There are plenty of ripe berries growing along these trails, but with all these monsters around, hardly anyone has been out gathering them.'],
      ['grayson',"If you come across a berry bush and you're feeling hungry, help yourselves!"],
    ]);
    if(!flags.includes('grayson-woodland')){
      assert.deepEqual(first.dialogue.lines[advice+2],['lyra',"Thanks! We'll keep an eye out for them."]);
      assert.match(first.dialogue.lines[advice+3][1],/another Flying Wibble/);
    }
    const seen=reload(advance(first));
    assert.ok(seen.woodland.flags.includes('grayson-berries'));
    assert.doesNotMatch(text(act(seen)),/berry bush/);
    assert.ok(canCancelDialogue(act(seen)));
  }
});

test('berries report full, partial and zero recovery without healing KO or capped members',()=>{
  const entrance=woodlandPlaytestFixture(data,'entrance');
  const point=mapForState(entrance).npcs.find(npc=>npc.kind==='berry');
  const before=face(entrance,point);
  const expected=[
    [[2,2],'Each party member recovers 5 HP.',[7,7]],
    [[0,2],'Halo recovers 5 HP.',[0,7]],
    [[before.party[0].stats.hp-2,before.party[1].stats.hp],'Lyra recovers 2 HP.',[before.party[0].stats.hp,before.party[1].stats.hp]],
    [[before.party[0].stats.hp,0],'No HP is recovered.',[before.party[0].stats.hp,0]],
  ];
  for(const [hp,line,result] of expected){
    const state={...before,party:before.party.map((member,i)=>({...member,hp:hp[i]}))};
    const harvest=act(state);
    assert.equal(text(harvest),'The party shares the berries. '+line);
    assert.deepEqual(harvest.party.map(hero=>hero.hp),result);
    const later=reload(advance(harvest));
    assert.equal(text(act(later)),'The berries have already been picked.');
  }
});

test('Entrance sign bases are solid, reachable and match the doors they point toward',()=>{
  const entrance=woodlandPlaytestFixture(data,'entrance'), map=mapForState(entrance);
  const signs=map.scenery.filter(point=>point.kind==='sign');
  assert.equal(signs.length,4);
  const match=[
    ['village-trail-sign','West — Willowbrook Village','T1','left'],
    ['ranger-trail-sign','East — Ranger Encampment','T2','right'],
    ['brookside-trail-sign','South — Brookside Trail','T3','down'],
    ['gathering-trail-sign','East — Gathering Grounds','T4','right'],
  ];
  for(const [id,label,doorId,direction] of match){
    const sign=signs.find(point=>point.id===id), door=map.doors.find(point=>point.id===doorId);
    const [dx,dy]=directions[direction];
    assert.ok((door.x-sign.x)*dx+(door.y-sign.y)*dy>0);
    assert.ok(!walkable(map,sign.x,sign.y));
    const stance=face(entrance,sign);
    assert.ok(walkable(map,stance.x,stance.y));
    assert.equal(findTarget(stance).id,id);
    assert.ok(text(act(stance)).split('\n').includes(label));
    assert.ok(canCancelDialogue(act(stance)));
  }
});

test('both optional battles use difficulty flee rates and a successful flee preserves the re-challenge and rewards',()=>{
  for(const [guard,fixture] of [[boarGuard,'guard'],[beetleGuard,'beetle-nest']]){
    const state=woodlandPlaytestFixture(data,fixture);
    for(const difficulty of ['easy','normal','hard']){
      const {state:before,battle}=beginEncounter({...state,difficulty},data.encounters[guard],data);
      assert.equal(fleeChance(battle,data),data.balance.flee[difficulty][0]);
      assert.equal(battle.scripted,true);
      const fled=attemptFlee(battle,data,()=>0);
      assert.equal(fled.outcome,'fled');
      const after=reload(finishEncounter(before,fled,guard));
      for(const field of ['quest','checkpoint','treasures','scriptedDefeats','mapId','x','y','woodland'])
        assert.deepEqual(after[field],before[field],field);
      assert.deepEqual(after.party.map(hero=>hero.xp),before.party.map(hero=>hero.xp));
      assert.ok(mapForState(after).npcs.some(npc=>npc.id===guard));
      assert.equal(findTarget(after)?.id,guard);
    }
  }
  const members=playtestParty(data,edition).party;
  assert.equal(canFlee(startPartyBattle(data,members,['gaunt','angel'],{scripted:true,allowFlee:true})),false);
  assert.equal(canFlee(startPartyBattle(original,members,original.encounters[boarGuard].enemies,{scripted:true})),false);
});

test('both sides dispatch critical feedback through the speed-scaled effects mixer',()=>{
  const state={party:[{id:'lyra',hp:10}],foes:[{id:'enemy_0',hp:10}]};
  const cues=[], sound=createBattleSound({play:(cue,options)=>cues.push([cue,options])});
  for(const actor of ['lyra','enemy_0']){
    assert.deepEqual(battleEvents(state,state,[{actor,amount:2,critical:true}]),['critical']);
    assert.deepEqual(battleEvents(state,state,[{actor,amount:2,critical:false}]),[]);
    sound.cue({event:'critical',time:200,end:1000},2);
  }
  assert.deepEqual(cues,Array(2).fill([{event:'critical',time:200,end:1000},{channel:'action',seconds:.4}]));
});

test('Chapter 1 sign bases block movement and every sign remains readable',()=>{
  const initial=woodlandPlaytestFixture(data,'entrance');
  let audited=0;
  for(const [mapId,map] of Object.entries(mapsForEdition(edition))){
    const signs=[...map.npcs,...map.scenery??[]].filter(point=>point.kind==='sign'||point.id==='sign');
    for(const sign of signs){
      const [x,y]=sign.interactionTile??[sign.x,sign.y-1];
      const facing=Object.keys(directions).find(key=>directions[key][0]===sign.x-x&&directions[key][1]===sign.y-y);
      const stance=at(initial,mapId,x,y,facing);
      assert.ok(walkable(map,x,y),sign.id);
      assert.equal(findTarget(stance)?.id,sign.id);
      assert.ok(act(stance).dialogue,sign.id);
      assert.equal(walkVillage(stance,facing).steps,stance.steps,sign.id);
      if(sign.decorative){
        const saved=reload({...stance,x:sign.x,y:sign.y});
        assert.ok(walkable(map,saved.x,saved.y),sign.id);
        assert.equal(Math.abs(saved.x-sign.x)+Math.abs(saved.y-sign.y),1,sign.id);
      }
      audited++;
    }
  }
  assert.equal(audited,11);
});

test('both cottage doors round trip and Whiskerpaw’s desk is usable from the open perimeter',()=>{
  const base=woodlandPlaytestFixture(data,'entrance');
  for(const x of [20,37]){
    const inside=walkVillage(at(base,'village',x,8,'up'),'up');
    assert.equal(inside.mapId,x===20?'home':'elder');
    const outside=walkVillage(inside,'down');
    assert.deepEqual([outside.mapId,outside.x,outside.y],['village',x,8]);
  }
  for(const [x,y,direction] of [[1,3,'down'],[2,3,'down'],[3,3,'down'],[1,5,'up'],[2,5,'up'],[3,5,'up'],[4,4,'left']]){
    const stance=at(base,'elder',x,y,direction);
    assert.equal(findTarget(stance)?.id,'desk');
    assert.equal(act(stance).dialogue.next,'regional-map');
    assert.equal(walkVillage(stance,direction).steps,stance.steps);
  }
});

test('Robert stands beside the continuous trail and old saves on his new tile remain loadable',()=>{
  const base=woodlandPlaytestFixture(data,'entrance');
  const approach=at(base,'ranger_encampment',7,11,'up');
  const map=mapForState(approach);
  assert.equal(map.terrain[11].slice(1,14),'ppppppppppppp');
  assert.equal(findTarget(approach)?.id,'robert');
  assert.equal(act(approach).dialogue.lines[0][0],'robert');
  const restored=reload({...approach,y:10});
  assert.ok(walkable(map,restored.x,restored.y));
});

test('the first stepping-stone crossing starts on either bank and persists once',()=>{
  const base=woodlandPlaytestFixture(data,'guard-cleared');
  for(const [x,facing,destination] of [[19,'right',23],[23,'left',19]]){
    const bank=at(base,'brookside_trail',x,31,facing);
    let state=walkVillage(bank,facing);
    assert.equal(state.x,x);
    assert.match(text(state),/pretty nimble/);
    assert.equal(state.dialogue.lines.at(-1)[2],'stone-hop');
    state=reload(advance(state));
    assert.equal(state.x,destination);
    assert.equal(state.steps,bank.steps+4);
    assert.ok(state.woodland.flags.includes('stepping-stone-crossing'));
    const reverse=facing==='right'?'left':'right';
    for(let i=0;i<4;i++)state=walkVillage(state,reverse);
    assert.deepEqual([state.x,state.dialogue],[x,null]);
  }
});

test('legacy saves on the settled trunk footprint keep progress and load onto clear ground',()=>{
  const base=woodlandPlaytestFixture(data,'guard-cleared');
  const map=mapForState(base);
  assert.equal(map.settledTreeTiles.length,5);
  for(const [x,y] of map.settledTreeTiles){
    const restored=reload({...base,x,y});
    assert.deepEqual([restored.x,restored.y],[x,y+1]);
    assert.ok(walkable(map,restored.x,restored.y));
    assert.deepEqual(restored.scriptedDefeats,base.scriptedDefeats);
  }
});

test('Chapter 1 results present each new ability after its character and keep the victory summary last',()=>{
  const plain={id:'lyra',learned:[]};
  const hero={id:'halo',learned:['holy_light','healing_wave']};
  const stages=[{level:2},{level:3}], progress={stages,levelPages:[{level:3,heroes:[plain,hero]}]};
  const pages=battleResultScreens(progress,true);
  assert.deepEqual(pages,[
    {stage:stages[0]},{level:3},{hero:plain,level:3},{hero,level:3},
    {hero,ability:'holy_light',level:3},{hero,ability:'healing_wave',level:3},
    {stage:stages[1],summary:true},
  ]);
  assert.ok(battleResultScreens(progress,false).every(page=>!page.ability));
  assert.deepEqual(battleResultScreens({stages:[stages[0]],levelPages:[]},true),
    [{stage:stages[0],summary:true}]);
});

test('Chapter 1 slows only Lyra’s basic attack and damage and contact audio stay aligned at each speed',()=>{
  const old=animationFor({actor:'lyra',skill:'attack'});
  const action={type:'action',actor:'lyra',skill:'attack',targets:['enemy_0']};
  const revised=animationFor(action,{chapter1:true});
  assert.ok(revised.arrive>old.arrive);
  assert.ok(revised.home-revised.hold>old.home-old.hold);
  assert.deepEqual(revised.strikes,[880,revised.impact]);
  for(const action of [{actor:'halo',skill:'attack'},{actor:'lyra',skill:'sweeping_slash'},{actor:'enemy_0',skill:'attack'}]){
    assert.equal(animationFor(action,{chapter1:true}),animationFor(action));
  }
  const before={party:[{id:'lyra',hp:50,mp:19}],foes:[{id:'enemy_0',hp:30,mp:0}],log:[]};
  const state={...before,foes:[{...before.foes[0],hp:18}]};
  const timeline=createChoreographedPlayback(before,[{...action,state:before},
    {type:'impact',state,damage:[{actor:'enemy_0',amount:12,critical:false}]}],{chapter1:true});
  for(const speed of battleSpeeds){
    const playbackRate=speed===1?.72:speed;
    const clock=animationClock(timeline), fired=[];
    const justBefore=clock.advance((revised.impact-1)/playbackRate,playbackRate,false,cue=>fired.push(cue));
    assert.equal(justBefore.state.foes[0].hp,30);
    const contact=clock.advance(2/playbackRate,playbackRate,false,cue=>fired.push(cue));
    assert.equal(contact.state.foes[0].hp,18);
    assert.ok(fired.some(cue=>cue.time===revised.impact&&cue.sound));
  }
});

test('an encounter due on the stepping-stone landing waits for the exchange and survives reload',()=>{
  const base=woodlandPlaytestFixture(data,'guard-cleared');
  const bank={...at(base,'brookside_trail',19,31,'right'),
    encounter:{zone:'woodland',steps:1,threshold:2,trailQuarter:2,seed:400}};
  const intro=recordTravel(bank,walkVillage(bank,'right'),data);
  assert.equal(intro.encounter,null);
  assert.equal(intro.state.encounter.deferred,undefined);
  const afterDialogue=reload(advance(intro.state));
  assert.equal(afterDialogue.encounter.deferred,'brookside_trail');
  assert.deepEqual(reload({...afterDialogue,encounter:{...afterDialogue.encounter,deferred:'middle'}}),afterDialogue);
  const result=releaseDeferredEncounter(afterDialogue,data);
  assert.ok(result.encounter?.enemies.length);
  assert.equal(result.state.encounter.deferred,undefined);
  assert.equal(releaseDeferredEncounter(result.state,data).encounter,null);
});

test('post-rescue berry recovery only names conscious members who recovered HP',()=>{
  const rescue=woodlandPlaytestFixture(data,'cave-return');
  const position=at(rescue,'woodland_entrance',17,7,'left');
  const party=position.party.map(hero=>({...hero,hp:hero.id==='angel'?0:2}));
  const result=act({...position,party});
  assert.match(text(result),/Lyra and Halo each recover 5 HP/);
  assert.deepEqual(result.party.map(hero=>hero.hp),[7,7,0]);
});

test('the Gaunt reward presents the combo before any level details, including at the cap',()=>{
  const stage={level:10,cap:10,from:1,to:1};
  assert.deepEqual(battleResultScreens({stages:[stage],levelPages:[]},true,'radiant_blade'),
    [{stage,summary:true},{combo:'radiant_blade'}]);
  const gain={level:5,heroes:[{id:'lyra',learned:[]}]};
  const screens=battleResultScreens({stages:[stage,stage],levelPages:[gain]},true,'radiant_blade');
  assert.deepEqual(screens.slice(0,3),[{stage,summary:true},{combo:'radiant_blade'},{level:5}]);
});
