# Chapter 1 dialogue

Approved Willowbrook script, 2026-11-30. See [chapter specification](../chapter-1.md). Scenes 01–05 supersede earlier draft opening dialogue and recruitment staging. Later scenes remain draft. Halo and Angel communicate nonverbally through wibbles and movement.

## Redesigned cave sequence

The redesigned edition adds an automatic arrival, optional examination of Gaunt’s belongings, optional first visits to the spring and shrine, and the mandatory distressed wibble in the Final Approach. Crossing into Gaunt’s Chamber begins the established confrontation and battle. The original edition keeps its deliberate confrontation. The approved cave text lives in [Gaunt’s Cave](../woodland-redesign/gaunts-cave.md) and the [ancient shrine](../woodland-redesign/ancient-shrine.md). See the [implemented shrine ordering and flags](../woodland-phase-4-implementation.md#narrative-and-observations). The existing fight, purification, escort, report, homecoming and bedtime scripts follow.

## Redesigned woodland monster references

In the redesigned Woodland Entrance, Halo proudly flutters during the introduction. The Trail Keeper’s warning ends with “Even the little Blobs have been causing trouble!” Lyra thanks the Trail Keeper, who wishes her luck. After the ranger consultation, the Trail Keeper closes with “Then I wish you both the best of luck. The trails get a little rougher deeper in the woods.” Grayson introduces berry harvesting. Brookside’s prompt and victory notice refer to Stumpcrusher. Mary’s warning remains species-neutral. Dialogue about Halo and Angel continues to use Flying Wibble. See [the bestiary and narrative copy](../chapter1-monster-refresh-implementation.md#bestiary-and-narrative).

## Scene 01 — A New Day

*INT. LYRA'S HOUSE — MORNING. Fade in from black. Gentle morning music; birds chirp. Lyra wakes, climbs out of bed, and stretches.*

**Lyra:** I wonder what adventures I'll have today!

*Lyra glances toward her mirror.*

**Lyra:** Maybe I should decide how challenging I want my adventure to be.

*Mirror briefly sparkles. Player control begins. New game only; parents optional; exit immediately accessible.*

### Mom
*Mom smiles as Lyra approaches.*

**Mom:** Good morning, sweetheart! What are you up to today?

**Lyra:** I think I'll go exploring. Maybe I'll find something exciting!

*Mom gently straightens Lyra's cape.*

**Mom:** Elder Whiskerpaw wanted to speak with you today.

**Lyra:** Ooh! Maybe he has some new magic to teach me!

**Mom:** If only you were that excited when I tried to teach you a little healing magic!

**Lyra:** Mooom!

**Mom:** Have fun, sweetheart!

*Mom watches Lyra affectionately for a moment before returning to her morning routine.*

### Dad
*Dad looks up from what he's doing and greets Lyra with a warm smile.*

**Dad:** Are you planning on being home for dinner? We're having [FOOD].

*Dad gives Lyra a gentle scritch behind the ears. Lyra closes her eyes contentedly for a moment. Dad returns to his morning routine.*

No Lyra response. Rotate on each interaction, persist index in save, loop: Waffles, Corn dogs, Bread sticks, Chicken nuggets, Pancakes, Sweet Potatoes, Mini Corn dogs, Sausages, Bread.

### Household objects
- Bed before rescue quest: Lyra: “I just woke up!” After quest: “Rest here?” Yes/No; Yes fully restores party HP/MP.
- Bookshelf: Lyra: “Stories about brave adventurers. Maybe someday someone will write a book about me!”
- Kitchen: Lyra: “I wonder what's for dinner.”
- Mirror: recurring sparkle; prompt **Change Difficulty**. Lyra: “What kind of adventure am I ready for?” Easy (“A more forgiving adventure.”), Normal (“A balanced adventuring experience.”), Hard (“A more challenging adventure.”). Normal default; optional; available throughout game by returning home; save selection; no story reset.

### Chapter title
First exit from house: camera briefly centers on Willowbrook; village music begins. Overlay **Chapter 1**, subtle ember motif, once per save. Wait for Continue or the normal confirm input, then dismiss the overlay. This supersedes the automatic three-second timer.

## Scene 02 — Whiskerpaw's Request

*Whiskerpaw looks up as Lyra enters. His face brightens.*

**Whiskerpaw:** Ah, Lyra! Just the young adventurer I was hoping to see.

**Lyra:** You wanted to see me?

**Whiskerpaw:** Indeed! Tell me, Lyra, what do you think makes a great adventurer?

*Lyra's eyes light up with excitement.*

**Lyra:** Exploring mysterious places? Finding treasure? Fighting monsters?

*Whiskerpaw chuckles and strokes his chin.*

**Whiskerpaw:** Perhaps. But a truly great adventurer begins by helping others.

*Lyra tilts her head curiously.*

**Lyra:** Helping others?

*Whiskerpaw nods.*

**Whiskerpaw:** Why don't you wander around Willowbrook and speak with some of our neighbors? See if anyone could use a little help today.

*Lyra straightens up enthusiastically.*

**Lyra:** Okay! I'll see what I can do!

**Whiskerpaw:** Wonderful! Come back and tell me how you get along.

*Whiskerpaw smiles warmly as Lyra prepares to leave.*

Objective: talk to villagers. No bush hint from Whiskerpaw.

## Scene 03 — Helping Willowbrook

13 permanent residents: Lyra (calico cat), Mom and Dad (cats), Elder Whiskerpaw (gray squirrel), and the nine named villagers below. No dogs. Only Hazel's interaction is required to progress after the mentor visit; other villagers optional.

### Optional return visits after meeting Halo

Either parent, until Angel is rescued.

**Mom:** Oh! Who's your little friend?

**Lyra:** This is Halo! I found Halo hiding in a bush.

*Halo gives a cheerful wibble.*

**Mom:** Well, aren't you adorable!

**Dad:** Nice to meet you, Hilo!

**Lyra:** Halo, Dad.

**Dad:** That's what I said.

Hazel, until Gaunt is defeated.

**Hazel:** Oh, I'm so glad you found out what was making that noise!

*Halo gives a happy little wibble.*

**Hazel:** What a sweet little creature. I'm glad you found each other.

### A — Thimble the Hedgehog
Female (she/her).
Short hedgehog with tall hat, immediately outside Lyra's house; Whiskerpaw lives next door.

Before mentor visit:

**Thimble:** Good morning, Lyra! Have you visited your neighbor, Elder Whiskerpaw, yet today?

**Lyra:** Not yet!

**Thimble:** I saw him heading home earlier. I'm sure he'd be happy to see you.

**Lyra:** I'll stop by!

After mentor visit:

*Thimble proudly adjusts her oversized hat as Lyra approaches.*

**Thimble:** Good morning, Lyra! What are you up to today?

**Lyra:** Elder Whiskerpaw asked me to see if anyone needs help!

**Thimble:** Oh, wonderful! Perhaps you can help me with something. I just got this new hat.

*Thimble straightens her hat and stands on her tiptoes.*

**Thimble:** Do you think it makes me look taller?

Yes:
**Lyra:** Definitely!

*Thimble beams with delight.*

**Thimble:** Excellent! I've always wanted to be taller.

No:
**Lyra:** Not really...

*Thimble lowers herself from her tiptoes and looks thoughtfully up at her hat.*

**Thimble:** Hmm... I should have bought a taller hat.

Both:
**Thimble:** Thank you for your help, Lyra!

*Thimble proudly adjusts her hat once more.*

No reward or penalty.

### B — Velma the Turtle
Female (she/her).
Glasses perched on head.

*Velma slowly searches the ground, occasionally peering behind nearby objects. Her glasses are perched on top of her head.*

**Velma:** Oh, Lyra! I'm glad you're here. I seem to have lost something.

**Lyra:** What did you lose?

**Velma:** My glasses. I've been looking everywhere for them.

*Lyra tilts her head, looking at the glasses.*

**Lyra:** Aren't those your glasses on top of your head?

*Velma reaches up and feels her glasses. She pauses for a moment.*

**Velma:** Oh! So that's where they went!

*Velma puts her glasses on.*

**Lyra:** Happy to help!

*Velma looks around, then raises a finger as though she's about to remember something.*

**Velma:** Now, if only I could remember what I needed them for...

*Velma stands thoughtfully.*

### C — Hazel the Rabbit

#### Before visiting Whiskerpaw

*Hazel is staring intently at the nearby bush.*

**Lyra:** Good morning, Hazel!

**Hazel:** Hmm?

*Hazel turns toward Lyra.*

**Hazel:** Oh! Good morning, Lyra. Sorry, I was a little distracted.

**Lyra:** Is everything okay?

**Hazel:** Oh, yes. I'm sure it's nothing.

*Hazel turns back toward the bush.*

Player control resumes. The bush interaction indicator remains inactive; this conversation does not trigger Halo's discovery.

#### After visiting Whiskerpaw, before Halo discovery

*Hazel looks toward the bush.*

**Hazel:** Oh, Lyra! Perhaps you can help me.

**Lyra:** Of course! What is it?

**Hazel:** There's something in that bush over there. It's been making the strangest little noises all morning.

**Lyra:** What kind of noises?

**Hazel:** Sort of a... wibble?

**Lyra:** A wibble?

**Hazel:** Yes. I can't think of a better way to describe it.

**Lyra:** I'll take a look!

*Bush rustles; interaction indicator appears; objective investigate bush.*

Repeat before discovery: **Hazel:** There it goes again! Did you hear it?

### D/E — Dagur and Heather, fox siblings
Playing near well.

*Dagur and Heather chase each other around the well, spreading their arms like dragon wings.*

**Dagur:** I'm a mighty dragon!

**Heather:** And I'm a mighty dragon too!

*Dagur stops abruptly.*

**Dagur:** You can't be a dragon! Someone has to be the knight!

*Heather puts her hands on her hips.*

**Heather:** You be the knight!

*The two notice Lyra approaching and rush over to her.*

**Dagur:** Lyra! Can there be two dragons?

Yes:
*Dagur and Heather leap excitedly into the air.*

**Dagur:** TWO DRAGONS!

**Heather:** ROOOAAAR!

*The siblings resume chasing each other around the well, flapping their imaginary wings.*

No:
*Heather tilts her head and looks at Lyra with pleading eyes.*

**Heather:** But couldn't there be two dragons?

Offer Yes/No again. On No, *Heather briefly straightens her head, then repeats the head tilt, pleading expression and question.* Loop until Yes without frustration. Subtle Dragon Quest reference; do not use “But thou must.”

### F — Moss the Badger
Gardener with exactly four visible flowers; Star Trek reference.

*Moss is tending a small flower bed containing exactly four flowers.*

**Moss:** Lyra, could you help me? How many flowers do you see?

*Lyra looks at the flower bed.*

**Lyra:** Four.

*Moss studies the flowers.*

**Moss:** Are you sure? I count five.

*Lyra tilts her head, looking slightly puzzled.*

**Lyra:** Um... there are four flowers.

*Moss slowly counts the flowers again, pointing at each one. A brief, awkward silence.*

**Moss:** Oh! You're right. Silly me.

*Moss calmly resumes gardening.*

Deadpan delivery; no exaggerated embarrassment, laughter or music.

### G — Dock the Otter
Fishing beside brook; Avatar references.

*Dock sits beside the brook, quietly watching his fishing line bob in the water.*

**Dock:** Fishing is a peaceful business, Lyra.

**Lyra:** Did you have a different job before?

**Dock:** I sold cabbages.

**Lyra:** That sounds peaceful too.

*Dock stops reeling in his fishing line. He stares silently across the brook, seemingly recalling something unpleasant. A long pause.*

**Dock:** You'd think so, wouldn't you?

*Dock takes a deep breath and resumes fishing.*

### H — Eugene the Raccoon
Teenager watching children near well; Dragons references.

*Eugene stands near the well, watching Dagur and Heather chase each other.*

**Eugene:** I used to play dragons with those two.

**Lyra:** Why don't you anymore?

*Eugene folds his arms and tries to look mature.*

**Eugene:** I'm too old for that.

*He watches the fox siblings playing for a moment, his expression softening.*

**Eugene:** Besides, they never let me be the Night Fury.

*Eugene folds his arms a little tighter and looks away. As Lyra leaves, Eugene returns to watching the siblings play, quietly muttering something about webs.*

### I — Buck the Deer

Buck is Lyra's longtime swordsmanship and combat instructor: experienced, patient, encouraging and proud of her personal growth. He teaches patience, discipline, preparedness and teamwork, acknowledges that he still has things to learn, and encourages her independence. His role complements Elder Whiskerpaw's moral guidance, magical knowledge and adventuring wisdom.

Physically blocks woodland exit until the mandatory post-authorization conversation is completed. Mentor authorization changes dialogue only; Buck remains stationary and the exit remains blocked until Lyra speaks with him. Persist the cleared state across saves.

Before mentor visit:

*Buck stands tall, watching over the woodland entrance. He smiles as Lyra approaches.*

**Buck:** Good morning, Lyra! Ready for another sword lesson?

**Lyra:** I was thinking about going on a real adventure today!

*Buck chuckles warmly.*

**Buck:** A real adventure, eh? You've certainly come a long way since we started training together.

**Lyra:** So you think I'm ready?

**Buck:** You've been an excellent student, Lyra. But there's more to adventuring than knowing how to swing a sword.

**Buck:** You should speak with Elder Whiskerpaw before wandering into the woods.

**Lyra:** Okay!

*Buck gives Lyra an encouraging nod and remains at his post.*

After mentor visit, before Halo:

**Buck:** Finished helping everyone already?

**Lyra:** Not quite.

*Buck chuckles.*

**Buck:** Remember what I always tell you during our lessons?

**Lyra:** Patience?

**Buck:** Exactly! The woods aren't going anywhere!

*Buck gives Lyra an encouraging smile.*

After Halo, before return:

*Buck notices Halo and lowers his head to get a closer look.*

**Buck:** Oh! Who's your little friend?

**Lyra:** This is Halo! I found her hiding in a bush.

**Halo:** Wibble!

*Buck's expression softens.*

**Buck:** Well, aren't you adorable!

**Buck:** I see you've been making friends instead of practicing your swordsmanship today.

**Lyra:** I'm helping people! Elder Whiskerpaw asked me to.

*Buck smiles approvingly.*

**Buck:** That's time well spent, then.

**Buck:** Have you introduced your new friend to Elder Whiskerpaw?

*Halo flutters with delight.*

After authorization:

*Buck notices Lyra and Halo approaching and smiles proudly.*

**Lyra:** I met Halo while helping out in Willowbrook! We're going to look for someone who needs our help.

**Buck:** An adventure already?

*Buck looks at Lyra's sword.*

**Buck:** Well, I suppose all those sword lessons are finally going to come in handy!

**Lyra:** I'll make you proud, Buck!

*Buck smiles warmly.*

**Buck:** You already have, Lyra.

*Lyra beams.*

**Buck:** Remember your training. Keep your guard up, watch your opponent, and don't rush into things.

**Lyra:** I will!

**Buck:** Well, have fun, you two, and be careful!

*Buck steps aside, clearing the path into the woodland. He gives the two adventurers an encouraging nod.*

Only now unlock the woodland entrance. Buck remains out of the path permanently, including after saving and reloading.

## Scene 04 — The Mysterious Wibble

Trigger: interact with rustling bush after Hazel's tip.

**Lyra:** Hello? Is someone in there?

**???:** Wibble!

**Lyra:** It's okay. You can come out.

*A small Flying Wibble cautiously emerges on the west side of the bush.*

**Lyra:** Oh! Aren't you adorable? And look at that little halo!

**???:** Wibble!

*Lyra kneels.*

**Lyra:** How about I call you Halo?

*Halo bounces happily and flutters its wings.*

**Lyra:** Halo it is!

**Halo:** Wibble!

**Lyra:** Are you lost?

*Halo wibbles softly.*

**Lyra:** Come on, Halo. Let's go see Elder Whiskerpaw. Maybe he can help.

*Halo moves beside Lyra.*

**Notification:** Halo is coming with you!

Player control resumes; Halo follows; bush stops rustling; objective return to Whiskerpaw. Party notification and following begin here; existing chapter specification places combat activation at mandatory mentor return. No battles occur in village. Verify visible halo cue against approved art.

## Scene 05 — A Most Unusual Companion

*Lyra enters Whiskerpaw's house excitedly, with Halo following close behind.*

**Lyra:** Elder Whiskerpaw! Look who I found!

*Whiskerpaw looks down at Halo with curiosity.*

**Whiskerpaw:** Well, well! What have we here?

**Halo:** Wibble!

*Whiskerpaw leans forward to examine Halo. His eyes widen in recognition.*

**Whiskerpaw:** A Flying Wibble! My goodness. I haven't seen one of your kind in many years.

**Lyra:** This is Halo! I found Halo hiding in a bush.

*Whiskerpaw strokes his chin.*

**Whiskerpaw:** How curious. Flying Wibbles rarely venture this close to our village.

**Lyra:** I think Halo is lost.

*Halo flutters anxiously.*

**Whiskerpaw:** Is something troubling you, little one?

*Halo bounces toward the door, then turns back expectantly.*

**Lyra:** Do you want us to go somewhere?

**Halo:** Wibble!

*Lyra kneels beside Halo.*

**Lyra:** Is there someone else out there?

*Halo bounces excitedly.*

**Lyra:** Someone who needs help?

**Halo:** Wibble!

*Halo flutters urgently. Whiskerpaw watches the exchange thoughtfully.*

**Whiskerpaw:** Hmm. Perhaps Halo came to Willowbrook looking for help.

*Lyra stands up with a determined expression.*

**Lyra:** Then we have to help!

*Whiskerpaw smiles at Lyra's determination.*

**Whiskerpaw:** I know someone who might be able to help. A bat named Gaunt.

**Lyra:** Who's Gaunt?

**Whiskerpaw:** He lives in a cave beyond the woodland trail. He's a rather grumpy fellow, but he knows those woods better than anyone.

**Lyra:** Do you think he'll help us?

**Whiskerpaw:** Well, he doesn't particularly like visitors. Or conversations. Or mornings.

*Whiskerpaw strokes his chin.*

**Whiskerpaw:** Come to think of it, I'm not entirely sure what he does like.

**Lyra:** Maybe he likes Flying Wibbles!

**Halo:** Wibble!

*Whiskerpaw chuckles.*

**Whiskerpaw:** Perhaps!

*His expression gradually becomes more serious.*

**Whiskerpaw:** But you must be careful, Lyra. I've heard troubling reports from the woods lately. Some of the creatures have been behaving rather strangely.

*Lyra looks down at Halo and smiles reassuringly.*

**Lyra:** Don't worry. Halo and I will look after each other!

*Halo moves closer to Lyra.*

**Halo:** Wibble!

### Heartstone (mandatory)

*Whiskerpaw walks over to a nearby shelf and retrieves a small, gently glowing stone.*

**Whiskerpaw:** Before you go, Lyra, I have something for you.

*He holds out the stone. Lyra's eyes widen.*

**Lyra:** Ooh! What's that?

**Whiskerpaw:** It's called a Heartstone. It will give you a little extra strength for your journey.

*Lyra carefully accepts the Heartstone with both hands.*

*The stone glows brighter, then dissolves into tiny particles of light that surround Lyra before fading.*

*Lyra looks at her hands in amazement.*

**Lyra:** Wow! I feel stronger already!

*Whiskerpaw smiles knowingly.*

**Whiskerpaw:** I thought you might.

*Halo bounces happily beside Lyra.*

**Halo:** Wibble!

**Notification:** Heartstone received! Lyra's maximum HP increased by 5.

**Notification:** Halo has joined your party!

*Whiskerpaw gives Lyra a moment to admire her newfound strength before continuing.*

Permanent Lyra HP upgrade; guaranteed once, regardless of tutorial choice.

### Optional tutorial

*Whiskerpaw looks at the two young adventurers.*

**Whiskerpaw:** Now, would you like me to explain some of the basics of adventuring?

Choices: “Yes, please!” / “I think I'm ready!”

Yes:
*Whiskerpaw smiles and settles comfortably into his chair.*

**Whiskerpaw:** Wonderful! Let's start with the basics.

Play A–E below.

No:
*Whiskerpaw gives an understanding nod.*

**Whiskerpaw:** Very well. If you ever need some advice, you know where to find me.

Both lead to farewell.

#### A — Experience
**Whiskerpaw:** You can train by battling monsters in the woods. Knocking them out earns experience. Once you've gained enough experience, you'll reach a new level.

**Lyra:** And I'll get stronger?

*Whiskerpaw nods.*

**Whiskerpaw:** Precisely! You'll become stronger, tougher, and faster. You may even learn new Abilities.

*Lyra looks down at Halo.*

**Lyra:** And Halo will get stronger too?

**Whiskerpaw:** Of course! You're adventuring together, after all.

*Halo bounces proudly.*

**Halo:** Wibble!

#### B — HP and MP
**Whiskerpaw:** There are two things you'll want to keep a close eye on: your HP and MP.

**Lyra:** What are those?

**Whiskerpaw:** HP represents your health. If it reaches zero, you'll be unable to continue fighting.

*Lyra's ears droop slightly.*

**Lyra:** That doesn't sound good.

**Whiskerpaw:** MP represents your magical energy. You'll use it whenever you perform an ability.

*Lyra pauses thoughtfully.*

**Lyra:** So I shouldn't use all my MP at once?

*Whiskerpaw smiles approvingly.*

**Whiskerpaw:** Very wise, Lyra.

#### C — Attacks and Abilities

**Whiskerpaw:** An ordinary Attack doesn't require any MP. Abilities, however, can do remarkable things.

**Lyra:** Buck has been teaching me some sword techniques!

*Whiskerpaw nods approvingly.*

**Whiskerpaw:** You're fortunate to have such a good instructor. And don't forget the magic we've been practicing together.

**Lyra:** I wonder what other abilities I'll learn!

**Whiskerpaw:** Some deal powerful blows, while others can restore health. Each adventurer has their own unique Abilities.

*Whiskerpaw smiles nostalgically.*

**Whiskerpaw:** I learned some of my finest spells during my own adventures, and others from the pages of old books. Never underestimate the value of either, Lyra.

*Halo gives a flutter.*

**Whiskerpaw:** Flying Wibbles with halos are particularly gifted at healing.

*Lyra turns toward Halo with an excited smile.*

**Lyra:** Really? That's amazing, Halo!

*Halo puffs up proudly.*

**Halo:** Wibble!

#### D — Recovery
**Whiskerpaw:** Even the greatest adventurers need to rest sometimes. Keep an eye out for magical springs in the wilderness.

**Lyra:** Magical springs?

**Whiskerpaw:** Their waters can restore your strength. And remember, you can always return home to rest.

*Lyra becomes momentarily distracted.*

**Lyra:** I wonder what Dad's making for dinner...

**Whiskerpaw:** I heard he makes waffles with quinoa in them. Sounds delicious!

**Whiskerpaw:** If a spring restores you, it becomes your resting place. If you both fall in battle, you’ll wake at your resting place fully recovered. You keep your experience and treasures.

**Whiskerpaw:** If the springs are dry, you can still make it back to your bed.

#### E — Saving
**Whiskerpaw:** One last thing. Remember to save your adventure from time to time.

*Lyra tilts her head.*

**Lyra:** Save my adventure?

*Whiskerpaw smiles knowingly.*

**Whiskerpaw:** Trust me. You'll thank me later.

### Farewell
*Whiskerpaw rises from his chair and looks warmly at Lyra and Halo.*

**Whiskerpaw:** Good luck, you two. Look after each other!

*Lyra looks down at Halo. The two exchange enthusiastic nods.*

**Lyra:** We will!

**Halo:** Wibble!

*Whiskerpaw smiles proudly as the two prepare to embark on their first adventure together.*

Player control resumes. Advance Buck's dialogue, but keep the woodland exit blocked until Lyra speaks with Buck and he steps aside. Objective **Investigate the woods with Halo.** Player may remain in village, return home or revisit mentor.

### Repeat mentor interaction (before chapter completion)
Choices: “Remind me about adventuring.” / “Just saying hello!”

First repeats tutorial A–E; second:

**Whiskerpaw:** Good to see you, Lyra! How's our little adventurer doing?

*Halo bounces happily.*

**Halo:** Wibble!

No gameplay consequences for skipping; no duplicate Heartstone.

## Approved narrative presentation

The redesigned preview uses the [Playthrough 2 Phase 1 dialogue revisions](../playtest2-phase1-implementation.md#dialogue-and-signs) for Thimble, Heather, Moss, the Trail Keeper, and Grayson. A saved pre-tutorial hat answer is sufficient to unlock Thimble’s follow-up. The original Willowbrook exchange uses “Are you sure?” when Heather repeats the question. and implementation requirements

Spoken dialogue uses regular text. Narrative actions, expressions and meaningful pauses appear in italics in the dialogue box, in chronological order; action-only pages are allowed. Retain narrative text even when matching sprite animations exist. Do not display technical triggers, conditions, control instructions or implementation notes as narrative. Apply throughout the game, including [scripted battle dialogue](../battle-interface.md#defeat-and-scripted-battles). Preserve understated comedic timing, including no reaction after the quinoa waffle line. Reuse character mannerisms where appropriate (Mom straightens cape, Dad scritches, Lyra head tilts and drooping ears, Whiskerpaw chin strokes and warm chuckles).

Permanent stat enhancement animation: present item to recipient; increase glow; dissolve into light particles surrounding recipient; fade particles; short celebratory cue; notification of permanent increase. Reuse for HP, MP, ATK, DEF and SPD items across tiers and recipients. Heartstone is first use. Exact artwork, duration and particle colors remain undecided.

## Willowbrook implementation notes

The seven dialogue revisions approved December 9, 2026 establish Buck as Lyra's longtime combat instructor. See the [portrait and expression guide](chapter-1-portraits.md) for production presentation and assignments.

Scenes 01–05 display spoken lines in regular text and narrative-only pages in italics. Technical directions are represented by the appropriate game behavior without appearing in the dialogue box. Hazel’s optional opening exchange leaves the bush inactive. Dagur and Heather share the dragon exchange, and repeated No choices include Heather straightening before she tilts and asks again. The existing sprites supply simple gestures, while narration carries expressions and detailed actions.

Whiskerpaw’s farewell completes mentor authorization. Buck keeps the entrance blocked until the player completes his own farewell, and his cleared position persists. The Heartstone uses the reusable permanent stat enhancement presentation with a small Canvas stone, fading light particles and a synthesized cue. Existing artwork and sprite sheets supply the scene. Final enhancement-item artwork remains an artwork task.

## Later scenes — provisional drafts retained

### Historical confrontation draft

Superseded by the [production confrontation](../../src/data/chapter-finale.js). The captive is unnamed before Lyra names Angel during the rescue.

*Halo trembles at the sight of the captive Flying Wibble.*

**Lyra:** Another one? Halo, do you know this little one?

**Halo:** Wibble! Wibble!

**Gaunt:** Stay back! This little creature is mine!

**Lyra:** Don't worry, little Angel. We're going to get you out of there.

*Angel lets out a faint wibble.*

**Gaunt:** You'll have to get through me first!

*The battle begins.*

Draft presentation: identify the captive as Angel in the battle interface from this point onward. Gaunt's lines may need refinement to reflect his established pain, confusion and fear of losing Angel's relief, rather than deliberate cruelty.

### Rescue and naming

After Gaunt is cleansed, releases the captive and gives the approved explanation below:

**Lyra:** You're safe now. Look! You have a halo, just like your friend. How about I call you Angel?

*Angel gives a little wibble and nestles beside Halo.*

*Halo spins in the air, wings fluttering. A burst of delighted wibbles fills the cavern.*

Angel joins the playable party and remains through Chapter 1, including after completion. The report, homecoming and bedtime scripts below govern the ending.

## Approved post-Gaunt scripts

[Issue #82](https://github.com/iramler/paw-quest/issues/82) supplies the following pages. Each paragraph is its own manually advanced page. Gaunt’s explanation occurs after purification and before naming Angel. Once the rescue sequence has completed, the earlier remorse pages can be revisited by speaking to Gaunt. No NPC initiates dialogue by entering Willowbrook.

### Gaunt’s initial apology

**Gaunt:** What happened? Everything feels like a terrible dream.

**Gaunt:** I'm sorry I frightened you. You're free to go.

### Gaunt’s explanation
**Gaunt:** I'm not as young as I used to be. Hunting has become harder, and my wings tire more quickly.

**Gaunt:** I wished I could be as strong as I was in my younger days.

*Gaunt looks down at the ground.*

**Gaunt:** Then something changed. I felt stronger, but I was also angrier... angrier than I'd ever been before.

**Gaunt:** That little creature... I could feel its magic. Somehow, I thought it would make me even stronger.

*Gaunt lowers his head.*

**Gaunt:** What a foolish old bat I've become. I'm truly sorry.

### First report to Elder Whiskerpaw

**Elder Whiskerpaw:** Ah, Lyra! Welcome back! Were you able to find Gaunt?

**Lyra:** We were! But something was terribly wrong with him.

*Whiskerpaw tilts his head.*

**Elder Whiskerpaw:** Oh? What happened?

**Lyra:** He was keeping this little Flying Wibble in his cave. He said its magic was the only thing that made his pain go away.

**Elder Whiskerpaw:** His pain...? Was he injured?

**Lyra:** I don't think so. There was a strange shadow surrounding him.

**Lyra:** He was trying to force Angel to heal him. When Angel couldn't heal him anymore, he became even angrier!

*Whiskerpaw's expression grows serious.*

**Elder Whiskerpaw:** A shadow...?

*Whiskerpaw pauses for a moment.*

**Elder Whiskerpaw:** Tell me, Lyra. How did you manage to rescue the little one?

**Lyra:** We fought Gaunt, but even after we defeated him, the shadow wouldn't let him go.

**Elder Whiskerpaw:** Even after his defeat...

*Whiskerpaw strokes his chin.*

**Elder Whiskerpaw:** What happened next?

**Lyra:** Something amazing! Halo's magic flowed into my sword, and it began to glow!

*Halo gives an enthusiastic wibble.*

**Lyra:** We struck Gaunt with it, and the shadow disappeared!

**Elder Whiskerpaw:** Your sword and Halo's magic... working together?

**Lyra:** Yes! We call it Radiant Blade!

**Elder Whiskerpaw:** Radiant Blade... A fitting name indeed.

*Whiskerpaw looks thoughtfully at Halo.*

**Elder Whiskerpaw:** And how was Gaunt afterward?

**Lyra:** Much better! He told us that he was getting older and wished he could be as strong as he used to be.

**Elder Whiskerpaw:** Ah, a feeling I know rather well.

**Lyra:** Somehow, he became stronger, but it also made him angry. He seemed really sorry about everything he'd done.

*Whiskerpaw grows quiet.*

**Elder Whiskerpaw:** I see...

*For a moment, Whiskerpaw seems lost in thought.*

**Elder Whiskerpaw:** This reminds me of something I encountered many years ago. I had hoped never to see it again.

**Lyra:** What was it?

**Elder Whiskerpaw:** I'm not certain yet, Lyra. I'll need some time to think.

*Angel gives a little wibble. Whiskerpaw smiles and turns toward the two Flying Wibbles.*

**Elder Whiskerpaw:** But where are my manners? I haven't even asked our new friend's name!

**Lyra:** This is Angel!

*Halo and Angel flutter happily around one another.*

**Elder Whiskerpaw:** Well, Angel, welcome to Willowbrook. I suspect you're in very good company.

*Angel nestles beside Halo.*

**Elder Whiskerpaw:** You've all done wonderfully today. I'm very proud of you.

**Lyra:** Thank you!

**Elder Whiskerpaw:** Now, go home and get some rest, Lyra. Come see me in the morning. We have much to discuss.

*Halo gives a sleepy little wibble.*

**Elder Whiskerpaw:** It seems Halo agrees!

*Whiskerpaw chuckles warmly.*

**Lyra:** Goodnight, Elder Whiskerpaw!

### Whiskerpaw after the report

**Elder Whiskerpaw:** You've earned yourself a good night's rest, Lyra. Go on home now. We'll talk more in the morning.

### Before the Elder report, after Angel joins

Optional interaction with either parent.

**Mom:** Welcome home, sweetheart! Oh, you've made another friend!

**Lyra:** I have so much to tell you! But I need to speak with Elder Whiskerpaw first.

**Mom:** Of course, sweetheart. We'll be here when you're ready.

**Dad:** And so will the waffles!

### Homecoming with either parent

**Mom:** Lyra! You're home!

*Mom pulls Lyra into a hug before straightening her cape.*

**Dad:** And welcome home to you too, Hilo!

**Lyra:** Halo, Dad.

**Dad:** That's what I said. Hilo.

*Lyra rolls her eyes.*

**Mom:** So, how was your adventure?

**Lyra:** Halo and I went into the woods. We helped a bat named Gaunt and rescued another little creature just like Halo!

**Dad:** Another one? What did you name that one?

**Lyra:** Angel.

**Dad:** Well, I'm glad you and Hilo were able to help Angle.

**Lyra:** Daaaaad!

*Halo gives a cheerful wibble.*

**Mom:** I'm proud of both of you. Helping others isn't always easy, especially when they're frightened or hurting.

**Dad:** You must have worked up quite an appetite. Waffles?

**Lyra:** I think I just want to go to bed.

**Mom:** Of course, sweetheart. You've had a big day.

**Dad:** Goodnight, Lyra. Goodnight, Hilo.

**Lyra:** HALO!

*Dad grins.*

### Parents after homecoming

**Mom:** You've had quite a day, sweetheart. Why don't you get some rest? Your adventures can wait until tomorrow.

**Dad:** Sleep well, Lyra! You too, Hilo and Angle!

**Lyra:** Dad!

*Dad grins.*

### Bedtime

*Lyra climbs into bed and lets out a long, tired sigh.*

**Lyra:** That was quite an adventure, wasn't it, Halo?

*Halo gives a sleepy little wibble.*

**Lyra:** I'm really glad I found you.

*Halo nestles beside Lyra. Angel flutters over and settles beside Halo.*

**Lyra:** Goodnight, Halo. Goodnight, Angel.

*Two quiet wibbles fill the room.*

*Before long, all three are fast asleep.*

Transition to the completion card after the final narration is advanced.

Chapter 1 Complete

Once the report and homecoming are complete, the bed offers **Rest and recover**, **Go to sleep — End Chapter 1**, and **Cancel**. Ordinary rest is the existing recovery interaction. Choosing to sleep asks, “Are you ready to end Chapter 1? You can continue exploring after completing the chapter.” The player chooses **Yes** or **No**. Yes plays the bedtime scene and saves completion. No or Back returns control without advancing the story. The bed then returns to its ordinary recovery interaction.

### Willowbrook after purification

These optional interactions persist after chapter completion. Buck has a separate post-report state. Dock retains the earlier dialogue. Dagur and Heather’s No branch returns to the same choice every time.

#### Hazel

**Hazel:** Oh, hello, Lyra! How's your little friend doing?

*Hazel notices Angel.*

**Hazel:** Goodness! There are two of them now!

**Lyra:** This is Angel! Halo and I found Angel in a cave deep in the woods.

*Halo and Angel give cheerful wibbles.*

**Hazel:** Well, isn't that lovely! To think it all started with a little noise in that bush.

*Hazel glances toward the bush.*

**Hazel:** I suppose I'd better keep an ear out for any more wibbles!

#### Buck — before report

*Buck smiles as he sees Lyra returning from the woodland trail.*

**Buck:** Welcome back, you two!

*Buck notices Angel and lowers his head for a closer look.*

**Buck:** Oh! Make that you three!

**Lyra:** This is Angel! Halo and I rescued Angel from a cave deep in the woods.

**Buck:** Rescued? Sounds like you've had quite an adventure!

**Lyra:** We sure have! You should have seen us fight!

*Buck chuckles warmly.*

**Buck:** I take it those sword lessons came in handy?

**Lyra:** They sure did! But I couldn't have done it without Halo.

*Halo gives a cheerful wibble.*

*Buck looks proudly at his young student.*

**Buck:** Knowing how to fight is important, Lyra. Knowing you don't have to fight alone is just as important.

*Lyra smiles at Halo.*

**Buck:** Well, I'm glad you're all back safe and sound. Elder Whiskerpaw will be happy to see you.

*Buck gives the three adventurers an approving nod.*

After report:

*Buck smiles as he looks at Lyra and her companions.*

**Buck:** Quite the little adventuring party you've got there, Lyra!

**Buck:** It seems my student is becoming quite the adventurer.

**Lyra:** I still have a lot to learn!

*Buck chuckles warmly.*

**Buck:** So do I, Lyra. So do I.

**Buck:** Remember to look after each other out there.

*Buck gives the party an encouraging nod.*

#### Thimble

*Thimble proudly adjusts her oversized hat.*

**Thimble:** Welcome back, Lyra! Do you notice anything different about me?

*Lyra looks at Thimble.*

**Lyra:** Did you get a new hat?

**Thimble:** No! I've been standing on my tiptoes all afternoon.

**Lyra:** Doesn't that make your feet tired?

*Thimble lowers herself onto her heels.*

**Thimble:** Terribly. Being tall is exhausting.

*Thimble sighs and adjusts her hat.*

#### Velma

*Velma looks around, seemingly searching for something.*

**Lyra:** Have you lost your glasses again?

**Velma:** Oh, no! I've learned my lesson. I haven't taken them off all day.

**Lyra:** What are you looking for, then?

**Velma:** My book. I was reading it just a moment ago. Its disappearance is quite a mystery!

*Lyra points toward the book tucked under Velma's arm.*

**Velma:** Oh! There it is!

**Lyra:** Mystery solved!

**Velma:** You're quite the detective, Lyra!

*Velma happily resumes reading her book.*

#### Moss

*Moss carefully counts the flowers in the flower bed.*

**Moss:** One, two, three, four.

**Lyra:** You've got it!

**Moss:** I've been practicing!

*Moss notices Halo and Angel.*

**Moss:** Oh! You have three little friends now!

**Lyra:** Two, Moss.

*Moss looks at Halo, then Angel.*

**Moss:** Oh, dear. I suppose I need more practice.

*Moss returns to counting the flowers.*

#### Dagur and Heather

*Dagur and Heather are flapping their arms and making wibbling noises.*

**Dagur:** WIBBLE!

**Heather:** WIBBLE WIBBLE!

**Lyra:** What are you two doing?

**Heather:** We're pretending to be Flying Wibbles!

**Dagur:** We're learning their language.

**Heather:** I think I'm getting pretty good at it!

*Heather approaches Halo.*

**Heather:** Wibble wibble wibble?

*Halo tilts slightly to one side.*

**Halo:** Wibble?

**Heather:** See? Halo understood me!

**Dagur:** Lyra, do you think we can speak Wibble?

Choice Yes/No.

No branch:

*Heather looks determined.*

**Heather:** WIBBLE WIBBLE WIBBLE!

**Heather:** How about now?

Return to Yes/No indefinitely; no automatic Yes.

Yes branch:

**Dagur:** I knew it!

**Heather:** We're practically experts!

*The siblings run off, wibbling excitedly at one another.*

*Lyra looks at Halo.*

**Lyra:** Did you understand any of that?

*Halo slowly shakes from side to side.*

*Lyra giggles.*

Preserve existing dialogue input gating and cancellation conventions; test repeated No and eventual Yes.

#### Eugene

*Eugene watches Dagur and Heather running around the well.*

**Eugene:** They've been making those ridiculous noises all afternoon.

**Lyra:** They're pretending to be Flying Wibbles!

**Eugene:** I know. They asked me to join them.

**Lyra:** Why didn't you?

**Eugene:** I'm much too mature for that sort of thing.

*Halo gives a cheerful wibble.*

*Eugene glances around to make sure nobody is watching.*

**Eugene:** Wibble.

*Halo wibbles back.*

**Eugene:** Don't tell those two.

*Lyra giggles.*

#### Dock

Unchanged.

### Woodland follow-up

Trail Keeper after the Elder report, including after Chapter 1 completion.

**Trail Keeper:** It's reassuring to know Elder Whiskerpaw is looking into what's happening.

**Trail Keeper:** Until we know more, be careful out there.

Rabbit Lookout after winning the guarded boar encounter, including before collecting the reward.

**Rabbit Lookout:** You managed to get past that boar? You're braver than I am!

*The rabbit looks toward the clearing.*

**Rabbit Lookout:** I wonder what made it so grumpy in the first place.

## Defeat recovery

[Issue #83](https://github.com/iramler/paw-quest/issues/83) approves the following first and later sequences. Gaunt’s encounter-specific action prefaces the sequence. See [checkpoint behavior](../exploration-and-saving.md).

### First total party knockout

*The last adventurer falls, and the world slowly fades into darkness.*

*A faint wibble echoes through the darkness.*

*A warm, golden light begins to glow.*

After the golden-light page is advanced, transition to the resting place.

*Lyra slowly opens her eyes.*

**Lyra:** Huh? How did we get back here?

*Halo floats nearby, looking just as puzzled as Lyra.*

**Lyra:** Was that you, Halo?

*Halo gives a curious little wibble.*

*The party has fully recovered.*

### Subsequent total party knockouts

*A faint wibble echoes through the darkness.*

*A warm, golden light surrounds the fallen adventurers.*

After the golden-light page is advanced, transition to the resting place.

*The party has fully recovered.*

### Redesigned edition playthrough updates

Whiskerpaw walks to his chair when the player accepts the first adventuring lesson. Declining the lesson uses the shorter standing farewell. Buck offers optional sparring within the existing conversation that clears the east gate. His original directions and the step-aside cue follow the bout or the choice to continue without practicing. The [Phase 2 implementation report](../playtest2-phase2-implementation.md) records the additional lines and staging.
