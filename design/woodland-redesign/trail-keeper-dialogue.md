# Trail Keeper — approved dialogue
December 10, 2026. Redesigned Chapter 1 only. Retain existing approved sprite; no dedicated dialogue portrait. Ordinary forest NPCs default to no dedicated portraits, including ranger leader unless later importance warrants reconsideration. Trail Keeper interaction is optional; approach west of stream and bridge decks are monster-free, no healing or encounter counter advancement there.

## First interaction
**Trail Keeper:** Hello there! Heading into the woodland?

**Lyra:** We're looking for a missing Flying Wibble. Have you seen one around here?

*The Trail Keeper looks at Halo.*

**Trail Keeper:** Other than this little one? I'm afraid not. I've never seen a Flying Wibble before!

*Halo proudly flutters in place.*

**Lyra:** Elder Whiskerpaw thought the rangers might be able to help us. Do you know where we can find them?

**Trail Keeper:** Of course! Follow the main trail across the bridge. There's a sign at the crossroads that'll point you toward their encampment.

**Trail Keeper:** Be careful, though. The monsters have been unusually aggressive lately. Even the little Wibbles have been causing trouble!

*Halo tilts slightly to one side.*

**Trail Keeper:** Oh! Not you, little one.

**Halo:** Wibble!

**Lyra:** Thanks for the directions!

**Trail Keeper:** Good luck finding your friend!

## Repeat before ranger consultation
**Trail Keeper:** Follow the main trail across the bridge. The sign at the crossroads will point you toward the ranger encampment.

**Trail Keeper:** I hope you find your missing friend!

## After ranger consultation
**Trail Keeper:** Did the rangers have any luck helping you?

**Lyra:** They gave us some ideas about where to look. We're going farther into the woodland.

**Trail Keeper:** Then I wish you both the best of luck. The trails get a little rougher deeper in the woods.

**Trail Keeper:** Keep an eye out for berry bushes along the way. A tasty snack always makes a long journey a little more enjoyable!

**Halo:** Wibble!

*Lyra smiles at Halo.*

## First interaction after Gaunt's purification
*The Trail Keeper looks across the stream.*

**Trail Keeper:** The monsters don't seem quite as aggressive as they were before. Still plenty of trouble out there, but things are looking a little better.

**Trail Keeper:** Even the woodland seems a little brighter.

**Lyra:** I noticed that too!

*The Trail Keeper notices Angel.*

**Trail Keeper:** Oh! Is that the Flying Wibble you were looking for?

**Lyra:** It is! This is Angel.

**Angel:** Wibble!

**Trail Keeper:** Well, aren't you a lucky little Wibble to have such good friends!

*Halo happily flutters beside Angel.*

**Trail Keeper:** I'm glad your adventure turned out well. Safe travels back to the village!

## Repeat after purification
**Trail Keeper:** The woodland is looking a little brighter these days. Hopefully things will continue to improve.

**Trail Keeper:** Still, keep your guard up out there!

## Implementation notes
Exact regular sequences above approved. Persist conversation state. Since the NPC is optional, guard references to prior meetings and Angel's presence; fallback wording for skipped interactions and later party changes requires review. Post-purification state takes precedence. Do not imply normal monster behavior or complete regional cleansing. Lyra's main quest is finding the missing Flying Wibble; corruption is discovered during the search, not her original objective. Audit all redesigned display names, bestiary and dialogue for slime terminology: Green Wibble, Amber Wibble, Flying Wibble; no slimes in player-facing text. Preserve stable internal IDs where appropriate. Formal name Willowbrook Village; natural local dialogue may use 'the village'. No runtime changes to existing playable preview.
