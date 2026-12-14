# Chapter 1 Playthrough 3 testing log

The first portion of the release-candidate playthrough ended at the Northern Crossroads. The continuation reached Level 7, purified Gaunt and recruited Angel. The Phase 4 section records the observation IDs supplied with the approved continuation assignment.

Sources include the numbered notes recovered from the Dec. 13 playthrough discussion and the Phase 1 assignment. The recovered notes provide ID mappings and summaries. The full verbatim transcript and the original screenshots were unavailable for direct inspection here. Positive feedback describes the original playtest. Priorities are Phase 1 triage estimates. The [verification report](playthrough3-phase1-verification.md) records which checks were automated or completed in Chromium. The manual column lists creator checks for the ongoing playthrough.

| Observation | Description | Category | Priority | Approval | Implementation | Reference | Manual verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PT3-001 | Opening music works well. | Audio | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-002 | Add Restore Defaults to Accessibility. | Accessibility | Medium | Approved for this phase | Implemented | [e3a12a2](https://github.com/iramler/paw-quest/commit/e3a12a20336c3e9cc8528e7ff9a1d500ff5ab3f4) | Check the controls and reload with each input method. |
| PT3-003 | Controller instructions are clearer. | Onboarding | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-004 | The revised tables look better. | Environment | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-005 | Add a distinct running animation. | Animation | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-006 | The improvements to Lyra’s home work well. | Environment | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-007 | Retain the Chapter 1 title text. | Onboarding | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-008 | The brook looks natural and flowing. | Environment | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-009 | The canoe looks better. | Environment | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-010 | Grass and cattail layering is effective. | Environment | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-011 | Tree placement looks better. | Environment | Low | Positive feedback | Existing behavior | Chapter 1 baseline | Recheck placement on a fresh pass. |
| PT3-012 | Center the trail on Whiskerpaw’s cottage doorway. | Environment | Medium | Approved for this phase | Implemented | [1f119a3](https://github.com/iramler/paw-quest/commit/1f119a3063290446a4b2055ea517cb13ce648e1a) | Inspect doorway centering and traverse all four entrances. |
| PT3-013 | Whiskerpaw’s chair looks out of place. | Artwork | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-014 | Whiskerpaw’s regional map works well. | Exploration | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-015 | Expand map interaction to the accessible desk perimeter. | Exploration | Medium | Approved for this phase | Implemented | [1f119a3](https://github.com/iramler/paw-quest/commit/1f119a3063290446a4b2055ea517cb13ce648e1a) | Approach the desk from all open sides. |
| PT3-016 | Velma’s conversation works well. | Dialogue | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-017 | Heather’s revised conversation loop works better. | Dialogue | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-018 | Halo’s emergence looks good. | Animation | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-019 | Make Halo’s recruitment cue more celebratory. | Audio | Medium | Approved for this phase | Implemented | [e3a12a2](https://github.com/iramler/paw-quest/commit/e3a12a20336c3e9cc8528e7ff9a1d500ff5ab3f4) | Listen to the recruitment cue and the music transition. |
| PT3-020 | Whiskerpaw’s combat tutorial works well. | Onboarding | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-021 | Show Whiskerpaw walking to his chair and sitting. | Animation | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-022 | Create dedicated Buck combat sprites and animations. | Artwork | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-023 | Buck’s practice battle is too easy and ends too quickly. | Combat | Medium | Audit approved | Audit complete, candidate proposed | [Combat audit](playthrough3-combat-audit.md) | Review balance recommendation before altering the encounter. |
| PT3-024 | The Willowbrook to Woodland Entrance connection works well. | Exploration | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-025 | Woodland colors are muted but acceptable for now. | Artwork | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-026 | The Woodland Entrance trailhead sign is walk-through. | Exploration | Medium | Approved for this phase | Implemented | [1f119a3](https://github.com/iramler/paw-quest/commit/1f119a3063290446a4b2055ea517cb13ce648e1a) | Walk against and read the trailhead sign. |
| PT3-027 | Add save deletion. | Saves | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-028 | Diagonal woodland trails are improved. | Environment | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-029 | Make the Ancient Oak larger and more impressive. | Artwork | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-030 | Improve trail continuity around the Ancient Oak. | Environment | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-031 | Extend Halo’s flight into the Ancient Oak branches, ideally along a gentle spiral. | Animation | Medium | Approved for this phase | Implemented | [8c789e4](https://github.com/iramler/paw-quest/commit/8c789e4df9f6b54338e7ecfb1433ed717d81d0eb) | Watch at normal and reduced motion. |
| PT3-032 | Critical-hit text communicates critical attacks clearly. | Combat | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-033 | Critical hits felt frequent, including enemy criticals that KO’d Halo. | Combat | Medium | Audit approved | Audit complete, configured rates retained | [Combat audit](playthrough3-combat-audit.md) | Check the combat audit and revisit difficulty after broader playtesting. |
| PT3-034 | Increase berry recovery from 1 to 5 HP. | Combat | Medium | Approved for this phase | Implemented | [e3a12a2](https://github.com/iramler/paw-quest/commit/e3a12a20336c3e9cc8528e7ff9a1d500ff5ab3f4) | Harvest a bush near the miniboss and confirm the amount. |
| PT3-035 | Have Lyra acknowledge Grayson’s berry advice before returning to Flying Wibbles. | Dialogue | Medium | Approved for this phase | Implemented | [e3a12a2](https://github.com/iramler/paw-quest/commit/e3a12a20336c3e9cc8528e7ff9a1d500ff5ab3f4) | Read the first Grayson conversation. |
| PT3-036 | Pressing Up to access Auto Attack works well. | Combat | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-037 | Add a directional indicator for younger players. | Interface | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-038 | Consider having Auto Attack prioritize the lowest-HP enemy. | Combat | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-039 | Compare the current recruitment sound with the level-up fanfare and use the latter temporarily. | Audio | Medium | Approved for this phase | Implemented | [e3a12a2](https://github.com/iramler/paw-quest/commit/e3a12a20336c3e9cc8528e7ff9a1d500ff5ab3f4) | Listen to the full cue and music resumption. |
| PT3-040 | The happy level-up portraits look good. | Interface | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-041 | Consider selectable Bestiary enemy cards with detail views. | Interface | Low | Proposed, pending approval | Out of scope | Phase 1 scope | — |
| PT3-042 | Hide the remaining defeats required to unlock Bestiary stats. | Interface | Medium | Approved for this phase | Implemented | [e3a12a2](https://github.com/iramler/paw-quest/commit/e3a12a20336c3e9cc8528e7ff9a1d500ff5ab3f4) | Confirm hidden and unlocked entries in the game. |
| PT3-043 | The redesigned Journal is much better. | Interface | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-044 | Enable keyboard and controller scrolling in Recent Battle Log. Mouse scrolling works. | Input | Medium | Approved for this phase | Implemented | [e3a12a2](https://github.com/iramler/paw-quest/commit/e3a12a20336c3e9cc8528e7ff9a1d500ff5ab3f4) | Check scroll, return, and focus with a physical controller. |
| PT3-045 | Consider selectable recent battle records, keeping around ten. | Interface | Low | Proposed, pending approval | Out of scope | Phase 1 scope | — |
| PT3-046 | Use character cards on the Abilities screen. | Interface | Low | Proposed, pending approval | Out of scope | Phase 1 scope | — |
| PT3-047 | The redesigned Party cards look better. | Interface | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-048 | Party screen has unused space. Consider grouping related information. | Interface | Low | Proposed, pending approval | Out of scope | Phase 1 scope | — |
| PT3-049 | Consider a unified Party and Abilities interface. | Interface | Low | Proposed, pending approval | Out of scope | Phase 1 scope | — |
| PT3-050 | Consider combining Bestiary and Battle Log as tabs. | Interface | Low | Proposed, pending approval | Out of scope | Phase 1 scope | — |
| PT3-051 | The Brookside Trail sign is walk-through. Audit all signs. | Exploration | Medium | Approved for this phase | Implemented | [1f119a3](https://github.com/iramler/paw-quest/commit/1f119a3063290446a4b2055ea517cb13ce648e1a) | Check sign approaches and trail clearance. |
| PT3-052 | Mary’s warning about the stronger monster works well. | Dialogue | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-053 | Redesign bridge footprints, edges, textures, and bank connections, including Brookside Trail. | Artwork | Low | Proposed, pending approval | Out of scope | Phase 1 scope | — |
| PT3-054 | The fallen tree now spans the trail convincingly. | Exploration | Low | Positive feedback | Existing behavior | Chapter 1 baseline | Recheck visual coverage of the intact trail in the ongoing playthrough. |
| PT3-055 | Slow Halo’s flight over the fallen tree further. | Animation | Medium | Approved for this phase | Implemented | [8c789e4](https://github.com/iramler/paw-quest/commit/8c789e4df9f6b54338e7ecfb1433ed717d81d0eb) | Watch the sequence at normal and reduced motion. |
| PT3-056 | Hide the dialogue box during significant actions. | Animation | Medium | Approved for this phase | Implemented | [8c789e4](https://github.com/iramler/paw-quest/commit/8c789e4df9f6b54338e7ecfb1433ed717d81d0eb) | Watch dialogue handoff and verify input during the cutscene. |
| PT3-057 | Lyra appears to move the fallen trunk without moving herself. | Animation | Medium | Approved for this phase | Implemented | [8c789e4](https://github.com/iramler/paw-quest/commit/8c789e4df9f6b54338e7ecfb1433ed717d81d0eb) | Watch Lyra approach and push with the trunk. |
| PT3-058 | Push the trunk about three tiles and leave it as a physical object. | Exploration | Medium | Approved for this phase | Implemented | [8c789e4](https://github.com/iramler/paw-quest/commit/8c789e4df9f6b54338e7ecfb1433ed717d81d0eb) | Verify clearance, collision, and re-entry on an existing save. |
| PT3-059 | The berry bush near the miniboss provides welcome recovery. | Combat | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-060 | Stumpcrusher’s area atmosphere is improved and acceptable pending redesign. | Environment | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-061 | Stumpcrusher is a meaningful level-two fight requiring several heals. | Combat | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-062 | Present a dedicated screen for each new ability after its character’s stat gains. | Interface | Medium | Approved for this phase | Implemented | [ab192a6](https://github.com/iramler/paw-quest/commit/ab192a66c3aed1850dba092213e75273e187a997) | Verify Next, Skip to summary, happy portraits, and unlock persistence. |
| PT3-063 | Show dialogue and the matching portrait together. | Dialogue | Medium | Approved for this phase | Implemented | [ab192a6](https://github.com/iramler/paw-quest/commit/ab192a66c3aed1850dba092213e75273e187a997) | Check cold-cache and expression changes. |
| PT3-064 | Play a celebratory cue on Spiritstone acquisition. | Audio | Medium | Approved for this phase | Implemented | [e3a12a2](https://github.com/iramler/paw-quest/commit/e3a12a20336c3e9cc8528e7ff9a1d500ff5ab3f4) | Listen once at the award and check reload and music resumption. |
| PT3-065 | Lyra’s attack looks too fast at Normal. Compare with Halo’s acceptable timing. | Animation | Medium | Approved for this phase | Implemented | [ab192a6](https://github.com/iramler/paw-quest/commit/ab192a66c3aed1850dba092213e75273e187a997) | Watch attacks at each supported speed and listen for impact. |
| PT3-066 | Use a simple hop across the stepping stones. | Animation | Medium | Approved for this phase | Implemented | [8c789e4](https://github.com/iramler/paw-quest/commit/8c789e4df9f6b54338e7ecfb1433ed717d81d0eb) | Traverse in both directions with keyboard, controller, and touch controls. |
| PT3-067 | Replace the stepping stones’ ground shadows with subtle water contact. | Artwork | Medium | Approved for this phase | Implemented | [8c789e4](https://github.com/iramler/paw-quest/commit/8c789e4df9f6b54338e7ecfb1433ed717d81d0eb) | Check readability and water contact on both approaches. |
| PT3-068 | Add a brief feline-agility exchange after the hopping is visible. | Dialogue | Medium | Approved for this phase | Implemented | [8c789e4](https://github.com/iramler/paw-quest/commit/8c789e4df9f6b54338e7ecfb1433ed717d81d0eb) | Check first and repeat crossings and reload. |
| PT3-069 | Consider weaker enemies fleeing. | Combat | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-070 | Consider diminishing XP from weak enemies. | Combat | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-071 | Consider Let Go instead of Flee against substantially weaker foes. | Combat | Low | Proposed, pending approval | Out of scope | Phase 1 scope | — |
| PT3-072 | Replace the placeholder Ranger tents in a coordinated art pass. | Artwork | Low | Deferred | Out of scope | Phase 1 scope | — |
| PT3-073 | Robert’s conversation works well. | Dialogue | Low | Positive feedback | Existing behavior | Chapter 1 baseline | — |
| PT3-074 | Move Robert off the grass indentation and restore the straight trail edge. | Environment | Medium | Approved for this phase | Implemented | [1f119a3](https://github.com/iramler/paw-quest/commit/1f119a3063290446a4b2055ea517cb13ce648e1a) | Inspect the encampment trail and talk to Robert. |
| PT3-075 | Replace additional Ranger furnishings, including tables, crates, and campfires. | Artwork | Low | Deferred | Out of scope | Phase 1 scope | — |

## Phase 4 continuation

The entries below reflect implementation and verification in [the Phase 4 report](playthrough3-remediation-phase4-report.md). Playtest the pacing and presentation during the continuing run.

| Observation | Implemented correction | Manual follow-up |
| --- | --- | --- |
| PT3-076 | Moved the Northern Crossroads sign off the intersection and connected the four approaches. | Check readability and positioning on the continuing route. |
| PT3-083 | Kept the compass visible during NPC dialogue, signs and inspections. | Check against a full session with the preferred accessibility settings. |
| PT3-088 | Added short, staggered beaver work movements. | Judge pacing around the tools and construction area. |
| PT3-089, PT3-110 | Added short camp movements, including Henry turning toward his map table. | Judge how the routines read during ordinary exploration. |
| PT3-090 | Removed the redundant character name from Ability Learned cards and gave the description more space. | Review other abilities on the playthrough devices. |
| PT3-099–PT3-101 | Changed the displayed command to Break Free and highlighted its actual status and narration. | Check readability across battle speeds and accessibility settings. |
| PT3-102 | Added two berry bushes beside the Hidden Hollow approach. | Judge whether the branch feels enticing without a location reveal. |
| PT3-108 | Moved the Sun-warmed Rock to the grass by the start of the southeastern diagonal. | See PT3-106–107 for the Phase 5 artwork. |
| PT3-112 | Removed the longer southwest span, retained the shorter crossing and migrated saves on the old deck. | Walk the revised loop in the creator’s live save. |
| PT3-120 | Changed the cave-side directions to Gaunt’s personal sign. | Review sign placement and line breaks on hardware. |
| PT3-138 | Reduced unavailable Flee to a grayed-out command. | Check visibility in both battle palettes. |
| PT3-143 | Simplified ordinary enemy ability announcements to the enemy and ability name. | Check manual and automatic announcement modes in longer battles. |
| PT3-149 | Renamed the awakening card detail to Combo Ability and retained the heading and MP note. | Check the initial awakening during normal progression. |

### Deferred and outstanding

The Phase 4 assignment defers comprehensive environment art, the Sun-warmed Rock replacement, Halo and Angel designs, dialogue portraits, Gaunt’s chamber cinematic, shrine lighting, Angel’s post-battle healing and recruitment, and the Forced Healing narrative. XP scaling, enemy levels, Let Go, combat stats, diagonal movement, native touchscreen navigation and Leo remain outside this phase. Other continuation observation IDs were not supplied with this assignment. Their descriptions and status need the corresponding playtest notes.

## Phase 5 environmental artwork

The [Phase 5 report](playthrough3-remediation-phase5-report.md) documents the approved artwork scope, regional audit, before-and-after comparisons and the Chromium and automated checks. The items below are implemented. The last column records follow-up on the creator’s live save or physical hardware.

| Observation | Implemented correction | Manual follow-up |
| --- | --- | --- |
| PT3-085, PT3-086, PT3-096, PT3-123 | Replaced conspicuous placeholder furnishings, tools, construction materials, exposed roots and cave props. Preserved approved bridges and the Ranger kit. | Review the gathering and workshop silhouettes during ordinary exploration. |
| PT3-104, PT3-105, PT3-124, PT3-125 | Gave both pools recognizable active, depleted and dry states. Hidden Hollow has a rounded shoreline and the cave keeps its animated basin. | Recheck spring visibility on a physical phone in both motion settings. |
| PT3-106, PT3-107 | Added an inviting sunlit rock with a wide resting surface using the Phase 4 position. | Review the rest scene with the new silhouette. |
| PT3-115–117 | Added broken limbs, exposed bark gouges, debris and damaged vegetation at the Deep Woodland inspection. | Check visibility when first approaching on the branch trail. |
| PT3-119 | Added exposed rock, gravel, irregular grass transitions and natural cliff faces to the Foothills. | Walk the full route and listen to the existing regional transition. |
| PT3-121 | Confirmed the ambiguous feature was the Scenic Overlook. Its new rock edge overlooks a layered canopy. | Check that it reads clearly from the approach. |
| PT3-122 | Replaced the cave portal with a layered natural opening at the existing transition. | Review the entrance and sign together on phone hardware. |
| PT3-128, PT3-129, PT3-160, PT3-161 | Illustrated the corrupted Strange Shrine and added nearby floor and rock lighting. After the final art correction, purification retains the illustrated shrine with neutral stone, a pale blue crystal and no environmental corruption lighting. | Judge the glow before and after purification on the creator’s display. |
| PT3-134, PT3-135 | Added a natural ledge and localized corruption atmosphere to the chamber. | Check contrast on the creator’s display and use the report’s proposed anchors for Phase 6. |

The playthrough remains partial. Phase 6 choreography and Angel’s battle and rescue presentation remain deferred. The separate character, input and combat projects listed under Phase 4 remain outside this artwork pass.

## Phase 6 cinematic storytelling

See the [Phase 6 report](playthrough3-remediation-phase6-report.md) and [developer test saves](playthrough3-phase6-evidence/test-saves/README.md).

| Observation | Implemented correction | Manual follow-up |
| --- | --- | --- |
| PT3-092–095 | Halo holds position, Lyra turns after noticing, and the dialogue uses concerned and worried portraits. | Judge the pause on the normal approach. |
| PT3-103 | Retimed the Hollow approach, rest and rise, including the lead-in to dialogue. | Review the pace on a first visit and a reunion. |
| PT3-126–127, PT3-130–131 | Timed Halo’s stop and retreat to the shrine narration and staged a quiet turn to the passage. | Review motion and text together on a physical phone. |
| PT3-132–137 | Staged the ledge reveal, wing spread and descent in front of the captive. | Review the reveal and retry at normal speed. |
| PT3-140–145, PT3-151, PT3-153 | Kept the captive’s orientation and exhaustion consistent and put each Forced Healing reaction in the lower story dialogue. | Review on the creator’s preferred battle and text settings. |
| PT3-150–159 | Added Lyra’s response, a visible change of focus, Halo’s Heal, Angel’s recovery, and the recruitment fanfare. Moved Gaunt’s age reflection to his optional interaction. | Review the rescue on the live setup and listen for the transition back to exploration music. |
