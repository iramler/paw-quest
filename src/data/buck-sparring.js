import {speak} from './dialogue.js';

// These sword abilities already have approved visual previews and combat
// specifications. Chapter 1 grants them to Buck through his attack pool.
export const laterSwordSkills={
  whirlwind:{level:10,mp:6,target:'enemies',multiplier:1.25,physical:true},
  blade_storm:{level:25,mp:12,target:'enemies',multiplier:2,physical:true},
};

const opponent=(level,stats,ai)=>({
  name:'Buck',level,stats,xp:0,xpEligible:false,ai,
  description:'Lyra’s swordsmanship instructor.',
});

export const buckSparring={
  standard:{
    enemy:'buck_practice',
    label:'A typical sparring match',
    title:'Typical sparring',
    opponent:opponent(1,{hp:168,mp:0,atk:19,def:13,spd:8},{attack:100}),
    victory:speak('buck','Nicely done, both of you. Keep looking out for each other like that.','proud_approving'),
    defeat:speak('buck','Let’s call it there. Every round teaches us something. You’ll do fine out there.','friendly_amused'),
  },
  advanced:{
    enemy:'buck_advanced',
    label:"Give me everything you've got!",
    title:'Advanced sparring',
    opponent:opponent(2,{hp:174,mp:12,atk:20,def:13,spd:20},{attack:87,power_slash:13}),
    victory:speak('buck','That was good work. You knew when to press me and when to cover each other.','proud_approving'),
    defeat:speak('buck','Take a breath. When I’m moving faster than you, brace first and give Halo time to help.','focused_determined'),
  },
  master:{
    enemy:'buck_master',
    label:'Show me your true strength!',
    title:'Master’s challenge',
    opponent:opponent(8,{hp:550,mp:48,atk:66,def:48,spd:47},{
      attack:55,power_slash:20,sweeping_slash:9,whirlwind:12,blade_storm:4,
    }),
    victory:speak('buck','You earned that win, Lyra. You took everything I could give and kept fighting together. I’m proud of you.','proud_approving'),
    defeat:speak('buck','You did something remarkable for Gaunt, Lyra. Be proud of it. Today I showed you how much more there is to learn.','friendly_amused'),
  },
};

export const buckSparringHelp={
  intro:speak('buck','Want a practice round before you go? Halo can join us, too.','friendly_amused'),
  repeat:speak('buck','Up for another round? We can keep it friendly or I can turn up the pace.','friendly_amused'),
  master:speak('buck','You’ve come a long way since our first lesson. If you’re curious, I can show you how I fight when I’m holding nothing back.','focused_determined'),
  mastered:speak('buck','You’ve already beaten me at my best. I’ll still give you a proper match whenever you ask.','proud_approving'),
  ready:speak('buck','All right. Choose End Practice whenever you’ve had enough.','friendly_amused'),
  lesson:[
    speak('buck','Choose a command for each of you, then start the round. Try Attack, use an Ability, or Defend to brace for a hit.','focused_determined'),
    speak('buck','Your health and magic will be just as they were when we finish. Choose End Practice whenever you’re ready.','friendly_amused'),
  ],
  stopped:speak('buck','Good practice, you two. Knowing when to stop is part of the lesson.','friendly_amused'),
};
