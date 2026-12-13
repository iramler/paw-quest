# Chapter 1 Christmas release completion

Branch `implementation/chapter1-release-completion` starts from main at `9a2b3849f000b3894421f5cd7e85aba7ee8e094e`, including merged PR #111. The initial documentation checkpoint was brought forward to that baseline before the implementation milestones. Scope is the redesigned `/chapter1/` edition and the three approved release essentials. The original `/willowbrook/` edition remains playable with its own save namespace.

## Progress

- [x] Confirm the approved map and text-free ending artwork and integrate optimized copies.
- [x] Enable 13 new departure tiles across seven broad approaches. Verify all external activators, repeat crossings, narrow passages and the Buck and ranger gates.
- [x] Open the signed map from the existing Whiskerpaw desk interaction and preserve the prior field state.
- [x] Trigger the illustrated ending after the existing bedtime story, persist completion, offer manual slots and continued exploration, and add title replay.
- [x] Exercise autosave failure, save cancellation and overwrite, older and imported completed saves, and read-only retrospective viewing.
- [x] Capture production evidence, compare rendering cadence and update the release checklist and decision log.
- [x] Pass the deterministic redesigned New Game through post-completion movement and its second manual save.
- [ ] Creator reviews the pull request and then performs a fresh Playthrough 3 on the merged release candidate.
- [ ] Test physical controllers, headphones, Android Chrome and iOS Safari. Confirm the deployed candidate on the intended Christmas device.

## Wide transitions

| Connection | Expanded departures | New tiles |
|---|---|---:|
| T1 | Willowbrook east road and Woodland Entrance west road | 3 |
| T2 | Woodland Entrance east trail and Ranger Encampment west trail | 5 |
| T3 | Woodland Entrance south trail to Brookside | 2 |
| T13 | Brookside north trail to Woodland Entrance | 1 |
| T5 | Ranger Encampment south trail to Gathering Grounds | 2 |

The trail painter and the door definitions share the continuous inboard dirt lanes. Each landing is one cell inboard. Matching parallel lanes preserve lateral position. Unequal widths use the closest valid lane, which leaves Buck’s occupied tile and the narrow Brookside bridge clear. The 12 newly walkable boundary cells are only the endings of already traversable, painted woodland lanes. Willowbrook’s second lane was already walkable. No interior sills, cliff apertures, elevation routes or authored encounter placements changed. [Exact lane and landing inventory](artwork-qa/chapter1-release-completion/transitions.md)

## Approved illustrations

| Use | Creator master | Deployed image |
|---|---|---|
| Whiskerpaw’s map | `whiskerpaw-map-master.png`, 1536 × 1024. Signed by Elder Whiskerpaw. Source SHA-256 `cb1cc4fe6b9d86aaa71634c9697646588705e05bf04170f8055df9702257975c`. | [whiskerpaw-regional-map.webp](../assets/chapter1/whiskerpaw-regional-map.webp), 905,232 bytes, WebP quality 94 |
| Chapter 1 ending | `Paw Quest Woodland Celebration.png`, 1672 × 941. Lyra, Halo and Tibbons in a bright woodland with a gold frame. Source SHA-256 `1f40a1ca64d0c1db5ab72dac86c4f02f3a6a64cae7e51096339b7161863fe949`. | [woodland-celebration.webp](../assets/chapter1/woodland-celebration.webp), 392,212 bytes, WebP quality 92 |

Both files retain the master dimensions, framing and artwork. The original PNGs total 7,002,419 bytes. The WebP encodings total 1,297,444 bytes and load on demand.

### Desk interaction

The existing **Map table** prompt and its description introduce the viewer. The small parchment already on the approved desk is the visual cue. The viewer fits the whole 3:2 illustration, provides a two-times zoom for the lettering and restores the field on close. Scroll, directional input or a swipe pans the zoomed illustration. Fit Map restores the complete view. The desk is inspectable before and after the story conclusion. The inspection remains descriptive in the original edition.

### Ending and save boundary

The final bedtime dialogue and home location stay as authored. When the final page closes, the redesigned edition uses the existing fade and persists the existing `finale: "complete"` flag together with the playtime ledger before presenting the ending. If the write fails, the player can retry, export the completed game, or keep exploring in the active session. No save revision or independent “ending seen” flag was added. A completed save already represents the settled bedroom state and skips automatic presentation on subsequent loads.

The canvas gives way to the approved 16:9 illustration with runtime text. Live buttons are stacked on desktop and arranged in two short rows on compact landscape screens. Continue Exploring has default focus. Save Game uses the existing three manual slots and overwrite prompt, with success and cancellation returning to the ending. The separate Return to Title confirmation is available once the completion autosave has succeeded. Continue Exploring resumes the same playable bedroom. Players retain the post-purification world and can complete optional activities.

The live reveal uses the existing Chapter Complete stinger and **Paws of Triumph**. The music manager uses its normal 1.5-second crossfade and the approved loop from approximately 1.91 to 17.15 seconds. Audio follows the existing music and sound-effect controls. Reduced Motion removes the fade and interface reveal. The playtime clock pauses during the presentation and its save and confirmation screens.

