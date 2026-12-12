# Playthrough 2 remediation, Phase 2

Base commit `1551674` (PR #104). All gameplay changes target the redesigned Chapter 1 edition.

| Milestone | Observations | Status |
| --- | --- | --- |
| Character interface | PT2-040–043, PT2-063 | Complete |
| Journal | PT2-044 | Complete |
| Willowbrook sequences | PT2-025–026, PT2-032–033, PT2-038 | Complete |
| Fallen tree | PT2-068–070 | Complete |
| Boundary trails | PT2-039 | Complete |

The branch retains the milestone commits and a follow-up for findings from browser verification.

## Character interface

The redesigned edition uses three columns for portrait and expression controls, statistics and progression, and learned abilities. The statistics and abilities columns can scroll independently. On controller, Left and Right change focus and Up and Down scroll a focused overflowing column. Character switching rebuilds the portrait view at Neutral and retains focus on the chosen direction. The overview keeps its overworld icons. Level-up results reuse the approved Happy assets and fall back to an available positive expression or the existing icon. No portrait files changed.

Modified the shared menu and battle results views, gated to the redesigned edition, plus the dialogue portrait resolver and menu styles. Browser verification confirmed that Back returns focus to the viewing character’s overview card. On compact touch layouts, the taller menu area preserves the portrait while both text columns remain scrollable.

## Journal

The redesigned Journal lists the current main objective first, then discovered optional quests and completed entries. Selection displays the status and description. Current instructions reuse the existing quest objective text. Completed entries use the recruitment, ranger consultation, rescue, and homecoming milestones. The optional Spiritstone and Beetle Nest appear after Mary’s introduction or discovery of the nest, respectively. Collecting the Spiritstone or clearing the nest puts the entry in Completed even for saves without discovery flags. Berry harvesting, repeat conversations, and ordinary world inspections remain exploration activities.

| Entry | Copy or source |
| --- | --- |
| Visit Elder Whiskerpaw, Find someone to help, Investigate the rustling bush, Take Halo to Whiskerpaw | Existing Willowbrook objectives |
| Help Halo | You found Halo and returned to Elder Whiskerpaw together. |
| Talk to Buck | Speak with Buck at the east end of Willowbrook Village before leaving for the woodland. |
| Ask the rangers | Existing woodland objective. Completed copy reads “You consulted the rangers about the missing Flying Wibble.” |
| Find the missing Flying Wibble | Existing cave objective. Cave arrival uses “Explore Gaunt’s cave for signs of the missing Flying Wibble.” The cry uses “Follow the cry farther into Gaunt’s cave.” A prior boss attempt uses “Return to Gaunt’s chamber when you’re ready to help the captive Flying Wibble.” Completed copy reads “You confronted Gaunt and brought the rescued Flying Wibble out of his cave.” |
| Bring Angel home | Existing escort objective. Completed copy reads “You brought Angel safely back to Willowbrook Village.” |
| Report to Whiskerpaw | Existing report objective. Completed copy reads “You told Elder Whiskerpaw what happened in Gaunt’s cave.” |
| Talk with your family | Existing homecoming objective. Completed copy reads “You spoke with Lyra’s parents about the adventure.” |
| Rest after the adventure | Existing bedtime objective. Completed copy reads “Lyra went to bed and completed Chapter 1.” |
| Find the Spiritstone | Mary found a Spiritstone in a clearing off Brookside Trail. Look for it when you’re ready. Completed copy reads “You collected the Spiritstone for Halo.” |
| Clear the Beetle Nest | You found a Beetle Nest in the Rocky Foothills. You can challenge it when you’re ready. Completed copy reads “You cleared the Beetle Nest in the Rocky Foothills.” |

Modified the redesigned menu UI and added a derived Journal model. No Journal-specific fields are saved. Legacy states without discovery flags populate the Journal from their existing progress.

## Willowbrook sequences

Whiskerpaw walks toward the new wooden chair on the east side of the cottage when the first tutorial is accepted. The ordinary scripted pathfinder avoids the player, Halo, and furniture, trying nearby positions in order. If he has no available route the lesson opens with his spoken introduction. Declining skips the walk and lesson and uses “Whiskerpaw looks warmly at Lyra and Halo.” for the farewell. The tutorial choice and existing completion state prevent replay from old saves, and the new NPC position uses the existing position format. Autosave commits after the lesson scene closes. Reduced motion commits the walk without animated steps.

Buck offers one optional spar during the pre-departure conversation. His existing training advice and goodbye remain in order. Practice uses the normal combat controls and Buck’s approved overworld art, with 46 HP, 0 MP, 17 Attack, 12 Defense, and 8 Speed. Buck uses basic attacks. The party starts practice at full resources, and the original party, encounter seed, checkpoint, bestiary, and remembered abilities are preserved on return. Practice gives zero XP, does not write combat progress, and uses the current Willowbrook music. The practice session ends on exit, victory, or defeat. End Practice replaces Flee and is available on either hero’s command page. Winning, being knocked out, and choosing End Practice all continue with the existing departure dialogue. The existing Buck-cleared flag also suppresses the offer for legacy saves that have already left town.

| Situation | Buck’s dialogue |
| --- | --- |
| Invitation | Want a quick practice round before you go? Halo can join us, too. |
| Instructions | Choose a command for each of you, then start the round. Try Attack, use an Ability, or Defend to brace for a hit. |
| Instructions | Your health and magic will be just as they were when we finish. Choose End Practice whenever you’re ready. |
| Victory | Nicely done, both of you. Keep looking out for each other like that. |
| Defeat | Let’s call it there. Every round teaches us something. You’ll do fine out there. |
| End Practice | Good practice, you two. Knowing when to stop is part of the lesson. |

The Halo bush keeps its shake and loses its exclamation marker in the redesigned village. One oak moves from (22, 26) to (22, 29) with matching collision. The approved recruitment dialogue, cue, and quest flags still use their existing paths. A legacy save on the new tree or chair tile moves to an adjacent legal tile.

Modified edition map data, village interaction and save parsing, the existing NPC-position validator, exploration presentation, and production combat presentation.

## Brookside fallen tree

The west-bank bypass paint is removed. The main trail continues under the trunk and resumes on the south side. The existing illustrated fallen-log asset spans the five blocked tiles between the forest edge and the brook. Its rendered height is foreshortened for the top-down view. The old underlying canvas log was removed. The other Brookside routes, including the separate southern stepping-stone crossing approached from the east bank, retain their established connections.

Completing the tree interaction rolls the trunk off the trail and opens the five tiles. The existing fallen-tree history flag records clearance. Older saves that already inspected it, defeated Stumpcrusher, or purified Gaunt see the route open. Saves on the former bypass at the obstruction relocate to an adjacent walkable tile on the west bank. Follower positions are validated on load through the existing save parser.

Halo’s crossing lasts 1.58 seconds, with a stationary ascent, a raised arc to Lyra’s left, a single spin, and a short settle beyond the trunk. Returning to formation lasts 0.82 seconds. Reduced motion uses the staged endpoints without the spin or timed holds. The trunk slide uses a 0.62-second hold. Dialogue now reads “Hmm. The tree is blocking the whole trail,” “Halo rises, sails over the trunk, and does a little spin,” and “Lyra braces against the trunk and rolls it to the side of the trail.” The trunk stays solid until the scene closes.

Modified the Brookside layout and map state, woodland dialogue, scripted staging, world renderer, and legacy position recovery.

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

Outdoor trail strokes now extend from valid existing door tiles. The matching landing tiles are walkable, including either side of the cave transition.

## Save compatibility

Version 1 and both edition namespaces remain in use. The compatibility suite round-tripped representative save records at these milestones and compared persisted quest state, party resources and progression, woodland history, rewards, scripted defeats, and checkpoints.

| Save stage | Result |
| --- | --- |
| Before and after Halo’s recruitment | The bush becomes available at the prior quest stage. Reload retains the existing recruitment progress and follower. |
| Before and after Whiskerpaw’s tutorial | Existing completion and skip states load without staging the chair sequence again. New accepted lessons save Whiskerpaw’s position after the dialogue closes. |
| After departing Willowbrook | Buck’s cleared flag keeps travel open. Practice rewards and resources remain isolated. |
| Before the fallen tree and after interacting with it | An unvisited obstacle remains solid. Its existing history flag restores the cleared path. |
| On a former bypass, chair, or oak tile | The save parser relocates a traveler on newly blocked ground to a walkable neighbor. |
| After defeating Stumpcrusher | The defeat remains recorded and the Brookside path loads open. |
| After purification and after Chapter 1 completion | The cave return and completed story remain loadable. Journal completion follows existing progression and the end-of-chapter time remains recorded. |

The suite used representative fixtures. It did not have a personal playthrough save to import.

## Verification

- `npm test` passed all 301 tests. Phase 2 exercises portrait assets, Journal disclosure, tutorial staging and skipping, actual practice victories and defeats, safe practice exits, collision, reduced-motion flight, transitions, and legacy save reloads.
- `tools/check-playtest2-phase2.py` passed in Chromium 143. It uses mouse, keyboard, simulated standard controller input, and landscape touch emulation. It verifies character navigation and expression resets, scrolling at Extra Large and High Contrast, Journal selection, recruitment, chair staging and skip, Buck’s commands and restored resources, level-up portraits, tree clearance across a reload, and nine outdoor transitions.
- `tools/check-playtest2-phase1.py` passed the existing controller, settings, dialogue, battle, and cross-edition browser checks. Its audio run also observed 110 seconds across a production battle loop, two battle entries and returns, and the scheduled Halo recruitment fanfare and mix dip in Web Audio.
- The remaining manual checks are on a physical controller and phone, plus listening to the fanfare and battle mix on speakers or headphones. Browser controller and touch input were simulated. The production audio assertions checked timing, playback, and gain.

Run the visual suite with `npm run dev` and `python tools/check-playtest2-phase2.py`. Set `CHROMIUM` if using a system Chromium binary, and `PAW_QUEST_CAPTURE` to save the captures. The flight captures step the browser animation clock while using the actual renderer.

## Captures

| Scene | Browser captures |
| --- | --- |
| Character detail | [Neutral](playtest/playtest2-phase2/character-neutral.webp) · [Alternative expression](playtest/playtest2-phase2/character-expression.webp) · [Extra Large with landscape touch](playtest/playtest2-phase2/character-extra-large-touch.webp) |
| Journal | [Current objective](playtest/playtest2-phase2/journal-active.webp) · [Completed objective](playtest/playtest2-phase2/journal-completed.webp) |
| Level-up | [Happy portrait and stat gains](playtest/playtest2-phase2/happy-level-up.webp) |
| Whiskerpaw | [Chair placement](playtest/playtest2-phase2/whiskerpaw-chair-before.webp) · [Walking](playtest/playtest2-phase2/whiskerpaw-chair-walking.webp) · [Arrival](playtest/playtest2-phase2/whiskerpaw-chair-arrival.webp) |
| Buck | [Level 1 practice](playtest/playtest2-phase2/buck-practice.webp) |
| Halo recruitment | [Bush](playtest/playtest2-phase2/halo-bush.webp) · [Emergence](playtest/playtest2-phase2/halo-emergence.webp) |
| Fallen tree | [Before](playtest/playtest2-phase2/fallen-tree-before.webp) · [Ascent](playtest/playtest2-phase2/fallen-tree-flight-ascent.webp) · [Spin](playtest/playtest2-phase2/fallen-tree-flight-spin.webp) · [Landing](playtest/playtest2-phase2/fallen-tree-flight-landing.webp) · [Cleared](playtest/playtest2-phase2/fallen-tree-cleared.webp) |
| Boundary trails | [Willowbrook](playtest/playtest2-phase2/boundary-village.webp) · [Woodland Entrance](playtest/playtest2-phase2/boundary-woodland-entrance.webp) · [Brookside](playtest/playtest2-phase2/boundary-brookside-trail.webp) · [Ranger Encampment](playtest/playtest2-phase2/boundary-ranger-encampment.webp) · [Gathering Grounds](playtest/playtest2-phase2/boundary-gathering-grounds.webp) · [Beaver Workshop](playtest/playtest2-phase2/boundary-beaver-workshop.webp) · [Hidden Hollow](playtest/playtest2-phase2/boundary-hidden-hollow.webp) · [Deep Woodland](playtest/playtest2-phase2/boundary-deep-woodland.webp) · [Rocky Foothills](playtest/playtest2-phase2/boundary-rocky-foothills.webp) |
