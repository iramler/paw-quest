# Paw Quest: navigation lab (navigation-v1)

**Experimental only. Do not merge or deploy to GitHub Pages.** This is development infrastructure for future touch-first overworld controls and not a production change.

## Baseline and rollback

Main at start: `1e473230be8bdca1e02f2957c2b8ffcf23ad6a76`. Experiment parent: `8920a3567472b453d7dd0819caa017d293db1614`. Draft [PR #129](https://github.com/iramler/paw-quest/pull/129). Existing independent public Site version 3, source `1f3134d7b33c68aa40068bbf31e49c06603c139d`, saved version ID `appgprj_6b26bd9df3088191af86c99053b3c780~appgver_11d09ae940ac8191b08b4db3aba7fcd6`. Redeploy that saved Site version to roll back the public lab; revert experimental commits in reverse order on the experiment branch (never force push or change main).

Existing real-device renderer baseline: Pixel 7 reported approximately 42–43 FPS sustained traversal, smooth movement with barely perceptible occasional pauses and occasional thin seams; iPad Safari observed close to 60 FPS, equally smooth, no seams seen. Pixel JSON available from creator; iPad observations not exported. Those observations precede navigation; they are not navigation acceptance measurements.

## Use

- Single tap/click on world ground to walk; a second tap within 320 ms and 28 CSS px runs (1.65×, 297 world units/s vs 180 walk). The first command starts immediately; double-tap upgrades to the originally selected world point. Tap at any time to replace the route. Keyboard or virtual pad cancels immediately. Existing four-direction artwork is reused for both speeds.
- Subtle gold destination ring; muted copper for a resolved blocked/unreachable destination. A nearby reachable endpoint is preferred within 96 world units; otherwise stop and report failure. No route drawn by default.
- In Developer controls choose **Navigation test course**, then optionally select **open**, **isolated**, **passage**, **sealed**, **canopy**, **far**, or **interaction** to teleport for inspection. These are diagnostic jumps, not game actions. Tap the gold exclamation marker to approach within 36 units and fire a sandbox-only completion callback. Return to seeded woodland with the same button.
- **Navigation diagnostics** draws raw (orange) and smoothed (blue) paths, expanded trunk geometry, nine-unit footprint, requested and resolved coordinates. Text shows movement state, input method, speed, nodes, measured CPU time and approximate retained navigation bytes. Separate from existing rendering diagnostics.
- **Run 30-second navigation** uses fixed course geometry, seed 426 and zoom 1; ignores density selection (deterministic layout). It schedules ten destination requests, walking and running, including trunk/cluster, enclosed target, repeated redirections and a long traversal. It restores previous layout/settings/position at completion or cancel, and stores/export results using the existing IndexedDB and JSON pathways. The original 15s and 120s protocols and terrain cache eviction timing are unchanged; benchmark path bypasses navigation on purpose.

## Architecture / interfaces

`src/navigation.js` is pure world-coordinate ES module. No DOM, Canvas, chunk, graphics preset, assets, DPR, camera or map-specific dependency.

- `CollisionWorld(bounds, obstacles, {radius})`: world-space width/height and static circles (trunk/rock center and radius). Indexes expanded circles into 96-unit buckets. `clear(a,b=a)` validates a swept circular footprint against exact line-segment-to-circle distance and map boundaries. Canopies are not physical obstacles. The sandbox constructs one world per regenerated placement set; quality/zoom changes do not invalidate it.
- `RouteSearch(world,start,target,options)`: direct exact line test first; otherwise 12-unit lattice, 8 neighbors with Euclidean step costs and heuristic, binary min-heap frontier, best-known costs, explicit orthogonal checks for diagonal corners and exact swept clearance. A small bounded reverse connected-component probe avoids flooding the exterior of a small sealed target. The lazy search resumes in nominal 3 ms CPU slices per frame, cap 60,000 examined nodes; a slice is cooperative (one expansion and smoothing can overrun). Construction and the reverse probe are synchronous and measured in request timing. Grid resolution and actor clearance are configurable. An exhausted search resolves a reachable nearby point if available. No optimality claim for nearby fallback.
- `smoothPath(world,points)`: greedy line-of-sight simplification with bounded look-ahead (32 lattice waypoints). All segments remain collision-valid. Direct and detour paths retain exact endpoints, except explicit nearby resolutions.
- `Navigator(world,options)`: `request(position,target,{run,method,interaction})`, `update(position,dtMS)` mutates world position by a speed-normalized distance budget and returns displacement; sweeps every segment, clamps final step to destination, dispatches optional interaction `{center,radius,complete}` only upon approach. `cancel(reason)` discards old route/search/interaction. `setWorld(world)` invalidates navigation; callers must ensure valid spawn. Exposes state, reason, speed, route (status, requested/resolved, raw/path, nodes, CPU ms), search and estimated bytes.
- `TapSequence` provides configurable time/spatial thresholds; `clientToWorld` maps rect-relative CSS point into the renderer's logical viewport and camera/zoom, independent of backing pixel caps. The thin adapter in `main.js` listens to Pointer Events on the canvas and tracks simultaneous pointers globally; movement only on a primary short pointer-up within 12 CSS px, rejects drag, a long press, secondary/multi-touch, cancellation, and release outside canvas. Touch-action none prevents browser zoom on game canvas; panel/benchmarks, HUD and outside canvas are excluded. Manual input wins. Camera resize/orientation cancels ongoing gesture but not a valid world route; benchmark resizes retain legacy cancel behavior.
- `navigation-lab.js` owns deterministic layout, interaction fixture and benchmark schedule/summarizer. `main.js` owns input, overlay, test-mode switching and frame loop integration. Renderer, terrain, existing graphics assets, caches and quality presets are unchanged. Marker/diagnostics draw through the established camera transform after paint. Displayed graphics memory is the preexisting estimate; nav bytes are separately estimated by object and entry counts, not measured JS heap/GPU memory.

## Production adapter roadmap (read-only audit)

Production `src/engine/exploration.js` currently uses cardinal tile steps, `walkable` checks tile characters and NPC occupancy; `canStep` additionally checks elevation edges. `src/engine/pathfinding.js` already implements a cardinal tile A* for scripted routes and multiple legal target tiles. `src/engine/scripted-movement.js` deliberately excludes exits for scripted paths; `src/engine/proximity-events.js` locks and advances scripted events. Keep these unchanged. Production `src/ui/willowbrook.js` uses queued/held input, `pressDirection`, `movementDelay`, gamepad polling, `walkVillage` plus `recordTravel` in the frame loop; it handles transitions, proximity events, encounter battle initiation and autosave. `clientToWorld`/tap recognition and cancellation can be adopted independently of graphical overhaul.

1. First opt-in adapter: transform production canvas CSS coordinates using actual render camera and tile scale. Map taps to legal tile destinations / NPC or object approach tiles. Reuse existing legal cardinal pathfinding and normal `walkVillage` + `recordTravel` movement commits; route visual smoothing should initially be interpolation only. UI owns pending tap interaction and invokes existing interaction action on legal approach tile/facing/elevation. This provides touch accessibility without changing collision, quest or encounters.
2. For true diagonal movement, extend authoritative map collision/elevation validation and choose how diagonal progress counts toward steps/encounters; avoid rounding every rendered pixel into a step. Followers, boundary exits, doors, triggers, harvestables and visible enemies must use existing committed movement/event hooks rather than bypass them. Dynamic NPC positions and changed gates invalidate or replan routes. Collision adapter can supply logical tile-solid geometry, with explicit elevation and edge constraints; circle approximation is not suitable for all production geometry. Test narrow passages, transitions and diagonal corner behavior before enabling.
3. Cancel pending routes/interactions on manual keyboard/gamepad/pad action, map transition, scripted event, menus, battle, dialogue, new load, hide/focus loss, or reset. Keep gamepad stick and input priority; do not replace production gamepad. Do not persist an in-flight route in save data; save/load stable authoritative tile position, retain existing save architecture and randomized encounter accounting. Honor current running/accessibility speed settings.
4. Test scripted cinematics/party movement and random encounter count under ordinary/running/diagonal traversal. Enable production adapter in a separate experimental opt-in branch or staging route only after physical-device lab acceptance. No production adapter implemented here.

## Limitations and acceptance

- Static circles only; no moving NPC avoidance, directional elevation edges, doors, scripted camera or production interactions in this standalone module. Existing sandbox has no controller integration; no new controller feature was added (production controller untouched). The deterministic course uses only approved tree assets, so representative rocks would use the same collision-circle contract but are not a new visual fixture. A narrow valid passage smaller than the lattice may need a finer cell or specialized geometry; no physical route is claimed where grid cannot propose one. Long, disconnected components can require multiple frames, and the search is CPU-sliced rather than a worker. Very slow frames clamp movement delta to the existing 75 ms sandbox cap for safe responsiveness; wall-clock speed is intentionally reduced if frames exceed that cap. Walking and running reuse existing animation, not a new animation system.
- Android Pixel 7 / iPad: refresh lab, close panel, walk then run, redirect mid-route, tap trunk center and navigate behind a canopy, approach target, then cancel with pad. Try short and long taps in both orientations, resize/rotate mid-route, double-tap while camera moves, tap UI and two-finger gesture (no movement). Run 15s, 120s and 30s nav tests Balanced/Standard, look for seams/stalls, verify saved results after reload and export/share/copy. Compare device to its own baseline; collect JSON where feasible. Do not require iPad transfer if difficult, but note observed numbers and behavior.

## Performance evidence

### Existing protocol before and after

Cloud Chromium desktop session at same CSS viewport (1363×936) and capped backing 1265×869, Balanced/Standard, seed 426, original short/traversal schedules. Baseline was current published Site v3; post was initial runtime candidate staged privately (subsequent validation changes affect pointer labeling/test readiness and gesture isolation, not legacy traversal path). Both runs were saved locally. The host repeatedly throttled frame callbacks to ~1 second when automation work moved away from the tab; the measurements are **observed smoke-test completions, not controlled comparative FPS evidence**. In particular, the 120s candidate p95 was affected materially by this throttle. No claim of a performance improvement or regression is justified from these values.

| Protocol | baseline FPS / p95 / p99 / delayed frames | candidate FPS / p95 / p99 / delayed frames |
|---|---|---|
| 15s | 32.9 / 33.4 ms / 1016.5 ms / 69 | 23.2 / 33.4 ms / 1033.1 ms / 47 |
| 120s | 19.4 / 33.4 ms / 1033.1 ms / 301 | 11.8 / 1033.1 ms / 1033.2 ms / 361 |

The staged new 30s benchmark also completed and saved (21.2 FPS, p95 33.4ms, p99 1033.1ms, 98 delayed frames under the same throttled cloud browser); a UI clipboard callback reported success, but the cloud browser clipboard API returned no transferable data. CI checks actual download bytes and restoration; physical mobile sharing remains a manual gate.

### CPU-only route computation

Run `node experiments/environment-rendering/tests/navigation-cpu-probe.mjs`. See [raw CPU replay](navigation-cpu-results.json). This is actual measured sequential Node timing on the development host, not a browser FPS measurement. Ten repeats per course target, then 20 short and 20 long deterministic requests each in generated standard/dense woodland (150 total: 126 exact, 24 nearby, 0 failures). CPU timings include route initialization and sliced computation. Estimated bytes include collision index and transient route search, not measured JS heap.

| Layout | Request class | Mean ms | p95 ms | Worst ms |
|---|---|---:|---:|---:|
| Seeded standard | Short, 180 units | 0.05 | 0.30 | 0.47 |
| Seeded dense | Short, 180 units | 0.11 | 0.43 | 1.05 |
| Seeded standard | Long, 1300 units | 3.95 | 11.24 | 18.31 |
| Seeded dense | Long, 1300 units | 3.68 | 8.61 | 10.02 |
| Fixed course | Narrow passage | 2.56 | 6.50 | 6.50 |
| Fixed course | Sealed target → nearby | 1.44 | 2.61 | 2.61 |

Peak estimated navigation memory ~391,224 bytes (382 KiB), max measured request setup 3.17 ms, max measured slice 6.57 ms. Long paths accounted for peak work (2,901 expanded nodes). Initial unoptimized sealed-target search examined ~47,600 nodes and consumed ~259 ms; bounded reverse component probe reduced the same deterministic target to 336 nodes and ~4 ms in a one-shot diagnostic. These numbers are illustrative, host-specific and not guarantees. Longer blocked paths are still incrementally scheduled, with cooperative-slice overruns possible.

### Browser navigation benchmark — tested runtime e7acd0cb13a8ee9e113ca9ddeec8ffd0def1b7ea

[Focused CI run (27/27 tests)](https://github.com/iramler/paw-quest/actions/runs/50561824481); [aggregated logs and event records](navigation-browser-results.json). Test-results artifact includes full frame arrays for each navigation run. One 30s deterministic navigation trial per browser/project, desktop Linux runners; mobile projects are simulated viewports/DPR and input, not physical Pixel or iOS. FPS comparison across different engines/runners and navigation vs the old synthetic renderer traversal is not causal.

| Project | FPS | Frame p95 / p99 ms | Frames >33.3 ms | Path CPU mean / p95 (worst) ms | Peak estimated nav KiB | Terrain builds / foreground |
|---|---:|---:|---:|---:|---:|---:|
| Chromium desktop | 59.5 | 16.8 / 16.8 | 4 | 2.86 / 17.0 | 318 | 53 / 6 |
| Chromium Pixel emulation | 59.8 | 16.7 / 16.8 | 1 | 2.85 / 16.9 | 333 | 30 / 4 |
| Firefox desktop | 59.6 | 17.1 / 17.2 | 1 | 5.10 / 33.0 | 353 | 53 / 6 |
| WebKit desktop | 21.2 | 59 / 65 | 637 | 6.30 / 44.0 | 350 | 34 / 10 |
| WebKit iPhone emulation | 28.8 | 43 / 47 | 397 | 8.00 / 52.0 | 360 | 27 / 4 |

Each project resolved all ten planned requests (7 exact, 3 nearby, 0 failures). Some scheduled requests intentionally redirect before prior arrival; event records distinguish route resolution from arrival. The ten-point p95 equals max. Long route through the world is the CPU outlier (2,985 nodes); cooperative slicing prevents treating the entire 17–52 ms CPU total as one blocking call. Actual per-slice maximum is recorded in CPU probe only, not the browser trial. Long initial cold terrain work and slow WebKit cadence remain visible; WebKit emulated runs do **not** meet a general 60 FPS goal. The earlier real iPad ~60 FPS baseline is a useful reason to retest on-device, not evidence this version meets that rate. No renderer optimization undertaken here.

### Automated test verification

- [Node and seeded balance simulations](https://github.com/iramler/paw-quest/actions/runs/50561824472): 379/379 Node tests, including 9 new navigation unit tests and existing model and benchmark export tests. Tests exercise CSS-to-world conversion, 8-way speed, continuous sweeps, narrow passage, diagonal corner obstruction, smoothing, exact/nearby/unreachable, redirection, interaction cancel/completion.
- Focused [cross-browser job](https://github.com/iramler/paw-quest/actions/runs/50561824481): Chromium 11, Firefox 5, WebKit 11; includes actual Playwright mouse clicks and mobile touchscreen taps, double-tap, redirection, keyboard/pad override, UI exclusion, resize/zoom mapping, cancel and simulated extra pointer, and real navigation benchmark persistence/download. Existing export tests verify real download byte equivalence, multi-megabyte fixture, restore, simulated OS share/copy, and protected clear; existing mobile touch/benchmark cancellation and export pass.
- Initial CI exposed harness accessing uninitialized global; fixed with `window.sandbox?.ready`. Next attempt exposed Firefox empty synthetic pointerType; normalized to mouse fallback, and registered navigation test suite separately for mobile wrappers. Final focused matrix passed; mobile is emulation, not device testing.
- [Staged Pages build](https://github.com/iramler/paw-quest/actions/runs/50561824470) passed; deployment skipped. Scope diff includes experiment runtime/tests/docs, two existing sandbox test wrappers and experimental export-only workflow grep; no production files/workflows/assets altered.

### Isolated publication and live smoke test

On December 19, 2026 (Eastern time), saved and published **Site version 4** at the [existing environmental laboratory](https://paw-quest-environment-lab.tealalto64.chatgpt.site/), after all focused browser and Node checks passed. Site source commit `8eaecc9dd82038cb4848a403a1ca141c2982b2e9`, saved version ID `appgprj_6b26bd9df3088191af86c99053b3c780~appgver_bdcba9f931ec819187188557a588439a`. The six updated runtime files were verified byte-for-byte against GitHub runtime commit `e7acd0cb13a8ee9e113ca9ddeec8ffd0def1b7ea`; unchanged Site source assets were retained. The old v3 is still available for rollback.

Live cloud Chrome: page loaded; opened the deterministic course; used click-to-walk across an isolated trunk, observed Lyra on the far side and **Arrived**; double-click showed **Running to destination**, then arrived. The three pre-update benchmark runs restored on reload, and all three benchmark controls and export paths were present. Diagnostic JSON download generated a browser download event. Physical touchscreen taps on the live Site, native OS sharing and comparative sustained performance remain device acceptance checks; the matched runtime passed automated mobile tap emulation.

The [extended full browser regression workflow](https://github.com/iramler/paw-quest/actions/runs/50561824471) was still running on the tested runtime at the time this report was prepared (includes matched rendering checks, repeated 120s traversals and existing game tests). Do not infer success until the job results are available at that link. The focused suite, Node/seed simulations, and staged Pages validation are green. The documentation-only checkpoint intentionally skips duplicate CI scheduling to preserve the running long regression workflow. Main was verified at `1e473230be8bdca1e02f2957c2b8ffcf23ad6a76`; no production publish, merge or change to the public preview.
