# Exploration, saving and difficulty

## Approved exploration
Linear story progression on a scaled-down overworld connecting detailed maps; previous areas accessible unless story-gated. Four-direction smooth tile movement, hybrid camera, Lyra leads nonblocking single-file followers; only Lyra triggers interactions/transitions/encounters. Standard interactions, learned field-compatible restorative Specials and Lyra’s later travel Specials. Simple branching dungeons, chests, keys/locks, switches, occasional hidden passages and multiple floors; no movable blocks, timed puzzles, floor traps, environmental damage or save points. Towns serve story, discovery and free recovery; no conventional equipment/item economy. Permanent character-specific stat boosts remain exceptions (see character progression). See Chapter 1 for NPC, doorway and map rules.

## Encounters
Randomized successful-step thresholds apply to ordinary battles. Visible guards and minibosses require deliberate interaction. In the redesigned Chapter 1 preview, Stumpcrusher and the Beetle Nest allow escape using the regular difficulty rules. Gaunt and any scripted tutorial battles lock escape. Mandatory story scripts may initiate battles automatically. See [Monsters, bestiary and encounters](monsters-and-bestiary.md#encounters--approved) for counters, edition rules, and group mechanics.

## Difficulty and recovery
A new game defaults to Normal. The optional mirror beside Lyra’s bed lets the player select and change difficulty whenever they return home. Preserve story progression and reset the respawn checkpoint to home when difficulty changes. The earlier immediate New Game selection was superseded by the approved opening. Normal is primary balance target; Easy minimal deliberate grinding, Hard may require extra leveling or efficient strategy. Identical enemy stats, XP and progression across modes.

| Mechanic | Easy | Normal | Hard |
|---|---|---|---|
| Bed/inn recovery | Full | Full | Full |
| Ordinary springs | Full, unlimited | 50% maximum HP and MP, once per spring per zone visit | Unavailable except individually designed later exceptions |
| Respawn | Last activated recovery location | Last activated recovery location | Last inn |
| Defeat recovery | Full | Full | Full |

All percentage healing/recovery rounds upward, capped at maximum. Initial checkpoint automatically Lyra's home; bed equivalent to inn. Functional spring activation establishes checkpoint on Easy/Normal and consumes Normal use even at full resources. Used springs cannot recover; available springs glow, used springs do not; unavailable Hard springs dried up and non-glowing, no checkpoint. No Hard springs in Chapter 1, including pre-Gaunt. Leaving entire zone resets spring usage, not changing screens/floors; save/load preserves usage. Defeat starts fresh zone visit, resets recovery availability and encounter counter, fully restores/revives party, preserves earned XP, levels, boosts, treasures, quests, switches and defeated bosses; failed encounter resets, no penalty. Ordinary victory and successful flee revive KO allies at 1 HP; otherwise retain HP/MP losses. Level-up recovery and revival depend on difficulty (see approved rules below).

## Field Specials

**Implemented.** Open **Menu → Abilities**, select a party member, then an eligible restorative ability and recipient. Chapter 1 supports Halo’s Heal at level 1, Lyra’s Heal at level 3, and Halo’s Healing Wave at level 5. Angel can use Heal during the playable return. Both Heal spells restore 40% max HP for 3 MP. Healing Wave restores 30% max HP to eligible allies for 6 MP once per cast. Normal upward rounding and caps apply.

Field eligibility is explicit in ability data and filtered by party membership, learned level, caster condition and MP. Single-target casts require a valid recipient. Group casts apply to eligible recipients together. KO, insufficient MP, invalid targets, already-full HP and cancellation spend no MP. Future approved revival skills can use the same recipient and restoration rules at their approved unlocks. Chapter 1 grants no new revival ability. Valid casts update the party and autosave without changing travel, checkpoint, rewards or quest progress. Springs and resting rules are independent.

## Travel Specials
Lyra alone learns Homeward and Escape from Elder Whiskerpaw at Chapter 2 opening. Both cost 0 MP, exploration only, no recovery or checkpoint change. Homeward from towns/overworld to visited towns; Escape from dungeon/wilderness to current zone entrance. Escape resets spring usage if destination outside entire zone. Neither bypasses mandatory story sequences.

## Saving
Manual menu saving anywhere in exploration including dungeons, not combat/cutscenes. Three manual slots and separate autosave. Autosave after boss victory, quest completion, recruitment, map transition and recovery events, only after mandatory scripts finish and exploration control returns; coalesce triggers within one sequence. No dedicated home save object; saving never changes checkpoint. Browser-local persistence plus versioned JSON import/export; migrate older saves across releases. Save complete persistent gameplay snapshot including position/map/zone, party resources/progression, story/quest flags, treasures, scripted defeats, bestiary, difficulty/checkpoint, spring usage, encounter counter and threshold. Temporary presentation state need not persist. The [approved battle interface](battle-interface.md) separately requires persistence for battle speed and each character’s last confirmed Special. Battle speed and theme use device settings. Version 1 saves optionally store each hero’s last confirmed Special. Older saves open with ordinary default focus. The menu contains Party, Abilities, Journal, Bestiary, Save, Load, Settings and Title Screen. Permanent upgrades are shown on Party character details. Version 1 stores temporary companion IDs and resources during Angel’s return. See [the finale save contract](chapter-1-finale.md#save-and-presentation-contracts).

## Incremental releases
Chapter completion autosave after concluding events; continued exploration, grinding, missed treasures, manual save/export available. Unreleased route remains gated. On later release, completed saves retain progression and initiate Chapter 2 by interacting with Whiskerpaw, not automatic relocation/cutscene. Before release he gives closing dialogue. Maintain reference Chapter 1 completion save for migration regression testing and fallback. Global and chapter caps configurable, initially 30 for Chapter 1 and global; XP stops at effective cap, excess discarded, no retroactive level reduction.

## Remaining decisions and verification
Versioned JSON saves, Chapter 1 input and woodland map/counter behavior exist. The [connected cave](gaunt-cave-route.md) reuses the version 1 save envelope and shared per-zone recovery. The reference chapter completion save, actual physical devices and human whole-route pacing remain to verify. Later Hard spring exceptions remain Deferred. See the [open register](unresolved-decisions.md).

### Historical level-up recovery — 2026-11-29 (Normal MP rule superseded 2026-11-30)
Approved: Easy fully restores HP/MP; Normal fully restores HP and adds only the increase in maximum MP; Hard adds only the increases in maximum HP/MP. Apply total growth across multiple levels, capped at new maxima. KO heroes leveling up revive under the same rules (Hard minimum 1 HP); KO heroes not leveling up revive at 1 HP after victory. Permanent upgrades unchanged; explicit story recovery remains independent. Supersedes universal full restoration. Manual Gaunt baseline: L6 +5 HP defeat round 14 (122 boss HP); L7 +5 HP victory round 14; L6 no upgrade victory round 16 and level 7. All four Angel heals used each time; Angel unharmed. No boss balance changes. Simulation and browser verification pending.

### Woodland persistence

The initial woodland implementation uses a single zone across the three combat maps and Rocky Foothills. Safe exploration in the Foothills freezes encounter progress. Loading restores the saved threshold, step count, random seed, bestiary records, chest, guard, spring usage and checkpoint. Leaving the zone or defeat resets the encounter interval and available spring uses. Older version 1 Willowbrook saves resume with the new route available according to their original quest flag. The spring consumed at full resources still establishes the checkpoint.

### November 30 pacing baseline and current Normal level-up recovery

Newly drawn Lower and Middle thresholds are 6/7/8 steps with weights 2/1/1. Upper draws uniformly from 9–12 steps. These increase each mean by 50% without changing group composition. An interval already in progress stays intact on load. Regular XP awards apply when the battle is won. Existing saved XP is preserved.

Normal level-ups restore full HP and add half the new maximum MP, rounded up and capped at that level’s maximum. Apply the MP recovery in order for every level gained. Easy and Hard level-up behavior and the spring, house and defeat rules retain their previous values.


### Willowbrook opening checkpoints

A new game opens at Lyra’s bed on Normal. The mirror changes difficulty without restarting story progress, and the home bed offers full recovery once the rescue quest and farewell are complete. Dialogue and the short title presentation suspend exploration. Autosave records completed story beats, including the wake, chapter title, Hazel’s tip, discovery and farewell. It also records dinner rotation, difficulty and home recovery. Reloading during a scene resumes the preceding checkpoint. The Heartstone and tutorial result are committed together with authorization so a reload during the mentor scene cannot duplicate the reward.

The version 1 format now includes opening and title completion, dinner index, Heartstone, tutorial status and Buck’s clearance. Legacy saves skip the two new introductory presentations and begin at the first dinner. Legacy saves with woodland progress retain their boost and access. Mentor-authorized town saves without evidence of a woodland visit retain the boost and require Buck’s farewell. An older save on a newly occupied resident or bookshelf tile is moved to a free adjacent tile. Existing follower, combat, treasure, checkpoint and encounter data retain their prior meaning.

### December 4 exploration and saving refinements

The [usability pass](playtest-refinements.md) defines the movement pace settings, well inspection, local boundary feedback and repeat conversation cancellation. Slot management separates active, manual and automatic saves. Timestamp metadata is optional within the version 1 envelope and old exports still load. Exporting a slot triggers no saved-state changes. Field Abilities continue to autosave quietly.

## December 5 exploration controls and save compatibility

Standard gamepad Y opens the exploration menu, with Start available as an alternative. Hold RB/R1 to run and release to walk. Keyboard and touch retain their movement preference. The Journal separates current and completed quests and stores the latest battle log in the current session. Upper Woodland main-trail movement contributes partial encounter credit. Version 1 saves may carry this fractional credit and older saves continue at zero fractional credit. See [playtest defaults and checkpoints](december-5-playtest.md).

## Environmental connectivity standard

Outdoor trails and cavern passages continue to map edges. Each connection has a geographically consistent return passage and deposits travelers inside its partner route. Buildings use conventional doors. Stairs, ladders and portals are appropriate with environmental or narrative justification. Give main routes generous visual width. Make optional branches narrower and discoverable through the layout itself. Version 1 cave saves on changed geometry land on the nearest legal floor inside the same map.

## Chapter 1 completion and defeat presentation

The Elder report and the parents’ homecoming are separate autosaved milestones. Lyra’s bed always retains its ordinary recovery interaction once the party is combat-ready. Between homecoming and completion it also offers a separate, confirmed ending. Ordinary rest and canceling the ending leave story progress unchanged. The ending saves at the bed before the completion card. Continued exploration and saves retain Lyra, Halo and Angel. See [approved dialogue](dialogue/chapter-1.md#approved-post-gaunt-scripts).

The first total party knockout in an adventure with Halo uses the extended, manually advanced [recovery sequence](dialogue/chapter-1.md#defeat-recovery). Later defeats use the abbreviated version. A Gaunt-specific defeat action precedes either variation when applicable. Mechanical recovery, location, checkpoint, XP, treasures, battle counters and full HP/MP restoration retain the previous rules. The durable autosave goes to the recovered checkpoint when the battle ends. The presentation’s first-view flag is saved after its final page. Reloading during the scene resumes from the recovered checkpoint and leaves that flag eligible for a future defeat.


## Active playtime

Party displays cumulative active playtime beside its shared level and XP. Save and Load show the time recorded in each save and the chapter-completion time where known. Hours can exceed two digits. The optional Version 1 ledger stores milliseconds as `playtime.totalMs` and snapshots by chapter number in `playtime.completedChapters`. A legacy save starts at zero. An earlier chapter-completion time remains unknown.

The session clock uses `performance.now()` while a game is active, including combat, dialogue, menus and the completion card. It pauses on the title screen and when the page is hidden or suspended. A frame gap over two seconds is treated as suspension. Time spent reading a visible screen continues counting. Save/load and export/import use the selected snapshot. Active exports include elapsed time at export, and slot exports preserve the file exactly. Reloading a save discards unsaved time along with other unsaved progress. The chapter snapshot is set once at completion. Continued exploration increases only the cumulative total. [Implementation, measurement assumptions and tests](chapter-1-narrative-playtime.md)

## Battle suspension and interruption recovery — 2026-12-08

**Approved direction.** The [Chapter 1 implementation](battle-suspension.md) covers explicit suspension and records the remaining recovery and release verification. Applies to the family edition and any future commercial release. Existing exploration saves, three manual slots, separate autosave and portable JSON remain intact; verify their behavior rather than rebuilding them. Saving remains independent of healing and respawn checkpoints.

- Suspend & Quit is a separate single-use continuation, available at stable combat command-selection boundaries, not during action resolution or scripted dialogue. Persist successfully before returning to title; offer Resume Adventure. Consume the suspension only upon successful restoration, with an atomic or recoverable handoff so failure cannot strand the player. A later suspension replaces the earlier continuation.
- Preserve combatants, HP/MP, statuses and durations, round/turn order, selected commands, combo and once-per-battle flags, boss phases, pending script flags, encounter/exploration context and exact RNG state. Identical subsequent commands must produce identical results. Resume must not replay rewards, recruitment, Radiant Blade awakening or Gaunt phase transitions.
- Keep suspension separate from normal manual saves and portable exports. Do not overwrite manual saves. Ordinary saves cannot be created midbattle. Discourage casual rerolls, not deliberate local-file tampering; no server or mandatory connectivity.
- Desired follow-up: rolling automatic interruption recovery at safe combat boundaries, with committed action outcomes persisted before their presentation where feasible. Resume after tab closure, crash or power loss. Clear/invalidate battle continuation on victory, defeat or flee, coordinating with durable result saves to prevent duplicate rewards or resurrection of finished battles. Preserve a valid recovery path on write failure; handle version mismatch and corrupt records gracefully.
- Verify regular and scripted battles, deterministic RNG, partial command selection, statuses, Gaunt/Angel phase and combo flags, victory/defeat/flee, repeated suspend/resume, failed writes, interrupted restoration and legacy save migration. Test keyboard, controller and touch plus actual browser restart. Loading an older ordinary save remains allowed under existing rules.

Release planning: verify existing save-anywhere first; prioritize explicit battle suspension next. Automatic crash recovery is desired but secondary. Christmas inclusion is conditional on architecture review and save-integrity testing; no untested implementation is release-critical. Cloud saves remain a future consideration.
