# Brookside Trail — approved interactions
December 10, 2026. Design only.

## Reflection scene
Optional one-time waterside scene, with actual character movement and visible reflections where feasible. No mechanical reward.

*Halo floats out over the gently flowing water and notices a reflection.*

**Halo:** Wibble?

*Lyra approaches the bank.*

**Lyra:** Oh! That's your reflection, Halo.

*Halo tilts from side to side, watching the reflection follow.*

*Lyra leans over the water beside Halo.*

**Lyra:** See? That's me, and that's you!

*Halo gives a happy little wibble before looking farther downstream.*

*Halo's wings droop slightly.*

**Halo:** Wibble...

**Lyra:** You're worried about your friend, aren't you?

*Halo looks toward Lyra.*

**Lyra:** Come on. We'll keep looking together.

*Halo floats back beside Lyra.*

## Fallen tree
Blocks a potential shortcut, not a required route. Script Halo rising above trunk, crossing, and returning, with ground shadow communicating elevation. No reward.

*Lyra examines the fallen tree.*

**Lyra:** Hmm. Looks like we'll have to go around.

*Halo rises into the air and flies over the trunk.*

**Halo:** Wibble!

**Lyra:** Hey! That's not fair!

*Halo floats back beside Lyra.*

**Lyra:** At least you won't have any trouble keeping up with me!

*Lyra continues around the fallen tree with Halo.*

Repeat: *Moss and tiny mushrooms cover the fallen tree.*

Stepping stones: purely navigational, walkable tiles, no timed jumps or dialogue.

## Mary
Female chipmunk using existing generic sprite, no dedicated portrait. Practical, observant, resourceful medicinal herb gatherer. Remains in Brookside after purification and chapter completion.

### First pre-rescue interaction
*Mary is examining some plants near the brook.*

**Mary:** Oh, hello there! I wasn't expecting to see anyone else out here today.

**Lyra:** Hi! I'm Lyra, and this is Halo. We're looking for a missing Flying Wibble. Have you seen one?

**Mary:** I'm afraid not. I'll keep an eye out, though.

**Lyra:** What are you gathering?

**Mary:** Medicinal herbs, mostly. Although I haven't been able to visit some of my usual gathering spots lately.

If Lyra has spoken with Trail Keeper about unusual monsters (also proposed for equivalent knowledge from Grayson or rangers):

**Lyra:** Because of the monsters?

**Mary:** Exactly. They're turning up in places where I've never seen them before.

Otherwise:

**Lyra:** Why not?

**Mary:** The monsters have been unusually aggressive. They're turning up in places where I've never seen them before.

Both branches:

**Mary:** I even found a Spiritstone in a clearing nearby, but there's a particularly nasty monster lurking around it.

**Lyra:** A Spiritstone?

**Mary:** It's a rare magical stone that strengthens one's magical reserves.

*Lyra looks at Halo.*

**Lyra:** That could be useful for you, Halo!

**Halo:** Wibble!

**Mary:** Just be careful if you decide to go that way. That monster looks a good deal stronger than the others around here. Make sure you're both ready before taking it on.

**Lyra:** Thanks for the warning!

### Repeat before miniboss defeated
**Mary:** If you're looking for that Spiritstone, remember to be careful. That monster is considerably stronger than most of the others around here.

**Mary:** There's no shame in coming back when you're better prepared.

### After obtaining Spiritstone, before rescue
**Mary:** Oh, hello again! Did you decide to look for that Spiritstone?

**Lyra:** We did! Halo's magic is even stronger now.

**Halo:** Wibble!

**Mary:** And you managed to defeat that monster?

**Lyra:** We make a pretty good team!

*Mary smiles.*

**Mary:** So I see! I'm glad you're looking after each other.

**Mary:** I hope that little bit of extra magic helps you find your missing friend.

### After purification
*Mary looks toward the brook.*

**Mary:** It's been a little more peaceful around here lately. The monsters are still troublesome, but I'm beginning to visit some of my usual gathering spots again.

*Mary notices Angel.*

**Mary:** Oh! Is that the little friend you were looking for?

**Lyra:** It is! This is Angel.

**Angel:** Wibble!

**Mary:** I'm glad you found each other.

*Mary smiles.*

**Mary:** Hopefully things will keep getting better around here.

If Spiritstone uncollected and miniboss still undefeated:

