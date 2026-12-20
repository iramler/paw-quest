# Paw Quest V2 — Navigation and interaction polish

## Scope and baseline

December 20, 2026. Continued draft PR [#130](https://github.com/iramler/paw-quest/pull/130) on `implementation/v2-responsive-navigation`. GitHub baseline: `e4804f8fc4cec4dd4def4a94b3b1f6c072181d41` (tree `701365fc71f8e9d44c76001a71edacefada50ea4`). The recovered local checkout's commit IDs differed, but the baseline file blob hashes and complete generated successor trees matched GitHub. Main baseline `1e473230be8bdca1e02f2957c2b8ffcf23ad6a76`. Prior V2 Site version 2, source `3cc73c88e2556ae70323850e85720e1c7a58e3bb`, tested game `76b7abdfd3009e7ee11971847db4bc51d2dc8c60`. Baseline local Node: 377/377.

## Milestone 1: entrance targeting

Prior route planning treated only exact door cells as exits. Reproduced the report with the ready state in Willowbrook: click (37,6) near Whiskerpaw's visible entrance gave a nearby fallback at (37,8); click (36,7) stopped at (36,8); click (47,14) at the Woodland boundary stopped at (45,14). Only exact (37,7) and (46,14) actually planned into their doors.

New `v2/targets.js` provides authored pointer-only facade apertures at both accessible village houses, a restricted Woodland boundary region, a rocky cave gate region, and reusable resolution of the blocked flank or one-cell exterior of an actual edge aperture. Exact lanes retain precedence, occupied interaction tiles cannot be stolen by expanded regions, nearby walkable ground remains ordinary ground, and ambiguous groups do not resolve to a door. The planner routes to legal lanes of one transition group, never teleports or widens collision geometry. Locked village departure is not in the open exit list; locked T11 still activates the original progression feedback through `walkVillage`. Ordinary ground fallback never selects a different transition.

Audited every production Chapter 1 map definition: home, elder, village, woodland entrance, brookside, ranger encampment, gathering grounds, hidden hollow, beaver workshop, deep woodland, rocky foothills, and the separately generated Gaunt's Cave. Count is 12 maps total; the cave is a single map with six internal areas controlled by field events, not independent doors. Rose/blue houses have no legal entrance; no new ones authored. All 45 authored lanes were recognized exactly in the audit; 44 were exercised from a directly adjacent legal approach with actual `walkVillage` changing to the expected destination. T11's (37,28) lane has no direct non-door approach; its two other authored lanes transitioned correctly. The existing physical lane was not altered.

Checkpoint `2d48d7889310e8603e19394298a92ea4518918fa`.

## Milestone 2: dialogue

The inherited flex layout centered controls vertically. Changing portrait visibility or text height therefore changed the Continue position. V2-only CSS bottom-aligns the control group against the fixed panel bottom; the ordinary copy scrolls within the panel. Choices keep their original layout and logic.

The panel accepts a deliberate fresh primary pointer press followed by a click on that same ordinary dialogue page; excludes native controls, choices, disabled advance, canceled presses, drags and active text selection. The existing `act()` remains the sole progression path, preserving cinematic timing and input gates. Browser preview hand-check measured Continue left/top as (1245.296875,840.09375) CSS px on both opening narration and the next Lyra portrait; clicking the narration advanced exactly one page.

Checkpoint `75a4b42a9946eb0c9fb5154faefb0844c18b6a94`.

## Milestone 3: shared continuous gestures

V2 retains release-triggered immediate ordinary click/tap walking and the existing 320 ms double-click window. A pending primary press becomes a continuous gesture at 230 ms; a second press in the existing double-click window becomes a running hold. Short pre-hold drags are rejected. A stationary screen pointer is converted through the latest painted camera at each authoritative movement opportunity. State remains cardinal, and A* targets are renewed only when the aimed tile changes. A same-tile dead zone stops movement, while releasing a hold discards remaining route steps. A prior committed step may finish animating.

Continuous steering is ground-only rather than an NPC approach command. It never queues automatic NPC dialogue, even if the initial press is on an NPC. Explicit short clicks continue to approach/interact; physical doors and scripted triggers remain authoritative. A hold does not start a new map's route, advance a dialogue, or resume after battle, menu, cinematics, save/load, focus loss, orientation change, pointer cancellation or capture loss. A fresh gesture is required. A resize preserves a committed ordinary route, but not a hold or pending press. Holding over overlays, releasing, or losing capture cancels. Multitouch and auxiliary buttons do not start navigation.

No delay is added to ordinary click/tap release. A hold begins after the hold threshold at the next movement opportunity, avoiding speculative movement or interaction during a short accidental drag. The actual cadence is unchanged: walk 215 ms and run 140 ms. At most one route replacement per movement opportunity with changed aim (approx. 4.7/s walking or 7.1/s running), and unfinished A* uses the existing 2 ms slices. No extra per-frame search if the aim stays unchanged. A blocked hold can be redirected. A held pointer on the current tile stops queued movement instead of jittering.

Runtime checkpoint `5c3a55d8dbf0dce1c319bb2cebad79fa7a3b4a7c`, tree `e040088a92e04c0202f3047ebb7ffb8f6867a12b`.

## Milestone 4: feedback

Destination ellipse retains the normal gold and nearby orange; teal denotes explicit interaction and pale blue denotes entrance. Hover cursor deferred: dynamically unreachable/progression-gated targets should not imply guaranteed interaction, and hover-pathfinding would add overhead. No environmental art changes.

## Verification

- Local `npm test`: 385 passed, 0 failed, including eight new tests. Prior baseline 377.
- [GitHub Node and simulation run](https://github.com/iramler/paw-quest/actions/runs/50625287683): success.
- [Browser matrix](https://github.com/iramler/paw-quest/actions/runs/50625287732): Chromium and mobile 18 passed, 1 skip; Firefox 13 passed, 1 skip. WebKit 17 passed, 1 skip, 1 test-harness failure (locator evaluated the title screen camera before the saved field was painted, so no game click was dispatched). All other WebKit desktop/mobile tests passed. Test-only correction at `e60bd5b12578216a6e06333c60412293710d1b01` explicitly waits for the loaded field and targeted coordinate. [Corrected full browser matrix](https://github.com/iramler/paw-quest/actions/runs/50626343527) completed successfully: Chromium desktop/mobile 18 passed, 1 documented skip; Firefox 13 passed, 1 documented skip; WebKit desktop/mobile 18 passed, 1 documented skip. **49 passed, 3 skips, 0 failures.** Existing engine-specific skips remain unchanged. The corrected entrance test passed on all three engines. [Node/simulation rerun](https://github.com/iramler/paw-quest/actions/runs/50626343525) and [Pages smoke rerun](https://github.com/iramler/paw-quest/actions/runs/50626343481) also succeeded. No runtime code changed after the tested build.
- [Pages build/smoke run](https://github.com/iramler/paw-quest/actions/runs/50625287684): success; no production deployment authorized.
- New browser regressions include both reported off-tile exits, actual portrait and narration control geometry, generic panel click, desktop hold/run and interruption, portrait touch-panel advance. Deterministic adapter tests cover mouse and touch, camera shift, steering, dead zone, hold release before an authoritative step, focus/resize/capture/cancel and NPC safeguards.
- Local browser preview: measured fixed dialogue coordinates, panel click, ordinary click, and observed hold/release movement. Local Playwright executables were unavailable; complete browser matrix runs on GitHub Actions. Browser emulation is not physical-device testing.

Synthetic route timings (300 representative ground-only plans per environment on the local Node host; not a mobile FPS benchmark): Willowbrook median 0.030 ms/p95 0.156 ms, Woodland Entrance 0.032/0.106 ms, Cave 0.025/0.126 ms. All 900 routes returned, zero yielded slices for these short targets. No claim about worst-case A* or physical Pixel/iPad sustained performance. A separate comparison used 1,000 measured calls per variant after 100 warm-up calls. Baseline/ordinary-current/hold-current median milliseconds: Willowbrook 0.024/0.023/0.019; Woodland 0.043/0.026/0.021; Cave 0.025/0.034/0.018. These tiny host-specific timings are descriptive, not a statistical performance guarantee.

## Manual testing

1. Open the existing isolated [V2 development game](https://paw-quest-v2-dev.tealalto64.chatgpt.site/), not the Christmas version. Reload, retaining existing V2 saves.
2. In Willowbrook, click the visible cottage/Home opening slightly above and either side of the actual threshold, then walk near—not into—the doorway. Try the Woodland opening once Buck permits it.
3. Speak to Whiskerpaw. Leave the mouse over Continue as dialogue alternates between portraits and narration. Click the body of ordinary dialogue. Verify choices still require their own buttons.
4. Click and hold clear ground until Lyra walks, turn toward another point while held, and release. Confirm no continued path. Try a double-click with the second press held; release to stop running.
5. Hold toward a screen edge while the camera follows. Try an obstacle, an NPC, a doorway, manual keyboard/controller override, opening a menu, and an encounter. A fresh gesture should be required after an interruption.
6. Repeat on Pixel Chrome and iPad Safari; tap-and-hold drag and double-tap-and-hold are particularly important to test on physical hardware, including portrait/landscape and the virtual pad.

## Rollback

Prior private Site version 2: `appgprj_6b27323a32188191bb2b35c05405d34d~appgver_0697609b59688191aff06af5a72608a2`. Redeploy that saved version with the private deployment flow if a regression appears. Do not clear browser storage; origin, namespace, settings, save schema, and all original game data remain intact. Revert the specific V2 branch checkpoints using ordinary commits if needed. Do not merge PR #130 or update production or preview pins.

## Private publication

Site version 3 published successfully at the existing owner-private V2 URL on December 20, 2026. Access-policy metadata before/after matched exactly. Source commit `bbc4eaa529fc959d95a55b453caf20aa0d7c4014`; deployment ID `appgdep_6b27ccafc97c81919c35938f40b00b2c`; version ID `appgprj_6b27323a32188191bb2b35c05405d34d~appgver_a41a66ae5d6c8191a0e3698d410706f6`.

The archive was extracted and compared with the staged Site source byte-for-byte except for its generated hosting manifest; its revision marker is game tree `e040088a92e04c0202f3047ebb7ffb8f6867a12b`. All runtime `src/` and `v2/` files matched the tested GitHub tree. Site version 2 remains independently recoverable. Version 3 was published while the test-only WebKit fixture rerun was pending because the initial failure occurred before dispatching a click and all other WebKit tests passed. The rerun subsequently passed across all engines without a runtime change. Physical-device acceptance remains pending.

## Final refinement follow-up

Owner physically accepted mouse/touch navigation overall; phone portrait was especially comfortable in battles. Keep both orientations supported, with portrait a design priority. Reported portraits clipped on phones: Lyra, Mom, Dad, Buck; Halo and Whiskerpaw looked fine. Later portraits were not manually tested.

The shared implicit portrait grid can grow an image beyond its allotted height; the V2 ordinary dialogue overflow clip then cuts the lower edge. V2 now bounds grid tracks and uses universal full-image containment, replacing inherited character-specific cropping without altering assets or the Christmas edition. In a controlled Chrome render, all 57 expressions decoded and fit at each of three viewport sizes (171 total); long fallback messages retained the Continue vertical anchor. Node portrait tests passed. New Playwright fixtures cover desktop and both emulated phone orientations. Physical verification remains necessary.

The context cursor now uses the existing click target resolution without calculating paths on hover. Known unavailable targets are excluded, but an interactable cursor cannot guarantee a complete route through changing obstacles. Cursor clears outside the field; native controls and touch input are unchanged. Existing gold/orange/teal/blue destination markers remain.

Short hardware acceptance: load the private V2 build after publication; inspect Lyra, Mom, Dad and Buck in both phone orientations, with Halo/Whiskerpaw as comparisons. Confirm Continue does not wander and panel clicks advance once. Hover NPCs, furniture, cottage and the unlocked woodland aperture (hand); hover ordinary paths and walls (arrow). Walk/run and hold/drag/release with mouse/touch; open/close a menu and check ordinary navigation. Enter a nearby battle in phone portrait, rotate, and confirm commands, party and enemy information fit. No replay to Angel or Gaunt required: the controlled fixture covers both.
