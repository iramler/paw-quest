# Chapter 1 woodland redesign · Phase 3

The redesigned preview now connects all eight outdoor regions and reaches the playable Gaunt’s Cave interior. Deep Woodland adds two party scenes and the southern exploration loop. Rocky Foothills adds three terrain heights, Billy, a scenic overlook and the optional Beetle Nest and Mightstone. The existing boss, rescue, return to Willowbrook and chapter-ending sequence remain in place.

## Playtesting guide

Run `npm run dev` from `implementation/woodland-phase-3` with Node 22 or later. Open [Chapter 1](http://127.0.0.1:8080/chapter1/), the [isolated playtest tools](http://127.0.0.1:8080/chapter1/?dev=1) or the [original Willowbrook edition](http://127.0.0.1:8080/willowbrook/). Continue a Phase 2 Chapter 1 save from the redesigned title or start a fresh adventure.

| Try | Route and expected behavior |
| --- | --- |
| Main route | Speak to Robert in Ranger Encampment, exit south to Gathering Grounds, and follow its main trail south to T9. Follow the trail east through Deep Woodland and use the ascending main trail through Rocky Foothills to reach Gaunt’s Cave. Robert’s consultation is checked at the cave gate. |
| Deep Woodland | Explore the optional northern clearing for the damaged trees. Cross the narrow central passage with Halo for the mandatory scene. Follow the southern loop for berry B12. After the rescue, reverse the route through Deep Woodland with Halo and Angel for the return scene. |
| Elevation | The northern and southern ramps each connect levels 0 and 1. The middle-eastern ramp connects levels 1 and 2. Walk between levels on each ramp and try the nearby cliffs. The playtest-only numbers indicate each tile’s logical elevation. |
| Billy and the overlook | Billy is near the entry trail at level 0. Compare his introductions with and without prior contact with either beaver. The overlook is off the upper trail near the cave. Interact deliberately and compare a first visit, a repeat, and the corresponding post-purification variants. |
| Beetle Nest | Detour to the quartz ledge by the southern ascent. Inspect the beetles and choose **Approach the nest** or **Step back**. The fight has one Iron Beetle and four Cave Beetles. Battle Settings offers **Suspend & Quit** during stable command selection. After winning, walk south across the former guard tile and inspect the golden stone separately. Save and reload to verify the +2 ATK and the remaining quartz. |
| Purification and completion | After completing the existing Gaunt battle and rescue dialogue, exit to Rocky Foothills and retrace the woodland path. Return to Whiskerpaw, speak to Lyra’s parents and use the bed’s chapter completion choice. Continue exploring and retry the optional content if it remains incomplete. |
| Save and audio | Save on either side of a slope and check elevation after Continue, manual load or JSON import. With music enabled, compare Gathering Grounds, Deep Woodland and Rocky Foothills. The original woodland recording returns in both new regions after purification. |

**Playtest tools** includes destinations for Deep Woodland, Rocky Foothills and the cave entrance, plus fixtures for each slope, both Deep Woodland scenes, the damaged trees, Billy and his bridge exchange, three overlook starts, the Beetle Nest and reward, Robert’s gate and the rescued party leaving the cave. Set a level before choosing a fixture. Development saves and suspended battles use separate slots.

## Approved geometry and renders

The base is [d6588ee](https://github.com/iramler/paw-quest/commit/d6588ee2de29f0a2f376e0d573c3a1b9e010193b), which merges [Phase 2 PR #100](https://github.com/iramler/paw-quest/pull/100). The design archive lives in [PR #97](https://github.com/iramler/paw-quest/pull/97). Relevant approvals, in order, are Deep Woodland narrative `b08db34`, Deep Woodland Draft 2 `1c731ed`, elevation rules `021bc22`, Billy `b04e7f3`, Beetle Nest `76b33d7`, Foothills environment and overlook `c67294d`, and Foothills Draft 2 `090b43b`. Both terrain grids, the elevation grid, footprints, slope edges and landmarks come from the detailed maps.

| Link | Approved outdoor anchors | Implementation |
| --- | --- | --- |
| T9 | Gathering (26, 37) ↔ Deep Woodland (4, 0) | Bidirectional |
| T10 | Deep Woodland (49, 19) ↔ Rocky Foothills (0, 19) | Bidirectional |
| T11 | Rocky Foothills (37, 28) ↔ existing cave | Cave arrival (1, 10) and upper foothills return (36, 28). The redesigned entrance uses Robert’s consultation. |

Deep Woodland is 50 × 42 with 780 connected walkable tiles. Every T9–T10 route crosses one of five central event tiles, with the northern damaged-tree clearing accessible before the event. The map has one berry and no additional treasure. Rocky Foothills is 38 × 42 with 614 connected walkable tiles before the guard and 630 after it. Both maps have a 64-step shortest path between their outdoor door anchors. Rocky Foothills has 18 approved safe coordinates around the nest. That footprint stays safe after victory.

| Whole-map render | In-game captures |
| --- | --- |
| [Deep Woodland](playtest/woodland-phase-3/deep-woodland-atlas.webp) | [Lyra and Halo in the central passage](playtest/woodland-phase-3/deep-woodland-unease.webp) |
| [Rocky Foothills](playtest/woodland-phase-3/rocky-foothills-atlas.webp) | [Billy](playtest/woodland-phase-3/billy-foothills.webp), [R1 northern slope](playtest/woodland-phase-3/foothills-slope.webp), [R2 southern ascent](playtest/woodland-phase-3/foothills-southern.webp), [R3 upper slope](playtest/woodland-phase-3/foothills-upper.webp) |
| Foothills landmarks | [Scenic overlook](playtest/woodland-phase-3/scenic-overlook.webp), [overlook after purification](playtest/woodland-phase-3/cleansed-overlook.webp), [Beetle Nest ledge](playtest/woodland-phase-3/beetle-nest-ledge.webp) |
| Battle controls | [Five desktop targets](playtest/woodland-phase-3/nest-five-targets.webp), [landscape touch](playtest/woodland-phase-3/nest-landscape-touch.webp) |

## Elevation, events and saves

- `src/engine/elevation.js` reads each tile’s integer level, defaulting to level 0 on existing maps. Shared cardinal movement and A* use the same edge rule. Two walkable tiles of equal height connect. An edge between different heights requires an explicit slope or stair. R1 connects (14, 10) to (15, 10), R2 connects (14, 34) to (15, 34) and R3 connects (28, 25) to (29, 25). All three are bidirectional. The wider painted slope corridors interpolate height without opening adjacent cliff edges.
- Ordinary followers follow legal edges. The scripted executor can move party members and named map NPCs through the same edges, applying NPC destinations as collision obstacles and persisting them if a scene moves an NPC. The renderer projects terrain slopes, character poses and props at a shallow scale and depth-sorts their projected positions. Interactions use the target tile’s level. Proximity definitions can optionally require a level. Explicit Phase 1 flight staging retains its established exception.
- Deep Woodland stages the original scene by stopping Halo and letting Lyra step ahead and return alongside Halo before the conversational beats. The return scene stages Halo and Angel independently. Both variants support approaches from either direction and the existing reduced-motion behavior. Their flags commit separately at the end of dialogue. The damaged trees use one shared inspection history, and the scratches and broken branches remain after purification.
- An encounter-enabled step into the Deep Woodland trigger earns ordinary credit exactly once. If the step makes a fight due, the counter records a deferred roll for that region. Scripted movement earns no credit. The scheduler releases the roll after the scene ends or staging safely cancels. A stable autosave can hold the deferred roll and restore it deterministically. Starting the fight consumes the pending roll through the regular encounter path.
- Rocky Foothills has no mandatory party scene. Billy’s acquaintance, return conversation and whether Lyra actually told him about the beavers are distinct flags. The overlook records separate pre- and post-purification inspections. One of two authored post-rescue introductions runs depending on previous visits. Missing companions use appropriate approved repeat narration where available and leave the introductory flags available.
- The nest can be inspected before combat. Retreating keeps the nest available. Victory records the guard’s defeat and opens its tile. Defeat follows the usual checkpoint rules. The golden stone is a separate one-time +2 ATK award, uses existing enhancement cues and leaves the quartz visible. The unmodified existing cave still contains its own side-room reward.
- Saves keep format version 1 and the existing edition and development namespaces. Old Chapter 1 saves derive height from their tile. New foothills saves record authoritative elevation for the party. A mismatched player elevation is rejected. Unstable movement, dialogue and battle handoffs keep their existing save locks. Scoped woodland validation covers the new scene and reward identifiers. Suspended nests validate the exact encounter group, game edition, RNG and command state through the existing single-use IndexedDB path.

## Music and presentation

| Region | Before purification | After purification |
| --- | --- | --- |
| Earlier woodland maps | Beneath the Canopy — Original | Original |
| Deep Woodland | Beneath the Canopy — Light Corruption | Original |
| Rocky Foothills | Beneath the Canopy — Medium Corruption | Original |
| Existing cave | Secrets of the Deep, with the existing Medium Corruption variant for Gaunt’s chamber | Secrets of the Deep |

The three files and manifest were copied verbatim from the approved ZIP. All four arrangements decode to the same 4,597,740 sample frames at 44.1 kHz per channel. The redesigned arrangements share one synchronization group. The mixer aligns each incoming source to the outgoing musical position and uses its existing 1.5-second crossfade. Web Audio loops the decoded recording at its boundaries without MP3 encoder padding. Browsers without Web Audio use the existing native audio path. The registry includes High Corruption for future use and selects it for no region. The original Willowbrook edition retains its existing streamed arrangement and settings.

Both maps shipped with provisional in-engine terrain and lighting, approved character art and beetle sprites. The eastern and overlook state-dependent lighting described in this historical pass was superseded by the [December 13 natural-atmosphere decision](decision-log.md#2026-12-13--chapter-1-natural-environmental-atmosphere). The approved terrain and dialogue remain authoritative. Technical choices include the cave’s return landing on the old exterior door, the existing Upper Woodland ordinary encounter table on both new maps, the exact visual height scale, and the labels for the nest’s commitment and retreat choices. Repeat nest inspection reuses Lyra’s closing warning. The damaged-tree inspection omits Lyra’s reference to the rangers when Robert’s explanation has not been heard. The cave gate reuses the existing journal reminder. No shop, new quest or additional spring is introduced.

## Progression and balance

On merge commit [`fa8b7fc`](https://github.com/iramler/paw-quest/commit/fa8b7fc4f268680fa74cec1f27fba883637ce7e5), `node tools/measure-woodland-phase3.mjs 160 47300` simulates seeds 47300–47459. It uses actual movement, seeded fights, level-ups, spring availability, party resources and the existing conserve strategy for Gaunt. It starts after the village introduction with the Heartstone. The direct route follows Robert and the main trail. The scenic route also visits the Gathering station, workshop, Hidden Hollow spring, damaged trees, berry, Billy, nest approach and overlook. A third route fights the nest and claims Mightstone. Runs stop at their first defeat. Escape, field healing, revisits and retries are outside this policy, so these results describe the policy and route rather than player win rates.

| Difficulty | Route | Reached cave / Gaunt, of 160 | Mean ordinary fights outdoors | Total HP damage / MP spent before Gaunt¹ | Won Gaunt² |
| --- | --- | ---: | ---: | ---: | ---: |
| Easy | Direct | 132 / 132 | 16.01 | 433 / 79 | 117 / 132 |
| Easy | Scenic | 145 / 145 | 28.01 | 346 / 90 | 145 / 145 |
| Easy | Scenic + Nest | 145 / 145 | 27.79 | 371 / 98 | 145 / 145 |
| Normal | Direct | 132 / 132 | 16.01 | 434 / 77 | 106 / 132 |
| Normal | Scenic | 145 / 145 | 28.01 | 346 / 78 | 145 / 145 |
| Normal | Scenic + Nest | 145 / 145 | 27.79 | 371 / 84 | 145 / 145 |
| Hard | Direct | 114 / 108 | 16.03 | 446 / 57 | 1 / 108 |
| Hard | Scenic | 145 / 145 | 28.01 | 376 / 62 | 43 / 145 |
| Hard | Scenic + Nest | 144 / 143 | 27.78 | 400 / 64 | 109 / 143 |

¹ Mean cumulative damage and MP expenditure among parties reaching Gaunt, across multiple fights and recovery opportunities. ² Victories among arrivals under the specified policy. Nest is excluded from ordinary fight counts.

| Normal route | Entrance | Gathering | Deep | Foothills | Cave rooms combined | Typical levels at Deep → Foothills → Cave → Gaunt |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Direct | 2.81 | 5.40 | 3.35 | 4.45 | 7.85 | 2 → 3 → 4 → 5 |
| Scenic | 2.81 | 13.01 | 7.77 | 4.43 | 7.85 | 3 → 5 → 5 → 6 |
| Scenic + Nest | 2.81 | 13.01 | 7.77 | 4.20 | 7.89 | 3 → 5 → 6 → 7 |

Ranger Encampment, Hidden Hollow and Beaver Workshop contribute zero ordinary fights. The direct route first reaches the existing cave spring. The scenic routes take one Hidden Hollow use and then the cave spring on Easy or Normal. Hard springs are dry. Successful Normal direct runs completed the boss at levels 6–7. Scenic runs usually finished at level 7. Adding the nest produced 75 level-7 and 70 level-8 completions on Normal. The direct approach sits below the target of roughly 30 ordinary encounters before the boss, while the sampled scenic route sits above it. Hard direct arrivals had little margin under this policy and warrant particular attention after the cave redesign.

In the isolated Nest test, level 3 parties with full resources won all 160 runs, while 15 of 160 lost at 65% HP and 60% MP. Levels 4–7 won every tested run at both starting resource levels. Rates were the same across difficulties with matched single-fight resources. At level 5 and reduced resources, the nest averaged 29 HP of incoming damage and 22 MP spent. The reward and the nest’s XP both contribute to the higher later levels on that route. A matched level-5 ordinary encounter against a Green Bramble and a Shadow-Touched Boar took two rounds and averaged 18 HP damage and 14 MP spent both with and without the permanent +2 ATK and +2 MP bonuses under this policy. Spiritstone still supplies two extra maximum MP, and different enemies or command choices can cross different damage and resource thresholds.

## Verification and handoff

- The full automated suite passes 263 tests, up from 251 on the starting main. New tests cover topology, actual and blocked elevation edges, scripted NPC navigation, save restoration, cave gating, conditional dialogue, deferred encounters, rewards, all five combat targets and recording verification.
- `npm run --silent simulate -- 1000 42 starting-resources` matched the starting combat output byte for byte across 60 scenarios and 60,000 trials. Combat rules and enemy definitions were preserved.
- Chromium passed the T9–T11 route, both visits to Deep Woodland, Billy, overlook, saves, cave return and synchronized audio assignment. The route used a raised test-only encounter threshold around the narrative checks. The seeded routes exercised ordinary fights with production encounter accounting. Nest checks included commitment, target selection, single-use suspension, victory at a fixed level-12 fixture, level-1 defeat, collection and reload. Touch checks covered landscape target five, all three slopes both ways, blocked cliff movement and manual reload. A standard simulated controller covered dialogue and battle navigation. Phase 2 field checks and the original Willowbrook suspension suite also passed.
- The browser checked decoded loop parameters and source alignment. Auditioning the join, crossfade and volume on physical speakers and mobile or controller hardware remains outstanding. The provisional cliffs and overlook also benefit from physical landscape playtesting.
- The branch is suitable for development playtesting. Review direct versus exploratory experience, revisit the unusually punishing Hard direct route, and verify resource levels and optional reward pacing when the shorter cave layout is available. Both existing public deployments keep their current release state.

Run the Chromium scripts with the development server and Python Playwright. Set `PAW_QUEST_CAPTURE` to a directory to regenerate the map renders and captures. Set `PAW_QUEST_CASES` to any comma-separated combination of `route,nest,controls,atlas` to narrow a run.