**Mary:** By the way, that Spiritstone is still in the clearing nearby. Unfortunately, so is that troublesome monster.

**Lyra:** Thanks for reminding me!

**Mary:** You're welcome, dear. Just be careful.

Miniboss remains full strength after purification; reduced aggression affects regular encounter frequency, not individual stats. Temporary Shadow-Touched Boar, eventual mechanically identical replacement. Spiritstone +2 maximum MP Halo, no extra NPC reward.

## Approved additional conditional states

### Miniboss defeated, Spiritstone uncollected (before rescue)

**Mary:** I see that troublesome monster is gone. Was that your doing?

**Lyra:** It was!

**Mary:** Well done, both of you! Don't forget to take that Spiritstone. I'm sure it'll come in handy.

Defeating the miniboss and collecting the stone are separate actions. Stone remains visible until collected; use the existing Heartstone-style magical absorption animation.

### First meeting after collecting Spiritstone (before rescue)

Use the standard first conversation through the conditional exchange about monster behavior, then replace the remaining lines with:

**Mary:** There was even a particularly nasty monster near a Spiritstone I discovered in a clearing nearby.

**Lyra:** Oh! We defeated that monster! Halo absorbed the Spiritstone.

**Mary:** Did you really? Well done, both of you!

**Lyra:** We make a pretty good team!

*Mary smiles.*

**Mary:** So I see! I hope that little bit of extra magic helps you find your missing friend.

### First meeting after purification

*Mary is gathering medicinal herbs near the brook.*

**Mary:** Oh, hello there! My goodness, what unusual little companions you have!

**Lyra:** Hi! I'm Lyra, and these are my friends, Halo and Angel. They're Flying Wibbles!

*Halo and Angel give cheerful wibbles.*

**Mary:** Flying Wibbles! I've never seen one before.

**Lyra:** What are you gathering?

**Mary:** Medicinal herbs, mostly. The monsters have been unusually aggressive lately, but things seem to be getting a little better.

**Lyra:** That's good to hear!

**Mary:** Indeed. It's nice to be able to enjoy the woodland again, even if I still need to be careful.

Branch by Spiritstone status: undefeated miniboss — introduce Spiritstone and warn about stronger monster; defeated miniboss but stone uncollected — introduce stone and encourage collection; collected — no additional discussion. Do not assume Mary knows about rescue or previously introduced the stone. Exact branch wording is not yet approved.

### Repeat after purification (persists after chapter completion)

**Mary:** It's nice to see the woodland becoming a little more peaceful again. I hope it lasts.

If miniboss undefeated:

**Mary:** Remember to be careful around that clearing. That monster is still there.

If miniboss defeated and stone uncollected:

**Mary:** Don't forget about the Spiritstone in that clearing. It should be safe to collect now.

If Spiritstone collected: no additional dialogue.

## Outstanding edge cases
First meeting before rescue after defeating miniboss but before collecting stone should combine appropriate introduction and reminder without assuming prior conversation. First reunion after purification with miniboss defeated but stone uncollected should use safe-to-collect reminder rather than monster warning. Exact wording for these combinations, repeat pre-rescue after collection, and first environmental inspections after rescue or changed party composition remains pending. Persist first-scene and NPC interaction flags. Friendship scenes must balance brief playfulness with the rescue mission; show actions where feasible. No runtime changes.


## Approved Spiritstone discovery scene

Available after the visible optional miniboss is defeated. Collecting the stone is a separate interaction, once only. Preserve availability after Gaunt's purification.

*Lyra examines the gently glowing stone.*

If Lyra has learned about Spiritstones from Mary:

**Lyra:** This must be the Spiritstone Mary told us about!

Otherwise:

**Lyra:** This looks like one of those magical stones Elder Whiskerpaw told me about!

Both branches:

*Halo floats closer to the stone, examining it curiously.*

**Lyra:** You seem interested in this one, Halo. Go ahead!

*Halo approaches the stone. It glows brightly before dissolving into tiny particles of light that surround Halo.*

**Halo:** Wibble!

**Notification:** Spiritstone received! Halo's maximum MP increased by 2.

Reuse the Heartstone enhancement animation and celebratory sound with distinct stone color and particle effect (art details pending). Persist stone collection separately from miniboss defeat. Check actual knowledge of Spiritstones, not merely whether Mary was met. Notification introduces stone name and effect to players who have not learned them previously. Halo's interest establishes magical affinity. No runtime changes.
