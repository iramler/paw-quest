# Chapter 1 woodland redesign · Phase 2

For the full outdoor route, see the [Phase 3 playtesting guide](woodland-phase-3-implementation.md).

The Chapter 1 preview now connects six woodland maps. A normal adventure can travel from Willowbrook Village through Robert’s consultation to Gathering Grounds, Hidden Hollow and Beaver Workshop. The playable route reaches the Deep Woodland development boundary. Gaunt’s redesigned route, Rocky Foothills and the region beyond the unfinished bridge remain in design.

## Playtesting guide

Check out `implementation/woodland-phase-2` and run `npm run dev` with Node 22 or later. Open [Chapter 1](http://127.0.0.1:8080/chapter1/), [Chapter 1 with playtest tools](http://127.0.0.1:8080/chapter1/?dev=1), or [the original Willowbrook edition](http://127.0.0.1:8080/willowbrook/).

| Try | What to check |
| --- | --- |
| Reach the woodland normally | Start a new adventure. Visit Whiskerpaw, speak to Hazel, find Halo in the rustling bush and return to Whiskerpaw. Complete the Heartstone and tutorial sequence and speak to Buck. Leave Willowbrook east and follow the main trail across the Entrance to the east exit. Speak to Robert in camp and confirm the cave objective in the journal. Leave camp through its south exit to Gathering Grounds. |
| Explore Gathering Grounds | Follow the main trail toward the southern Deep Woodland boundary. Read the signs, visit the three botanical clearings and look for three berry bushes. Inspect the station on the east side. Return after talking to George or Robert with a fresh inspection history to see how Lyra interprets the scene. The western exits lead back to Woodland Entrance and Brookside Trail. |
| Enter Hidden Hollow | Take the southwestern branch of Gathering Grounds. There is room to turn around on the winding entrance trail. With Halo, walk south past the approach to start the friendship scene. Complete it, save, reload and leave by the same trail. Returning will let you move normally. Deliberately inspect the clearing for the repeat narration. |
| Use the spring | From the clearing follow the path west to the spring. On Normal, use it and advance the separate checkpoint notification. Walk back to Gathering Grounds, return and inspect the still-water spring again. Compare Easy and Hard in the difficulty-specific fixtures. Normal replenishes after leaving and reentering the woodland zone, such as a return trip to the village. |
| Compare the two reunion scenes | Under **Playtest tools**, choose **Hidden Hollow reunion after a prior visit** or **Hidden Hollow first visit after purification**. Walk one tile down. Watch Halo and Angel lead the way in the former, then save when the conversation ends. **Hidden Hollow after the reunion** puts you by the same trigger with the reunion completed. |
| Visit Beaver Workshop | Take the eastern branch from Gathering Grounds. Speak to each beaver independently, then inspect the bridge and try to walk onto the exposed frame. Use the acquainted and unacquainted post-purification fixtures to compare the shared first conversation. Both speakers have individual repeats afterward. Both remain available after chapter completion. |
| Check boundaries and saving | Inspect the Deep Woodland exit, dismiss the message and walk back. Pick a bush, use a spring or complete a scene. Try Continue, a manual save, and JSON export/import. Compare the original on its own URL and save slots. |

Open **Playtest tools** from the title or pause menu in development mode. The state picker includes station visits with and without gatherer knowledge, first and repeat Hollow visits, both reunion variants, all spring states, workshop meeting histories and post-completion exploration. Destination shortcuts cover all six maps. Trigger tiles show only in development mode. While a route is staged, dots show the remaining planned actor tiles. Fixtures replace the selected development adventure and use development-only save slots and battle suspension storage.

The same controls apply in the new maps. For example, use the arrow keys or directional pad to walk, **Z** or the equivalent **A** button to interact, and **Esc** or **Menu** to pause. Use the virtual directional pad and action buttons in landscape touch. Keyboard, pointer and controller settings carry over from Phase 1.

## Design sources and connections

Based on `main` at [7310105](https://github.com/iramler/paw-quest/commit/731010561a50e85e40b8299125ef1fd6f0863462), which merges [Phase 1 PR #99](https://github.com/iramler/paw-quest/pull/99). The technical maps and authored scripts come from [f481d70](https://github.com/iramler/paw-quest/commit/f481d706a3610a81dd42999409774a3727880e43) on [design PR #97](https://github.com/iramler/paw-quest/pull/97). The detailed layout controls local geometry. All coordinates below are zero-based. Arrivals follow Phase 1’s convention of landing one tile inside the destination.

| Link | Approved anchors | Result |
| --- | --- | --- |
| T4 | Entrance (47, 30) ↔ Gathering Grounds (0, 6) | Bidirectional |
| T5 | Encampment (13, 23) ↔ Gathering Grounds (13, 0) | Bidirectional |
| T6 | Brookside (47, 20) ↔ Gathering Grounds (0, 30) | Bidirectional |
| T7 | Gathering Grounds (11, 37) ↔ Hidden Hollow (11, 0) | Bidirectional |
| T8 | Gathering Grounds (39, 13) ↔ Beaver Workshop (0, 13) | Bidirectional |
| T9 | Gathering Grounds (26, 37) | Development boundary. Acknowledge the message and walk back from the same tile. |
| T12 | Beaver Workshop, beyond the bridge | Inaccessible. The finished decking ends before the exposed framing and visible opposite bank. |

Gathering Grounds is 40 × 38 with 777 reachable tiles, three berry bushes and an encounter table. Hidden Hollow is 22 × 18 with 98 reachable tiles, one bush and one spring. Beaver Workshop is 24 × 24 with 107 reachable tiles, two beavers and the inspectable unfinished bridge. Hollow and Workshop are safe maps. All six maps share the woodland encounter counter and recovery visit. Only an available Hidden Hollow spring changes its recovery checkpoint.

## Trigger lifecycle and tile movement

- `src/engine/pathfinding.js` provides deterministic cardinal A* with a Manhattan heuristic, a stable tie order and multiple legal goals for interaction approaches. The current map’s walkability supplies terrain, objects, NPCs and state-dependent collision. Callers can supply additional dynamic blockers. A route is returned as directions. An unreachable goal returns `null`.
- `src/engine/proximity-events.js` evaluates map event definitions after a successful ordinary step crosses from outside to inside. A definition includes a stable event ID, exact tiles, prioritized scene variants, eligibility, movement staging and any persistent completion flag. Hidden Hollow uses (11, 8), (12, 8) and (13, 8). Every route from the entrance to the friendship clearing crosses those tiles.
- `src/engine/scripted-movement.js` preflights each actor’s route and applies one legal cardinal step at a time during the ordinary animation loop. Lyra uses the exploration step and can retain natural follower movement. Each companion can also move independently. Scripted ownership blocks ordinary movement and menu requests. It suppresses nested events, encounter accounting and map transitions. Future player-directed navigation can consume the same routes through ordinary travel, preserving encounter, transition and trigger rules and allowing manual input to interrupt it.
- Dialogue opens after the last step settles. The event commits its flag and autosaves only after the final page is acknowledged. The actual party tiles and facing are authoritative both during rendering and in the resulting save. Reduced motion stages those same steps in one frame, so arrival and dialogue stay consistent. An unreachable route, changed eligibility or a newly obstructed step leaves the party at its last legal tile and releases movement without awarding completion or replacing the autosave.
- Stable exploration can save normally. Active staging and dialogue retain the existing save lock. A load inside the trigger area is inert until a fresh crossing. The player can step out and back in, or deliberately inspect the clearing. Completed scenes never replay automatically. A reunion can still activate after the original scene has completed.

## Dialogue, recovery and saves

- Gathering station history is independent of gatherer knowledge. Robert’s consultation and George’s pre-purification explanation convey that knowledge. Martha’s approved lines leave the flag alone. A Phase 1 save with Robert’s existing `rangers` flag already carries the knowledge implied by his dialogue. George does not satisfy the journal’s mandatory consultation.
- Hidden Hollow tracks the original friendship and the reunion separately. First pre-purification viewing requires Halo. Post-purification variants require Halo and Angel and select C or D from the original scene flag. A deliberate inspection with missing companions uses the approved neutral narration. The original scene uses the approved resting-against-a-tree fallback with the existing crouched pose and adjusts only the sitting and standing beats. The scene’s effects are dialogue, movement and history.
- Easy restores full HP and MP on every spring use. Normal restores half of each maximum, rounded up and capped, once per woodland visit. Normal consumes a use even at full resources. The depleted pool retains water without its shimmer. Hard displays a dry spring and leaves resources and checkpoint unchanged. Available springs notify the player separately when setting the checkpoint at (10, 12). The ordinary defeat handler returns the party there. Neither scene affects resources or spring usage.
- Each beaver tracks its initial pre-purification conversation separately. Either can deliver the shared post-rescue conversation for prior acquaintances or first meetings. If Halo or Angel is absent, each uses its approved post-purification repeat and leaves the shared scene available.
- Inspection and event completion IDs are derived from map and event definitions. The save reader still rejects unknown flags, invalid spring keys and active scripted event data. No schema or namespace migration is needed. Valid Phase 1 saves retain their prior history and implicitly start with the new flags unset. The Phase 1 oak and rock normalization remains in place. Original Willowbrook save keys and JSON compatibility, redesigned save keys, playtime, checkpoint history and battle suspension are unchanged.

## Pacing and provisional presentation

Gathering Grounds uses the existing Middle Woodland encounter table and Phase 1 difficulty and purification modifiers. Main trail steps earn half encounter credit. Side routes and open ground earn full credit. No enemies, enemy stats or combat mechanics changed.

`node tools/measure-woodland-phase2.mjs` measured 200 seeds on Normal (42000–42199), starting at the cleared village gate with a level 1 party. All fights were credited as wins to estimate available XP. The level column is a pacing estimate.

| Route milestone | Cumulative manual steps | Encounters (range, mean) | Estimated level | Recovery used |
| --- | ---: | --- | --- | --- |
| Ranger Encampment via T2 | 52 | 2–3, 2.84 | 1 | None |
| Gathering Grounds via T5 | 75 | 2–3, 2.84 | 1 | None |
| Deep Woodland boundary, direct | 123 | 7–9, 8.22 | 2–3 | None |
| Gathering station, exploratory | 110 | 5–7, 5.76 | 1–2 | None |
| Workshop bridge via station | 129 | 5–7, 6.24 | 1–2 | None |
| Hidden Hollow spring via both stops | 211 | 10–13, 12.34 | 2–3 | One Normal use |
| Deep Woodland boundary via all stops | 255 | 14–17, 15.85 | 3–4 | One Normal use |

The Hollow milestones include six additional staged Lyra steps with no encounter credit. The direct route bypasses recovery. The exploratory route earns more experience and gives access to healing. Evaluate both routes when the path to Gaunt exists, along with the full-chapter Normal target of about 30 ordinary encounters and level 5.

Forest, props, workshop framing and spring effects use provisional Canvas artwork with the approved footprints and committed sprites. Gathering Signs use the concise geographic wording marked provisional in the approved map and omit Hidden Hollow. The spring shoreline presentation and three botanical clearings can accept finalized art without changing walkability.

## Verification and readiness

- The full Node suite passes 251 tests, up from 238 on the starting `main`. New coverage includes exact mapped terrain, connected tiles, all regional crossings, normal encounter and spring rules, checkpoint defeat, every conditional conversation, persistent saves, deterministic route selection, and event locks and staging failures.
- The established simulation command `npm run --silent simulate -- 1000 42 starting-resources` produces byte-identical JSON to `main` across 60 scenarios and 60,000 trials. The output SHA-256 is `d4208910fa6fe1a8ca86458e230b5d1c05a01d1f155411e068ed90cd5b1b8fa7`.
- Headless Chromium ran `tools/check-woodland-phase2.py`, `tools/check-woodland-phase1.py` and `tools/check-battle-suspension.py`. The Phase 2 desktop route began at the cleared village gate, used normal movement and Robert’s consultation, and traversed all three new regions. This browser case raised its encounter threshold to isolate travel and dialogue. The Node suite and seeded routes exercised ordinary encounters separately. Chromium also verified the reduced-motion reunion through landscape touch and the alternate reunion through a simulated standard controller. Earlier Phase 1 interaction, JSON isolation and IndexedDB battle suspension cases passed in both editions. Run the browser scripts with the local server already running and Python Playwright with Chromium installed. Physical touch and controller hardware remain untested.
- The six-region branch is ready for development playtesting and review. The two existing public URLs were independently reachable. Their deployment remains untouched and does not serve the Phase 2 branch. Continue with approved Deep Woodland, Rocky Foothills and cave layouts when available. Apply Robert’s saved consultation at the eventual cave entrance, and then assess encounter pacing and recovery from the village through the boss.

## Browser captures

[Gathering Grounds station](playtest/woodland-phase-2/gathering-grounds.webp) · [Hidden Hollow spring](playtest/woodland-phase-2/hidden-hollow.webp) · [Hidden Hollow scripted walk](playtest/woodland-phase-2/hidden-hollow-scripted-walk.webp) · [Beaver Workshop bridge](playtest/woodland-phase-2/beaver-workshop.webp)
