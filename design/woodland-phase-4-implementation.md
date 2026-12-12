# Chapter 1 redesign · Gaunt’s Cave

Phase 4 completes the redesigned route from Rocky Foothills through Gaunt’s purification, Angel’s rescue and the deliberate Chapter 1 ending at Lyra’s bed. The original Willowbrook edition uses its existing cave layout, treasure, battle entry and save namespace.

The implementation starts at [Phase 3 merge `fa8b7fc`](https://github.com/iramler/paw-quest/commit/fa8b7fc4f268680fa74cec1f27fba883637ce7e5). The [approved design archive at `72109f4`](https://github.com/iramler/paw-quest/tree/72109f435e6effd5b91a000c89fe4366a9d3ca08/design/woodland-redesign) supplied the [cave script and mechanics](woodland-redesign/gaunts-cave.md), [Draft 2 collision blueprint](woodland-redesign/gaunts_cave_design_draft2.json), [technical map](woodland-redesign/gaunts_cave_design_draft2.svg) and [shrine approvals and purification limits](woodland-redesign/ancient-shrine.md). These four archived files are included verbatim. The ranger and Deep Woodland context comes from the approved regional narrative and the [Phase 1](woodland-phase-1-implementation.md), [Phase 2](woodland-phase-2-implementation.md) and [Phase 3](woodland-phase-3-implementation.md) reports.

## Geography and presentation

One 34 × 32 map has 319 traversable terrain cells after static blockers. Gaunt and captive Angel occupy two of those cells before purification. The three southern exit tiles lead to Rocky Foothills (36, 28) at elevation 2. Foothills T11 enters on (12, 30), a tile inside the cave. Recovery Spring and Shrine Alcove connect to the central living area and remain accessible before Angel’s cry. All walking and scripted routes use one elevation. The Chamber’s resting ledge is decorative and solid.

The before and after renders use the production Canvas painter. Stone, spring, ledge, scattered supplies, shrine and glow treatments are provisional in-engine artwork. Existing illustrated props and approved character artwork supply the remaining visuals. Readable landmarks close to the approved anchors guide exploration. The contents and placement of physical debris remain across purification. Violet shading recedes through the cave, the shrine remains intact with a small glow, and the spring’s appearance depends on difficulty and use.

| Whole cave before | Whole cave after |
|---|---|
| ![Production map before purification](playtest/woodland-phase-4/overview-before.webp) | ![Production map after purification](playtest/woodland-phase-4/overview-after.webp) |

| Area | Before purification | After purification |
|---|---|---|
| Entrance Cavern | [Daylight and minor habitation](playtest/woodland-phase-4/entrance-before.webp) | [Natural entrance](playtest/woodland-phase-4/entrance-after.webp) |
| Inner Cavern | [Belongings and resting ledge](playtest/woodland-phase-4/inner-before.webp) | [Belongings after purification](playtest/woodland-phase-4/inner-after.webp) |
| Shrine Alcove | [Crystal at first observation](playtest/woodland-phase-4/shrine-before.webp) | [Diminished crystal glow](playtest/woodland-phase-4/shrine-after.webp) |
| Recovery Spring | [Spring before use](playtest/woodland-phase-4/spring-before.webp) | [Spring after purification](playtest/woodland-phase-4/spring-after.webp) |
| Final Approach | [Angel’s distressed wibble](playtest/woodland-phase-4/approach-before.webp) | [Quiet passage](playtest/woodland-phase-4/approach-after.webp) |
| Gaunt’s Chamber | [Automatic confrontation](playtest/woodland-phase-4/chamber-before.webp) | [Gaunt and the rescued party](playtest/woodland-phase-4/chamber-after.webp) |

## Narrative and observations

| Event | Trigger and persistence |
|---|---|
| Arrival | The full walkable width of row 28 runs the approved Lyra and Halo introduction before purification. The flag commits after the dialogue closes. |
| Belongings | Inspect the footprint from an adjoining tile. The pre-purification exchange follows Robert’s consultation. Afterward, Lyra gives the approved observation about Robert’s relief. |
| Spring | Entering the spring area stages the one-time scene. Subsequent deliberate use follows the existing Easy full, Normal half-once-per-visit and Hard dry rules. Discovery alone leaves resources and checkpoint untouched. |
| Angel’s cry | The full walkable Final Approach crossing at row 13, x=17–19, stages Lyra and Halo, plays the distressed-wibble exchange and records completion. Control returns in the passage, where the player can turn back to the spring. |
| Confrontation | The chamber crossing at row 10, x=17–21, locks exploration, walks Lyra and Halo to their marks and presents the approved first or retry dialogue. Acknowledging the last page starts the encounter directly. The main confrontation retains the visual recognition of the captive and uses no additional choice. The original edition keeps its manual opening and retreat choice. |

The December 11 scene is the first automatic shrine observation in each applicable world state. Before purification it uses the newer entry text. After purification, with a prior observation, it uses the newer revisit text and inserts the older script’s Angel reaction after Halo’s response when Angel is present. First discovery after purification uses the December 10 first-inspection text, including Angel’s line when present. All three observations require completion of the dialogue. Interaction in that same visit gives the approved short repeat line. The earlier full inspections remain available as one-time deliberate examinations on a later visit in the corresponding state. After purification, the older repeat inspection requires a pre-purification observation, so Lyra’s comparison makes sense. Later repeat interactions use the short line. This trigger ordering preserves the approved wording and is the integration choice for review.

| Shrine history | Conversation when the player approaches purified Gaunt |
|---|---|
| Neither | Established remorse dialogue |
| Before only | Established remorse dialogue |
| After only | Established remorse dialogue |
| Both | Approved shrine conversation, available again on later visits |

The shrine does not create a journal task, affect the party’s resources, award XP or trigger a puzzle. Gaunt recalls what he did, regrets it and cannot explain his behavior. Radiant Blade breaks Gaunt’s corruption and weakens the cave’s effects. The shrine and larger network remain unresolved. Ordinary attacks still lead to the established awakening phase. Paw of Unity retains its separate role.

## Combat, saving and the return

The confrontation, Angel’s forced healing and knockout consequence, Gaunt’s frantic phase, the Radiant Blade awakening, result XP, remorse, naming and recruitment use the established story battle and result system. A defeat runs the existing recovery at home or the bound spring. Returning to the chamber triggers the shorter retry. Purification disables automatic confrontation, so later dialogue requires interaction. No encounter table or treasure point exists anywhere in the redesigned cave. Crossing T11 resets the encounter counter as an existing zone transition, while preserving the RNG stream. Travel within the cave accrues no regular encounter credit and cannot release a deferred woodland fight.

Angel uses the existing temporary-playable-party system. The rescue carries forward Angel’s captive resource fractions, shared level and XP progression, abilities, KO/recovery, party menu, movement and save rules. Permanent enhancements still apply to the designated characters. The return through the woodland, Elder Whiskerpaw report, parents’ homecoming and separate bedtime confirmation leave Lyra, Halo and Angel available together in Chapter 1 free exploration.

The redesigned edition remains on its existing version 1 save envelope. The same migration runs for autosaves, manual slots and JSON imports. In-bounds legacy positions use the deterministic area landing even if older terrain had shifted beneath them. Migration removes obsolete cave encounter progress, keeps the encounter RNG seed, active spring usage, quest and finale flags, bestiary, playtime, and all earned permanent stat changes including the old Strength Stone. Followers land with Lyra and resume following under the standard rules. The old spring checkpoint migrates to (6, 16), including when the saved position is outside the cave. No shrine history is inferred.

| Legacy map | Ordinary save placement |
|---|---|
| Entrance | (12, 30), before the arrival |
| Splitstone Cavern and Quartz Hollow | (15, 22), in the Inner Cavern |
| Deep Cavern | (18, 16), in the Inner Cavern south of the cry |
| Quiet Spring | (6, 16), beside the spring |
| Gaunt’s Chamber | (18, 14) before a first confrontation, (18, 11) before a retry, or (18, 6) if already purified |

As with the old edition, ordinary saves cannot capture a pending dialogue or scripted movement. Loading the automatic pre-battle backup returns the player to (18, 11) so crossing again can retry. Suspended Gaunt battles use the staged chamber position instead, preserving their current commands, RNG, phases and results. A suspended ordinary encounter from an old cave corridor can finish or be suspended again with its original encounter table as validation. This compatibility path cannot start a new routine cave battle. Development saves and battle continuations retain their separate slots.

## Music

| Area | Before purification | After purification |
|---|---|---|
| Entrance Cavern | Light | Original |
| Inner Cavern | Light | Original |
| Shrine Alcove | High | Light |
| Recovery Spring | Original | Original |
| Final Approach | Light | Original |
| Gaunt’s Chamber | Medium | Original |

All four Secrets of the Deep masters matched the approved recordings by SHA-256. The Light and High masters are promoted from the existing reference folder, with Light now named `cave_secrets_of_the_deep_light.mp3`. The redesigned edition uses a separate synchronized exploration group with the existing Web Audio looping and crossfade infrastructure. Each incoming arrangement seeks against the current musical position when available. Exact decoded endpoints differ slightly among the masters. Reload selects the track from the position and purification state, with a fresh playback cursor in a new page session. The Gaunt fight and results keep the existing audio overrides. Chromium verified decoding, loop source durations, cross-zone position offsets and transitions around the battle and Foothills exit. Listening on speakers remains outstanding.

## Progression with the shorter cave

From the repository root, run `node tools/measure-woodland-phase4.mjs 160 47300`. For matched Phase 3 results, run `node tools/measure-woodland-phase3.mjs 160 47300` in a checkout of `fa8b7fc`. Both use seeds 47300–47459, the same movement, seeded battles and coordinated ordinary and conserve Gaunt policies. The modeled journey starts after receiving Heartstone, includes Robert’s consultation, uses the cave spring on the first arrival, and stops at the first defeat. Phase 4 then simulates the direct route back with Angel, Whiskerpaw’s report, homecoming and the confirmed bedtime ending. It does not retry battles, farm fights, use field healing or flee. The separate Level 4 tactic probe spends spare Halo MP on Holy Light and retains the same healing choices. These are outcomes under fixed policies, and human results may differ.

The direct route stays on the main path. Intermediate includes the abandoned station, Hidden Hollow spring and damaged trees. Scenic adds the Beaver Workshop, berry, Billy, overlook and nest approach. Scenic + Nest also wins the optional encounter and takes Mightstone. The first two resource columns contain summed party HP and MP. The spring and boss approach have the same resources because cave travel has no encounters. Hard’s spring has no recovery effect.

| Difficulty | Route | Cave arrivals | Mean ordinary outdoor fights | Level at cave and boss | Cave entry HP / MP | After spring HP / MP | Beat Gaunt among arrivals | Completed at bed among 160 |
|---|---|---:|---:|---|---:|---:|---:|---:|
| Easy | Direct | 132 | 16.01 | L4 × 132 | 144.2 / 53.5 | 168.0 / 57.0 | 0/132 (0.0%) | 0/160 (0.0%) |
| Easy | Intermediate | 144 | 24.61 | L4 × 2, L5 × 142 | 184.8 / 48.0 | 193.6 / 60.9 | 115/144 (79.9%) | 115/160 (71.9%) |
| Easy | Scenic | 145 | 28.01 | L5 × 142, L6 × 3 | 170.8 / 36.4 | 194.5 / 61.1 | 119/145 (82.1%) | 119/160 (74.4%) |
| Easy | Scenic + Nest | 145 | 27.79 | L5 × 63, L6 × 82 | 193.2 / 50.6 | 208.7 / 63.8 | 135/145 (93.1%) | 135/160 (84.4%) |
| Normal | Direct | 132 | 16.01 | L4 × 132 | 144.2 / 51.4 | 168.0 / 57.0 | 0/132 (0.0%) | 0/160 (0.0%) |
| Normal | Intermediate | 144 | 24.61 | L4 × 2, L5 × 142 | 184.8 / 47.8 | 193.6 / 58.0 | 118/144 (81.9%) | 118/160 (73.8%) |
| Normal | Scenic | 145 | 28.01 | L5 × 142, L6 × 3 | 170.8 / 36.1 | 194.5 / 50.6 | 114/145 (78.6%) | 114/160 (71.2%) |
| Normal | Scenic + Nest | 145 | 27.79 | L5 × 63, L6 × 82 | 193.2 / 43.7 | 208.7 / 57.7 | 136/145 (93.8%) | 136/160 (85.0%) |
| Hard | Direct | 114 | 16.03 | L4 × 114 | 111.7 / 8.8 | 111.7 / 8.8 | 0/114 (0.0%) | 0/160 (0.0%) |
| Hard | Intermediate | 144 | 24.61 | L4 × 2, L5 × 142 | 142.4 / 8.0 | 142.4 / 8.0 | 0/144 (0.0%) | 0/160 (0.0%) |
| Hard | Scenic | 145 | 28.01 | L5 × 142, L6 × 3 | 131.1 / 4.2 | 131.1 / 4.2 | 1/145 (0.7%) | 1/160 (0.6%) |
| Hard | Scenic + Nest | 144 | 27.78 | L5 × 62, L6 × 82 | 122.6 / 5.3 | 122.6 / 5.3 | 9/144 (6.2%) | 9/160 (5.6%) |

| Difficulty | Route | Phase 3 wins among Gaunt arrivals | Phase 4 wins among Gaunt arrivals | Phase 4 levels after Gaunt | Phase 4 levels at Chapter 1 completion |
|---|---|---:|---:|---|---|
| Easy | Direct | 117/132 (88.6%) | 0/132 (0.0%) | — | — |
| Easy | Intermediate | — | 115/144 (79.9%) | L6 × 115 | L6 × 100, L7 × 15 |
| Easy | Scenic | 145/145 (100.0%) | 119/145 (82.1%) | L6 × 116, L7 × 3 | L6 × 9, L7 × 110 |
| Easy | Scenic + Nest | 145/145 (100.0%) | 135/145 (93.1%) | L6 × 53, L7 × 82 | L7 × 135 |
| Normal | Direct | 106/132 (80.3%) | 0/132 (0.0%) | — | — |
| Normal | Intermediate | — | 118/144 (81.9%) | L6 × 118 | L6 × 101, L7 × 17 |
| Normal | Scenic | 145/145 (100.0%) | 114/145 (78.6%) | L6 × 111, L7 × 3 | L6 × 9, L7 × 105 |
| Normal | Scenic + Nest | 145/145 (100.0%) | 136/145 (93.8%) | L6 × 54, L7 × 82 | L7 × 136 |
| Hard | Direct | 1/108 (0.9%) | 0/114 (0.0%) | — | — |
| Hard | Intermediate | — | 0/144 (0.0%) | — | — |
| Hard | Scenic | 43/145 (29.7%) | 1/145 (0.7%) | L7 × 1 | L7 × 1 |
| Hard | Scenic + Nest | 109/143 (76.2%) | 9/144 (6.2%) | L7 × 9 | L7 × 9 |

Matched direct, scenic and nest routes reproduce the Phase 3 outdoor battle counts and cave-entry levels. Removing roughly eight ordinary cave fights leaves those levels essentially unchanged through the short cave. The intermediate and scenic Normal routes meet the Level 5 approach target for nearly every arrival, and successful Normal parties finish Chapter 1 at Levels 6–7. The direct route misses the approach target across all three difficulties. Phase 3’s cave fights had raised every direct arrival that reached Gaunt to Level 5 or 6.

On Normal, the direct cohort arrived an average of 211.79 shared XP short of Level 5. None of the 132 Level 4 Normal direct arrivals won under the matched policy. The controlled Level 4 trials also produced zero wins in every difficulty with full or partial resources and each combination of Spiritstone and Mightstone. Three Holy Light reserves at full resources each yielded zero wins in 160 Level 4 trials per difficulty. This is strong evidence against relying on Level 4 entry without Power Slash or Healing Wave under the sampled policies.

At Level 5 on Normal with full resources, Mightstone increased controlled wins from 129 to 138 of 160. At 75% HP and 50% MP, wins increased from 3 to 8. Spiritstone produced identical Normal results to the corresponding group without it under this policy. The scenic-plus-Nest route combines attack and XP gains and must be interpreted separately from the controlled Mightstone comparison. Every simulated Gaunt victor reached Lyra’s bed under the return policy. Successful returns averaged approximately six additional outdoor encounters.

For a separate balancing session, test roughly 200–250 additional shared XP on the main route, concentrated in Deep Woodland or Rocky Foothills before entering the cave, then measure how often direct parties reach Level 5 and how much that helps Normal. On Hard, test additional ways to arrive with usable MP using the existing recovery and combat systems. The Hard cohorts entered with mean total MP between 4.16 and 8.79, and the Level 5 Normal resource probe shows why checking level alone is insufficient. Compare those trials against this report with the same seeds before choosing any tuning.

## Verification

- `npm test` passed all 275 tests and exercises all units and integration tests, including exact blueprint collision, reachability, optional branches, every trigger cut, completion-only history, conditional shrine dialogue, defeat and retry, suspension, original edition regression, migration, zone music and three-member exploration. Phase 4 adds twelve dedicated tests.
- `simulate.mjs`, `simulate-gaunt-route.mjs`, `simulate-gaunt-revision.mjs` and `simulate-angel-return.mjs` at 160 trials with seed 47300 produced byte-identical results against Phase 3 for the established combat policies. The 160-seed original finale-return pacing simulation also matched.
- The Chromium cave script uses normal production inputs, storage, Canvas, battle sequencing and audio. It starts with a Level 12 test party just outside the cave for the successful run, and a Level 1 test party at 1 HP and 0 MP for defeat. Locally fabricated test saves set these starting positions and resources. Controlled test time is accelerated and browser reduced motion is enabled. The successful return leg uses a raised encounter threshold so the story checks follow a stable route. The seeded simulation exercises that same return with ordinary encounters enabled.
- The Chromium harness covers keyboard and mouse, landscape virtual controls, simulated standard controller, shrine discovery and revisit, spring retreat after the cry, automatic confrontation, battle defeat and victory, suspension and consumption, conditional Gaunt dialogue, the woodland return, chapter completion, post-completion party inspection, manual save restoration and legacy JSON migration. The Phase 3 outdoor connection check and the original edition’s desktop, landscape touch and controller battle-suspension suite also passed against this branch.

Start `npm run dev`, then run `python3 tools/check-woodland-phase4.py` with Python Playwright and Pillow available. Optionally set `CHROMIUM` to a Chromium executable, `PAW_QUEST_CAPTURE` to a destination and `PAW_QUEST_CASES` to a comma-separated subset of `primary,controls,migration,atlas`.

## Developer playtesting

Open `/chapter1/?dev=1` and select **Playtest tools**. Choose a party level and, for cave fixtures, a difficulty and starting resource setting. Development data has a separate namespace from the ordinary Chapter 1 preview and Willowbrook. Use the normal Save and Load menus to test persistence within the active namespace.

| Fixture | What to exercise |
|---|---|
| Entrance and Inner Cavern | Walk north for the introduction. Face left beside the belongings. |
| Shrine before, revisit, and first discovery after | Walk right into the alcove. Compare observations, Angel’s reaction after rescue, and deliberate inspection after leaving and reentering. |
| Spring | Walk left and complete the discovery. Face the water to use it. Compare Easy full, Normal half and Hard dry with depleted resources. |
| Angel’s cry and Gaunt | Walk north for each trigger. Retreat to the spring after the cry. Repeat with a full party and with 1 HP and 0 MP. Suspend at a command boundary after entering Gaunt’s Chamber. |
| Post-purification Chamber and unlocked shrine conversation | Face Gaunt and deliberately interact. Walk to the shrine or out to the woodland with all three party members. |
| Migrated old spring, retry and completed saves | Compare landing, the spring checkpoint, the one-time historic Strength Stone, the retry trigger and the retained three-member party. |

Physical phone and controller testing and audible speaker review remain outstanding. The implemented environmental art and shrine sequencing are reviewable in the screenshots and fixtures. The broad balance decisions remain open. This branch is for review of the redesigned development preview.
