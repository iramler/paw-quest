import test from 'node:test';
import assert from 'node:assert/strict';
import {animationClock,createChoreographedPlayback} from '../src/ui/battle-animation.js';
import {announcementDuration,encounterPreferences,enemyAbilityAnnouncement} from '../src/ui/encounter-settings.js';
import {miracleImpact} from '../src/ui/battle-audio-cues.js';

test('announcement breaks before enemy MP, HP and cues, then replays the same impact once',()=>{
  const hero={id:'lyra',hp:20,mp:5};
  const foe={id:'enemy_0',hp:20,mp:5};
  const before={party:[hero],foes:[foe],log:[]};
  const launch={party:[hero],foes:[{...foe,mp:3}]};
  const impact={...launch,party:[{...hero,hp:12}]};
  const events=[{type:'action',actor:foe.id,skill:'thorn_whip',targets:[hero.id],state:launch},
    {type:'impact',damage:[{actor:hero.id,amount:8}],state:impact}];
  const timeline=createChoreographedPlayback(before,events);
  const seen=[];
  const clock=animationClock(timeline,true);
  assert.deepEqual(clock.advance(1000,3,false,onCue).state,before);
  assert.equal(clock.announcement.skill,'thorn_whip');
  assert.deepEqual(clock.advance(5000,3,false,onCue).state,before);
  assert.equal(seen.length,0);
  clock.acknowledge();
  assert.deepEqual(clock.advance(600,1,false,onCue).state,impact);
  clock.advance(1000,1,false,onCue);
  assert.deepEqual(seen.filter(c=>c.kind==='action').map(c=>c.action.skill),['thorn_whip']);
  assert.equal(clock.announcement,undefined);
  function onCue(cue){seen.push(cue);}
});

test('announcement scope, timing, old preferences and Miracle impact recipe',()=>{
  const names=['harden_shell','heal','reckless_charge','wing_buffet','tangled_vines'];
  for(const skill of names)assert.equal(enemyAbilityAnnouncement({actor:'enemy_0',skill}),true);
  for(const skill of ['attack','wait','wibble','defend'])assert.equal(enemyAbilityAnnouncement({actor:'enemy_0',skill}),false);
  assert.equal(enemyAbilityAnnouncement({actor:'lyra',skill:'power_slash'}),false);
  assert.equal(announcementDuration('extended',3),2000);
  assert.equal(announcementDuration('manual',3),Infinity);
  assert.equal(announcementDuration('quick',1.5),2*announcementDuration('quick',3));
  assert.deepEqual(encounterPreferences({}),{enemyAnnouncements:'manual',encounterIntroduction:'dynamic'});
  assert.deepEqual(encounterPreferences({enemyAnnouncements:'quick',encounterIntroduction:'classic'}),
    {enemyAnnouncements:'quick',encounterIntroduction:'classic'});
  assert.deepEqual(miracleImpact.map(cue=>cue.sound),['angelChoir','waters']);
});
