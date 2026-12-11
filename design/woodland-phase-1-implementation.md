# Chapter 1 woodland redesign · Phase 1

For the expanded preview, see the [Phase 2 playtesting guide](woodland-phase-2-implementation.md).

## Run the preview

Check out `implementation/woodland-phase-1` and run `npm run dev` with Node 22 or later. Open [Chapter 1](http://127.0.0.1:8080/chapter1/) for a normal run, [Chapter 1 playtest tools](http://127.0.0.1:8080/chapter1/?dev=1) for quest fixtures, or [Willowbrook](http://127.0.0.1:8080/willowbrook/) for comparison.

The implementation is on [PR #99](https://github.com/iramler/paw-quest/pull/99). Both entry points can run from a static HTTP server with the repository root as the document root. The public Willowbrook edition remains available. The intended GitHub Pages path for the redesign is `/paw-quest/chapter1/` and publishing is pending approval. This build is ready for a three-region playtest. The normal redesigned route currently reaches Robert’s consultation and the Gathering Grounds boundary.

| Try | What to check |
| --- | --- |
| New Game | Visit Whiskerpaw, talk to Hazel, and check the rustling bush. Bring Halo to Whiskerpaw for the Heartstone and tutorial, then speak to Buck to leave the village. |
| Woodland Entrance | From the village take the east exit. Visit the Trail Keeper in the west, cross both bridges, and inspect the oak, sign, and sun-warmed rock. Talk to Grayson east of the main bridge. Harvest three bushes along the northern loop, meadow, and southeastern branch. |
| Brookside Trail | Take either south exit from the Entrance. Speak with Mary by the herbs. Follow the east bank north of the stepping stones and interact at the Reflection Scene prompt. Inspect the fallen tree on the western bank. Cross the stepping stones normally and look for four more bushes. |
| Ranger Encampment | Take the eastern exit on the Entrance’s main trail (T2). Robert is on the left near the camp entrance. Finish his consultation and open the journal to see the new objective. Henry, George and Martha are optional. Inspect the campfire, the map table and the sign. The south exit at T5 shows the Gathering Grounds boundary message. |
| Optional clearing | Choose **Before fighting the optional miniboss** in the playtest tools, or follow the rocky path south on the Brookside west bank. Interact with the boar. Its battle is scripted. Win, walk into the clearing, and interact with the stone separately. Try the stone scene both with and without Mary's introduction. |
| Post-purification | Choose **After Gaunt’s purification**. Revisit Brookside and the guarded clearing, then return to the village for Hazel and Grayson. **After Chapter 1 completion** starts in the village with Angel and the completed journal. |
| Persistence | Inspect the oak and sun-warmed rock, reload Continue, and check their repeat narration. Save to a manual slot and export that slot. After consulting Robert, reload and verify the cave objective in the journal. Cross a map boundary, reload, and revisit a picked bush or collected stone. Export a JSON save and import it in the same edition. Try both directions of cross-edition import. Suspend a battle from Battle Settings and resume from the title. |
| Other inputs | In the existing landscape interface, use keyboard or mouse, a controller, or the virtual touch pad to move, interact and advance dialogue. Reduced motion skips the staging interpolation while retaining the same scene pages. |

**Playtest tools** offers **Camp before consulting Robert**, **Camp after consulting Robert**, both Henry introductions, **Camp after purification**, a variant where Henry was previously met, and **Camp after Chapter 1 completion**. These fixtures are available from the development title or game menu. These fixtures reset the selected playtest adventure. The level field defaults to 5 at the title. Development saves, imports and suspended battles are isolated from normal adventures. The full route to Gaunt remains dependent on the unfinished regions.

## Integration and implementation

[PR #97](https://github.com/iramler/paw-quest/pull/97) owns the approved design archive. Phase 1 starts from `main` at `fd2cdaf`, which includes the single-use battle suspension from PR #96 and the public development journal from PR #98. The implementation uses the reviewed geometry and authored dialogue at `b10e4ae`, plus Buck’s mandatory farewell addition and the post-consultation journal objective from `d23f1e6`. The camp uses the dialogue, environmental design and detailed technical map reviewed at `c9b5fa5`. The detailed map files override the regional draft where a local detail differs. The design PR can be reviewed independently.

| Files | Role |
| --- | --- |
| `chapter1/index.html`, `src/data/game-editions.js` | Second entry point and edition-specific maps, names and storage keys. Both entry points share the same game module and committed assets. The original keys and portable save format remain compatible with existing saves. Redesigned JSON and suspended-battle payloads carry an edition marker. Player accessibility and audio preferences use the shared settings. |
| `src/data/woodland-phase1-layouts.js`, `src/data/woodland-phase1.js` | Detailed map terrain, exact source exit and object coordinates, encounter eligibility, and state-dependent collision. Arrivals land one step inside the paired exit so players can immediately reverse direction. |
| `src/data/woodland-phase1-dialogue.js`, `src/data/ranger-encampment-dialogue.js`, `src/engine/woodland-phase1.js` | Approved dialogue and state branches, Robert’s consultation, standard foraging, enhancement awards and persistent inspection history. First visits with missing required companions use approved repeat narration or a short fallback. |
| `src/engine/willowbrook.js`, `src/engine/woodland.js`, `src/engine/battle-continuation.js`, `src/engine/calculations.js`, `src/engine/playtime.js`, `src/data/stat-enhancements.js` | Edition-aware quest routing, save validation, encounter counters, suspension and permanent bonuses. Berry and stone use the established party stats and checkpoint systems. Future stone types can register a supported stat and tier when approved. The first chapter-completion autosave records both playtime values from the same clock sample. |
| `src/ui/willowbrook.js`, `src/ui/willowbrook-art.js`, `src/ui/mode-d-ground.js`, `src/ui/woodland-phase1-art.js`, `src/ui/woodland-staging.js`, `src/ui/stat-enhancement-art.js`, `src/ui/encounter-intro.js` | Shared input and exploration UI, provisional terrain and props, scripted poses and reflected sprites, enhancement effects and safe-area approach staging. Scripted movement affects display poses and keeps the saved tiles and formation authoritative. |
| `src/ui/playtest-tools.js`, `src/ui/woodland-playtest.js`, `tests/woodland-phase1.test.js`, `tests/playtime.test.js`, `tools/check-woodland-phase1.py` | Quest fixtures, development travel, edition/suspension tests, reachability checks and progression regression coverage. |

### Map boundaries and provisional encounter pacing

| Connection | Source anchor | Phase 1 behavior |
| --- | --- | --- |
| T1 | Entrance (0, 17) | Willowbrook Village |
| T2 | Entrance (47, 12), Encampment (0, 12) | Bidirectional camp connection |
| T3 | Entrance (25, 33), Brookside (25, 0) | Central connection |
| T4 | Entrance (47, 30) | Gathering Grounds boundary |
| T5 | Encampment (13, 23) | Gathering Grounds boundary |
| T13 | Entrance (43, 33), Brookside (43, 0) | Eastern connection |
| T6 | Brookside (47, 20) | Gathering Grounds boundary |

The unfinished destinations show an exit message and allow immediate retreat. Later transitions remain in the regional blueprint. The 99 walkable west-side Entrance tiles and bridge decks preserve the current encounter counter. All three maps share the woodland region. The 228 reachable camp tiles are safe and entry, exploration and departure preserve the encounter counter, recovery-visit history and checkpoint. Robert’s consultation sets the saved `rangers` flag on the final dialogue page. Woodland travel remain available before consultation. Entrance uses the original Lower Woodland table and Brookside uses the original Middle Woodland table, with half-step credit on trail tiles and the original encounter modifiers of 0.84 before purification and 0.5 afterward. This is a provisional tuning baseline. The tests reach 718 Entrance tiles before Grayson moves, 583 Brookside tiles with the guard, and 629 after the guard. Brookside's designed optional area accounts for the 46-tile difference. These maps provide no recovery springs.

### Provisional assets and creative decisions

- The camp uses the exact approved footprints and NPC placements. Tents, the campfire, the map table and the three crates use provisional Canvas art. The sign reuses the committed illustration. George uses the `beaver-a` sprite shown in the approved map. Henry shares Buck’s existing sprite and has no dedicated portrait.
- Terrain, stream banks, bridge decks, stepping stones, foraging berries, herbs, and the stone and reflections use Canvas art. The oak, woodland sign, warm rock, and fallen trunk use existing committed illustrations at map-specific scales. Final art and scene choreography remain open.
- Grayson stands one tile north of Hazel in the village as an implementation choice. His woodland and village interaction flags are independent. The scripted Shadow-Touched Boar and regular Shadow-Touched Squirrel and Songbird retain their combat records and existing art pending approved replacements.
- Whiskerpaw's instruction to ask the rangers required provisional wording. His older direction to find Gaunt first conflicts with the newer ranger-first progression. The redesign replaces it with “The rangers know these woods well. Ask them at their encampment if they can help you find Halo’s friend.”
- Mary treats completed warnings from the Trail Keeper or Grayson, or Robert’s consultation, as equivalent knowledge of unusual behavior. Her first-meeting fallback introduces the Spiritstone with “I found a Spiritstone in a clearing nearby.” When the guard survives she adds “A particularly strong monster is still near the stone. Be careful if you go that way.” The explanation of the stone and safe-to-collect reminder reuse approved lines. Subsequent reward visits reuse her approved closing wish.
- A first post-rescue interaction with the oak, warm rock, or fallen tree uses approved repeat narration. For the reflection the fallback is “The brook flows quietly past the bank.” The medicinal herb interaction uses “Medicinal herbs grow near the brook.” Post-rescue conversations with missing companions use compatible portions of the approved dialogue. A Trail Keeper first met after rescue comments on the woodland without implying an earlier conversation.
- The older beat described the boar shaking off its shadow. The newer purification limits require Radiant Blade for purification, so defeating the Phase 1 guard instead displays “The boar retreats from the clearing.” No individual combat attributes change with purification. Spiritstone remains the working name pending final enhancement terminology and artwork.

### Inspection save recovery

The oak and rock scenes wrote `ancient-oak` and `sun-rock` into saves. The validator expected `oak` and `rock`, so Continue, manual reload and JSON import could reject those saves. The validator now derives one-time inspection IDs from the map objects and reads the former `oak` and `rock` aliases as their canonical IDs. Existing saves containing the IDs written by the scenes load as they are. Unknown flags, duplicate history, invalid berry IDs and cross-edition saves are still rejected. Round-trip tests cover the oak, rock, Reflection Scene, fallen tree, and NPC history.

## Validation

- The previous PR head passed 228 tests. The inspection correction passes 232 tests, and the encampment integration brings the suite to 238.
- The existing seeded simulation ran 60 scenarios with 1,000 trials per scenario at seed 42. Its output matches the baseline byte for byte.
- `python tools/check-woodland-phase1.py` passed in Chromium against the local server. It covers both entry points, compatible and incompatible JSON imports, manual saves and autosaves, scripted flight, the reflection scene, boar suspension in IndexedDB and the single-use resume, Spiritstone persistence, oak and rock save recovery, Robert’s consultation through normal travel, entrance return with the same encounter counter, post-purification dialogue, landscape virtual touch at the campfire and T5, and simulated standard controller input with Henry. Run this with the server already running and Python Playwright with Chromium installed. Set `PAW_QUEST_CAPTURE` to a directory to inspect the optional screenshots.
- `python tools/check-battle-suspension.py` passed on the original Willowbrook route, including desktop, landscape touch, and simulated controller at Gaunt.

## Next implementation phase

Build the Gathering Grounds once its detailed map is approved. Connect T4, T5 and T6, then playtest encounter spacing and recovery on the main route. Use the saved Robert consultation flag when the redesigned cave entrance is implemented.
