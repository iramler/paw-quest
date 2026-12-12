# Playthrough 2 remediation, Phase 2

Base commit `1551674` (PR #104). All gameplay changes target the redesigned Chapter 1 edition.

| Milestone | Observations | Status |
| --- | --- | --- |
| Character interface | PT2-040–043, PT2-063 | Implemented, browser verification pending |
| Journal | PT2-044 | Implemented, browser verification pending |
| Willowbrook sequences | PT2-025–026, PT2-032–033, PT2-038 | Implemented, browser verification pending |
| Fallen tree | PT2-068–070 | Implemented, browser verification pending |
| Boundary trails | PT2-039 | Implemented, browser verification pending |

Resume at the first incomplete milestone. Review this report and the branch history before editing.

## Character interface

The redesigned edition uses three columns for portrait and expression controls, statistics and progression, and learned abilities. The statistics and abilities columns can scroll independently. On controller, Left and Right change focus and Up and Down scroll a focused overflowing column. Character switching rebuilds the portrait view at Neutral and retains focus on the chosen direction. The overview keeps its overworld icons. Level-up results reuse the approved Happy assets and fall back to an available positive expression or the existing icon. No portrait files changed.

Modified the shared menu and battle results views, gated to the redesigned edition, plus the dialogue portrait resolver and menu styles. The initial portrait resolver regression passed. Browser captures and the complete suite are pending.

## Journal

The redesigned Journal lists the current main objective first, then discovered optional quests and completed entries. Selection displays the status and description. Current instructions reuse the existing quest objective text. Completed entries use the recruitment, ranger consultation, rescue, and homecoming milestones. The optional Spiritstone and Beetle Nest appear after Mary’s introduction or discovery of the nest, respectively. Collecting the Spiritstone or clearing the nest puts the entry in Completed even for saves without discovery flags. Berry harvesting, repeat conversations, and ordinary world inspections remain exploration activities.

| Entry | Copy or source |
| --- | --- |
| Visit Elder Whiskerpaw, Find someone to help, Investigate the rustling bush, Take Halo to Whiskerpaw | Existing Willowbrook objectives |
| Help Halo | You found Halo and returned to Elder Whiskerpaw together. |
| Talk to Buck | Speak with Buck at the east end of Willowbrook Village before leaving for the woodland. |
| Ask the rangers | Existing woodland objective. Completed copy reads “You consulted the rangers about the missing Flying Wibble.” |
| Find the missing Flying Wibble | Existing cave objective. After entering the cave, hearing the cry, or attempting Gaunt, it changes to the corresponding instruction to explore, follow the cry, or return to the chamber. Completed copy reads “You confronted Gaunt and brought the rescued Flying Wibble out of his cave.” |
| Bring Angel home, Report to Whiskerpaw, Talk with your family, Rest after the adventure | Existing finale objectives. Completed descriptions record the corresponding escort, report, family conversation, and Chapter 1 completion. |
| Find the Spiritstone | Mary found a Spiritstone in a clearing off Brookside Trail. Look for it when you’re ready. Completed copy reads “You collected the Spiritstone for Halo.” |
| Clear the Beetle Nest | You found a Beetle Nest in the Rocky Foothills. You can challenge it when you’re ready. Completed copy reads “You cleared the Beetle Nest in the Rocky Foothills.” |

Modified the redesigned menu UI and added a derived Journal model. No Journal-specific fields are saved. Two targeted tests passed, including legacy states without discovery flags.

## Willowbrook sequences

Whiskerpaw walks toward the new wooden chair on the east side of the cottage when the first tutorial is accepted. The ordinary scripted pathfinder avoids the player, Halo, and furniture, trying nearby positions in order. If he has no available route the lesson opens with his spoken introduction. Declining skips the walk and lesson and uses “Whiskerpaw looks warmly at Lyra and Halo.” for the farewell. The tutorial choice and existing completion state prevent replay from old saves, and the new NPC position uses the existing position format. Reduced motion commits the walk without animated steps.

Buck offers one optional spar during the pre-departure conversation. His existing training advice and goodbye remain in order. Practice uses the normal combat controls and Buck’s approved overworld art, with 46 HP, 0 MP, 17 Attack, 12 Defense, and 8 Speed. Buck uses basic attacks. The party starts practice at full resources, and the original party, encounter seed, checkpoint, bestiary, and remembered abilities are preserved on return. Practice has no ordinary rewards or suspension. End Practice replaces Flee and is available on either hero’s command page. Winning, being knocked out, and choosing End Practice all continue with the existing departure dialogue. The existing Buck-cleared flag also suppresses the offer for legacy saves that have already left town.

| Situation | Buck’s dialogue |
| --- | --- |
| Invitation | Want a quick practice round before you go? Halo can join us, too. |
| Instructions | Choose a command for each of you, then start the round. Try Attack, use an Ability, or Defend to brace for a hit. |
| Instructions | Your health and magic will be just as they were when we finish. Choose End Practice whenever you’re ready. |
| Victory | Nicely done, both of you. Keep looking out for each other like that. |
| Defeat | Let’s call it there. Every round teaches us something. You’ll do fine out there. |
| End Practice | Good practice, you two. Knowing when to stop is part of the lesson. |

The Halo bush keeps its shake and loses its exclamation marker in the redesigned village. One oak moves from (22, 26) to (22, 29) with matching collision. The approved recruitment dialogue, cue, and quest flags still use their existing paths. A legacy save on the new tree or chair tile moves to an adjacent legal tile.

Modified edition map data, village interaction and save parsing, the existing NPC-position validator, exploration presentation, and production combat presentation. All five targeted Phase 2 tests passed.

## Brookside fallen tree

The west-bank bypass paint is removed. The main trail continues under the trunk and resumes on the south side. The illustrated trunk is the only obstacle art and spans five collision tiles between the forest edge and the brook. The other Brookside routes, including the separate southern stepping-stone crossing approached from the east bank, retain their established connections.

Completing the tree interaction rolls the trunk off the trail and opens the five tiles. The existing fallen-tree history flag records clearance. Older saves that already inspected it, defeated Stumpcrusher, or purified Gaunt see the route open. Saves on the former bypass at the obstruction relocate to an adjacent walkable tile on the west bank. Follower positions are validated on load through the existing save parser.

Halo’s crossing lasts 1.58 seconds, with a stationary ascent, a raised crossing, a single spin, and a short settle. Returning to formation lasts 0.82 seconds. Reduced motion uses the staged endpoints without the spin or timed holds. The trunk slide uses a 0.62-second hold. Dialogue now reads “Hmm. The tree is blocking the whole trail,” “Halo rises, sails over the trunk, and does a little spin,” and “Lyra braces against the trunk and rolls it to the side of the trail.” The trunk stays solid until the scene closes.

Modified the Brookside layout and map state, woodland dialogue, scripted staging, world renderer, and legacy position recovery. The 34 targeted Phase 1, Phase 2, and bestiary tests passed.

## Boundary trails

The Willowbrook road lines up with the existing east gate trigger at (46, 14) and continues to the edge. The Woodland Entrance trail to Gathering Grounds fills the three-tile paint gap west of T4. These changes affect ground paint only. Collision, encounter credit, signage, map dimensions, and arrivals are unchanged.

| Outdoor area | Audited connections |
| --- | --- |
| Willowbrook Village | East gate to Woodland Entrance. |
| Woodland Entrance | Willowbrook, Ranger Encampment, both Brookside links, and Gathering Grounds. |
| Brookside Trail | Both Woodland Entrance links and Gathering Grounds. |
| Ranger Encampment | Woodland Entrance and Gathering Grounds. |
| Gathering Grounds | Woodland Entrance, Ranger Encampment, Brookside Trail, Hidden Hollow, Beaver Workshop, and Deep Woodland. |
| Hidden Hollow and Beaver Workshop | Each existing return trail to Gathering Grounds. |
| Deep Woodland | Gathering Grounds and Rocky Foothills. |
| Rocky Foothills | Deep Woodland and Gaunt’s Cave. |

Outdoor trail strokes now extend from valid existing door tiles. The matching landing tiles are walkable, including either side of the cave transition. The seven targeted Phase 2 tests passed.


## Verification checkpoint

The full automated suite passes all 300 tests. The practice regression runs actual combat rounds to victory and defeat and checks that the exploration party is restored. Phase 2 also covers old positions at newly blocked tiles, completion derived from an older Stumpcrusher save, real transition tiles, and Journal entries derived from old progression. The browser script is ready to exercise the same runtime entry points and capture the scenes. Browser verification is pending.