**View Ending** appears when the current edition can validate a completed autosave or one of the three slots. A valid completed JSON imported into the current browser session also qualifies. Saving that game to an ordinary slot makes replay available across sessions. Replay offers Return to Title, uses the same artwork and warm loop, and does not show the live stinger or manipulate save progress. Tibbons appears only in the illustration. [Save and compatibility details](chapter-1-narrative-playtime.md#illustrated-completion-and-saved-exploration)

## Verification

| Check | Result |
|---|---|
| `npm test` | 302 passing. Targeted tests cover widened collision geometry and desk dialogue in both editions. The game-shell check allows the single redesigned-only stylesheet while continuing to compare the rest of the shell. |
| `node tools/chapter1-transition-inventory.mjs` and `python tools/check-phase3b-batch2.py --output <scratch-directory>` | 43 external activators, 45 eligible approach vectors, all five internal cave passages and 16 paired cave adjacencies. Lock checks, arrivals, repeated crossing and production evidence. The historical Batch 2 geometry-equality comparison was omitted because the new exit cells are an approved geometry change. |
| `python tools/check-chapter1-release-completion.py` | Desktop keyboard and mouse, emulated controller and 844 × 390 touch. Standalone scenarios cover real wide-lane movement, map zoom and pan without field motion, saves, imports, title replay, music volume and mute, and failure/retry after a rejected browser write. Standard, Large, Extra Large, High Contrast and Reduced Motion were exercised. |
| `python tools/check-woodland-phase4.py` | Cave approach, spring, actual Gaunt battle, suspend/resume, purification, reunion, final dialogue, completion, continued exploration and legacy cave import. Uses a fixture to enter the Foothills. |
| `python tools/check-playtest2-phase2.py`, `python tools/check-woodland-phase1.py`, `python tools/check-battle-suspension.py` | Existing narrative staging, Buck practice and gates, exploration and reward state, controller/touch, independent saves, browser restart and single-use suspension passed. |
| `PAW_QUEST_REDESIGNED=1 PAW_QUEST_SEED=47318 PAW_QUEST_CLASSIC=1 python tools/check-production-battles.py` | Fresh redesigned New Game through recruitment, Robert’s gate, Gaunt, reunion, bedtime, ending, the first manual save, movement after Continue Exploring and a second manual save. 27 actual encounters in one browser run. No imported or staged world fixtures. |
| `PAW_QUEST_CLASSIC=1 python tools/check-production-battles.py` | Original edition passed a continuous browser run from New Game with 33 encounters. No legacy route commands changed for the seeded run. The original village field digest also matched main. |

**Performance.** Chromium 143.0.7499.0, 90 animation-frame intervals per scene. At the Woodland Entrance, main and the candidate both recorded 16.7 ms median, 16.7 ms desktop p95 and 16.8 ms touch p95. Map and ending panels recorded 16.7 ms median and 16.8 ms p95 on both viewports. These samples are from a single emulated environment and do not establish physical-device performance. The production painter produced matching before-and-after purification digests for the Entrance, Deep Woodland, the Foothills overlook, and two cave scenes. The separate Phase 4 browser checks exercised the localized shrine response and the cave music changes.

**Harness adjustments.** The redesigned boss has its own approved track even when the direct cave approach contains no ordinary battle. That route asserts the Gaunt track rather than waiting for an ordinary cave battle track. Room movement is checked through a manual slot because ordinary steps inside Lyra’s home do not trigger autosave. The existing Phase 4 browser check now uses the approved button capitalization. None of these changes alter gameplay.

## Review and release handoff

The [visual evidence index](artwork-qa/chapter1-release-completion/README.md) contains actual production screenshots of crossings, map interaction, the ending and the live and retrospective actions. [Christmas release checklist](christmas-release-checklist.md) · [Playthrough 2 historical log](playthrough2-testing-log.md)

The creator’s next full manual check is a fresh **Playthrough 3** after merge. Test the prior Playthrough 2 save separately if available. Creator acceptance of the new features, target-device and physical controller checks, and deployment verification remain open. The Christmas release remains Lyra only. After Playthrough 3 and defect remediation, native tap-to-walk and double-tap-to-run, Leo, and optional playtester microphone recording and synchronized telemetry belong to an Expanded Playtester Release. Further optional environmental improvements are deferred. [Graphics and layering issue #112](https://github.com/iramler/paw-quest/issues/112)

## Modified areas

- `chapter1/index.html`, `src/ui/chapter1-release.*`, `src/ui/willowbrook.js` and `src/data/music.js` for UI, inputs, saves and audio.
- `src/data/woodland-boundaries.js`, `src/data/woodland-phase1.js`, `src/ui/woodland-phase1-art.js`, `src/engine/exploration.js` and `src/engine/willowbrook.js` for the lane definitions, painter, travel and desk cue.
- `assets/chapter1/` for the two approved WebP images. `design/artwork-qa/chapter1-release-completion/` for production evidence.
- The transition inventory, release browser harness, production-route harness and relevant existing tests under `tools/` and `tests/`. The release checklist, decision log, playtest history, Batch 2 audit and save and narrative documentation under `design/`.
