import test from 'node:test';
import assert from 'node:assert/strict';
import {maps} from '../src/data/willowbrook.js';
import {inspections} from '../src/data/environment-inspection.js';
import {previewDisclosure} from '../src/data/bestiary-preview.js';
import {walkable} from '../src/engine/exploration.js';
import {
  newGame,walkVillage,interactVillage,dialogueChoices,canCancelDialogue,cancelVillageDialogue,
  findTarget,parseSave,serializeSave,
} from '../src/engine/willowbrook.js';
import {startPartyBattle} from '../src/engine/party-battle.js';
import {finishEncounter,beginEncounter} from '../src/engine/woodland.js';
import {createBattleSession} from '../src/ui/battle-session.js';
import {actingCombatants,animationFor,animationScene} from '../src/ui/battle-animation.js';
import {accessibilityPreferences,movementDelay,textScale} from '../src/ui/accessibility-settings.js';
import {data,departedParty} from '../tools/simulate-trail.mjs';

const clear=(state)=>{
  while(state.dialogue)state=interactVillage(state,data,maps,dialogueChoices(state.dialogue)?0:undefined);
  return state;
};

test('the well keeps its arrival tile clear and its visible base solid',()=>{
  const {well}=maps.village;
  assert.equal(well.id,'willowbrook-well');
  assert.ok(walkable(maps.village,well.arrival.x,well.arrival.y));
  const state={...departedParty(42000,'normal'),mapId:'village',...well.arrival,facing:'up'};
  assert.equal(findTarget(state).id,well.id);
  assert.equal(walkVillage(state,'up').steps,state.steps);
  const read=interactVillage(state,data);
  assert.match(read.dialogue.lines[0][1],/stone lip/);
  assert.deepEqual(clear(read),state);
  assert.equal(cancelVillageDialogue(read).dialogue,null);
});

test('an edge attempt stages a dismissible thought, unlike obstacles or an authorized exit',()=>{
  const ready=departedParty(42000,'normal');
  const state={...ready,mapId:'village',x:1,y:12,facing:'left'};
  const blocked=walkVillage(state,'left');
  assert.equal(blocked.steps,state.steps);
  assert.deepEqual(blocked.dialogue.lines,[[null,'I should stick to the path when leaving town.']]);
  assert.equal(walkVillage(blocked,'left'),blocked);
  assert.equal(cancelVillageDialogue(blocked).dialogue,null);
  assert.equal(walkVillage({...state,x:43,y:13},'right').dialogue,null);
  assert.equal(walkVillage({...state,x:45,y:14},'right').mapId,'lower');
  const guarded=walkVillage({...state,x:45,y:14,opening:{...state.opening,buckCleared:false}},'right');
  assert.equal(guarded.mapId,'village');
  assert.equal(guarded.dialogue,null);
});

test('flavor data has reachable inspection points and functional targets retain priority',()=>{
  for(const [id,props] of Object.entries(inspections)){
    for(const prop of props){
      const map=maps[id];
      const near=[[prop.x-1,prop.y,'right'],[prop.x,prop.y-1,'down'],[prop.x+prop.area[0],prop.y,'left'],
        [prop.x,prop.y+prop.area[1],'up']];
      assert.ok(near.some(([x,y,facing])=>walkable(map,x,y)&&findTarget({mapId:id,x,y,facing,quest:'opening',opening:{}})?.id===prop.id),prop.id);
    }
  }
  const home=clear(newGame(data));
  assert.equal(findTarget({...home,x:7,y:7,facing:'down'}),undefined);
  assert.equal(findTarget({...home,x:2,y:3,facing:'up'}).id,'bed');
});

test('only completed repeat conversations can be canceled, and journaled conversations round-trip',()=>{
  const village={...departedParty(42000,'normal'),mapId:'village',x:24,y:11,facing:'right'};
  const first=interactVillage(village,data);
  assert.equal(canCancelDialogue(first),false);
  assert.equal(cancelVillageDialogue(first),first);
  const heard=clear(first);
  assert.deepEqual(heard.conversations,['foxes:ordinary']);
  const loaded=parseSave(serializeSave(heard),data);
  const repeat=interactVillage(loaded,data);
  assert.equal(canCancelDialogue(repeat),true);
  assert.deepEqual(cancelVillageDialogue(repeat),loaded);
  assert.equal(canCancelDialogue(newGame(data)),false);
});

test('all-enemy and all-ally abilities queue through group confirmation with no individual target',()=>{
  const battle=startPartyBattle(data,[{id:'lyra',level:5},{id:'halo',level:5}],['green_slime','green_slime']);
  const session=createBattleSession({data,battle,rng:()=>.5});
  session.openSpecial();
  session.select('sweeping_slash','special');
  assert.equal(session.phase,'group');
  assert.equal(session.targets().length,2);
  session.target('enemy_0');
  assert.equal(session.actions().length,0);
  session.back();
  session.select('sweeping_slash','special');
  session.confirm();
  session.openSpecial();
  session.select('healing_wave','special');
  assert.deepEqual(session.targets().map(actor=>actor.id),['lyra','halo']);
  session.confirm();
  assert.deepEqual(session.actions(),[{actor:'lyra',skill:'sweeping_slash'},{actor:'halo',skill:'healing_wave'}]);
  assert.equal(session.phase,'review');
  session.confirm();
  assert.equal(session.phase,'playback');
});

test('enemy attacks stage movement before contact and keep group/duo acting identities distinct',()=>{
  const action={actor:'enemy_0',skill:'attack',targets:['lyra']};
  const plan=animationFor(action);
  const source={id:'enemy_0',side:'enemy',x:100,y:100,size:55,offset:0,w:45,h:35};
  const target={id:'lyra',side:'party',x:450,y:100,size:65,offset:0,w:54,h:58};
  const spots=[source,target];
  const windup=animationScene({plan,action,t:80},spots);
  const attack=animationScene({plan,action,t:plan.impact},spots);
  const reduced=animationScene({plan,action,t:plan.impact},spots,true);
  assert.ok(windup.position(80).x<source.x);
  assert.ok(source.x<reduced.position(plan.impact).x&&reduced.position(plan.impact).x<attack.position(plan.impact).x);
  assert.deepEqual(actingCombatants({action}),['enemy_0']);
  assert.deepEqual(actingCombatants({action:{actor:'lyra',skill:'radiant_blade'}}),['lyra','halo']);
});

test('preferences and a review-only bestiary threshold preserve defaults and legacy saves',()=>{
  assert.deepEqual(accessibilityPreferences({textSize:'giant',movement:'dash'}),accessibilityPreferences());
  assert.ok(movementDelay('walk')>movementDelay('run'));
  assert.equal(textScale('extra-large'),1.45);
  const state=departedParty(42000,'normal');
  const begun=beginEncounter(state,{enemies:['green_slime']},data);
  const done=finishEncounter(begun.state,{...begun.battle,outcome:'fled',observations:{green_slime:['attack']}});
  const saved=parseSave(serializeSave(done),data);
  const [entry]=saved.bestiary;
  assert.deepEqual(entry.observed,['attack']);
  assert.equal(previewDisclosure(entry,data.enemies.green_slime).remaining,3);
  assert.ok(previewDisclosure({...entry,defeated:1},data.enemies.green_slime,{descriptionSeen:1,combatDetailsDefeated:1}).combatDetails);
});
