# Grayson — approved dialogue
December 10, 2026. Redesigned Chapter 1 only.

Grayson is Hazel's husband, a gray rabbit and experienced woodland gatherer. Use the approved existing gray rabbit sprite; no dedicated portrait. Friendly, cautious, and talkative rather than frightened. Lyra already knows him. Place him east of the stream near the Woodland Entrance meadow before Gaunt's purification. After purification relocate him to Willowbrook Village near Hazel regardless of prior interaction. Preserve Hazel's position; Grayson faces Hazel when idle, is independently interactable, and must not block paths. Both remain there after chapter completion. Exact coordinates pending.

## First woodland interaction

**Grayson:** Lyra? What are you doing out here?

**Lyra:** Hi, Grayson! We're looking for a missing Flying Wibble.

*Grayson looks at Halo.*

**Grayson:** A Flying Wibble? Well, that's something you don't see every day!

**Halo:** Wibble!

**Lyra:** Are you heading back to the village?

**Grayson:** I am. I was planning to spend a little longer gathering, but the monsters have been making that rather difficult.

**Grayson:** I've been gathering in these woods for years, and I've never seen them behave quite like this.

**Lyra:** Have you seen another Flying Wibble anywhere?

**Grayson:** I'm afraid not. Have you tried asking the rangers?

If not yet consulted:

**Lyra:** That's where we're headed!

If already consulted:

**Lyra:** We have! They gave us some ideas about where to look.

Both branches:

**Grayson:** Good thinking. Be careful out there, Lyra. I don't want Hazel worrying about both of us!

## Repeat woodland interaction

**Grayson:** I'd better get home. Hazel will be wondering what's taking me so long.

**Grayson:** Good luck finding your little friend, Lyra!

## First village interaction — previously met in woodland

**Grayson:** Lyra! I'm glad to see you made it back safely.

*Grayson notices Angel.*

**Grayson:** And you found your missing friend!

**Lyra:** We did! This is Angel.

**Angel:** Wibble!

**Grayson:** Well, would you look at that! Until today, I'd never seen a Flying Wibble, and now I've met two!

**Lyra:** Are you going back to the woodland soon?

**Grayson:** I think I'll take a few days off from gathering. Besides, Hazel says I've been spending too much time out there anyway.

*Grayson smiles.*

**Grayson:** Between you and me, I've missed her cooking.

## First village interaction — not previously met in woodland

**Grayson:** Hello, Lyra! My goodness, what have you got there?

**Lyra:** These are my new friends, Halo and Angel. They're Flying Wibbles!

*Halo and Angel happily flutter in place.*

**Grayson:** So that's what Hazel was telling me about! I certainly wasn't expecting to come home to something like this.

**Lyra:** How was your gathering trip?

**Grayson:** Not terribly productive, I'm afraid. The monsters have been unusually aggressive lately, so I decided to come home early.

**Grayson:** I think I'll take a few days off from gathering. Besides, Hazel says I've been spending too much time out there anyway.

*Grayson smiles.*

**Grayson:** Between you and me, I've missed her cooking.

## Repeat village interaction (persists after chapter completion)

**Grayson:** It's good to be home. I think I'll leave the gathering to someone else for a little while.

*Grayson smiles at Hazel.*

**Grayson:** Besides, I'm rather enjoying the company.

## Implementation notes

Persist prior woodland interaction and first village interaction independently. Ranger consultation condition changes only Lyra's one response. Relocation is controlled by purification, not interaction flags. Grayson has not witnessed the improved woodland conditions himself. Hazel's joint conversation is independent of Grayson's own interaction flags; see hazel-dialogue.md. Future party composition changes need appropriate conditional dialogue guards. No runtime changes authorized here.
