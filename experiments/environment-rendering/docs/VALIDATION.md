# Sandbox validation and performance

Local Node model suite 5/5 passed: manifest and file lengths, deterministic placement, fixed anchors across strength, min spacing, manual overrides, density, scale limits, inverse transform, collision, continuous mask and multi-seed join behavior. Repeated simulation 50 seeds × 12 settings completed plus 50-seed region-conditioned diagnostics. Read-only validation against the two original source ZIPs passed. Existing Node Actions suite and Pages staged artifact smoke passed on the initial PR; deploy job explicitly skipped. See actual Checks on draft PR #129.

## Browser test method
Existing desktop chromium/firefox/webkit Playwright configuration and localhost developer server; one newly added sandbox wrapper invokes isolated test. It checks init, asset loads, keyboard movement/camera, cached terrain guard pixel consistency, determinism, reveal, developer controls, JSON download/import, responsive canvas, errors and local/session storage sentinel. A held key drives a 2-second short traversal at each density after 700ms warmup. Measure actual frame interval and synchronous painter stopwatch, not a full GPU trace. GitHub-hosted Ubuntu 24.04 headless runners vary in CPU and contention; no physical target-device validation or controlled matched hardware benchmark. Desktop Safari project has DPR 2; Chrome and Firefox DPR 1. Test storage sentinel confirms no reads/writes by the sandbox in source and no local/session storage changes during harness; not an exhaustive production save regression. Existing normal browser tests also run.

Initial local Playwright binary target missing, and a cloud browser could not reach isolated localhost. Used existing GitHub Actions browser harness instead. Initial WebKit desktop resize check failed because test wrongly assumed DPR1; actual backing was correctly 1688×780 for an 844×390 CSS viewport. Corrected the test to use actual devicePixelRatio. This was a test issue rather than a sandbox defect.

## Initial and optimization trial
Initial test head `a37f9a50e46efd55bf955a5c3768e2d457a2eb43`, [run 50504541045](https://github.com/iramler/paw-quest/actions/runs/50504541045). Chromium/Firefox success. WebKit progressed through rendering and screenshots then failed on the incorrect test resize assertion. Both normal/revealed screenshot review and performance measurements motivated local reveal + shadow/composite caching changes. Initial results preserved in [evidence/initial](evidence/initial).

Optimized but pre fractional-seam fix head `e7a26ade7d33c577029256612217fb2d5fb5c3b5`, [run 50505143841](https://github.com/iramler/paw-quest/actions/runs/50505143841). Chromium and Firefox jobs passed; WebKit cancelled when updated ref superseded it. [Raw JSONs](evidence/optimized-before-seam-fix).

| Browser | Density | Trees | Initial FPS | Optimized FPS | Initial p95 paint ms | Optimized p95 paint ms |
|---|---:|---:|---:|---:|---:|---:|
| Chromium 143 | 0.5 | 86 | 48.2 | 60.0 | 21.9 | 4.8 |
| Chromium 143 | 1 | 164 | 35.4 | 58.7 | 29.8 | 2.9 |
| Chromium 143 | 2 | 302 | 19.1 | 37.9 | 35.0 | 25.4 |
| Firefox 144 | 0.5 | 86 | 29.8 | 60.0 | 37.0 | 9.0 |
| Firefox 144 | 1 | 164 | 25.6 | 60.0 | 44.0 | 10.0 |
| Firefox 144 | 2 | 302 | 18.2 | 59.1 | 57.0 | 18.0 |

These are different runner machines, not an isolated causal benchmark, but they suggest moving repeated shadow/object compositing off the frame loop is worthwhile. Initial asset load 101/121 ms Chromium/Firefox; optimized 154/137 ms. No console or page errors on those passing tests. At warmed densities, cached ground peak 20.67 MiB; decoded sprites/terrain 44.91 MiB. Revised permanent shadow cache 6.75 MiB and combined crops 10.54 MiB, plus visible canvas, reveal scratch and browser overhead. This misses prior audit's 24 MiB extra decoded+surface target substantially. Initial current desktop p95 goals were ≤20ms frame interval and ≤7ms paint; high density and Firefox painter budgets remain concerning. None of these numbers establish mobile acceptability. Short benchmark cannot assess thermal effects or long-run memory; production baseline matching remains deferred.

In subsequent screenshot review, a fractional zoom Firefox screenshot showed a thin line at a chunk boundary, despite the cache guard pixel probe matching. Renderer now actually draws overlapping 3px guard regions (not cropped edges). HUD refreshes on camera scale change, regenerates shadow geometry only on necessary changes, and extra blur occurs once over the whole cached shadow field. These functional changes require fresh evidence; final results are reported separately below.

## Final tested renderer
Tested commit `ae2fd49089aa8b4edfe398fe77a8d9c43f841b00`, [run 50505714290](https://github.com/iramler/paw-quest/actions/runs/50505714290). All Chromium, Firefox and WebKit jobs passed, including existing production browser tests in that workflow; standalone Node workflow passed; Pages staged build passed and actual deploy skipped. Final documentation/evidence-only commits do not change this tested code.

| Browser / DPR | Density | Trees | FPS | p95 interval ms | p95 paint ms | Warmup peak paint ms | Shadow rebuild ms |
|---|---:|---:|---:|---:|---:|---:|---:|
| Chromium / 1 | 0.5 | 86 | 57.8 | 16.8 | 5.1 | 46.4 | 41.4 |
| Chromium / 1 | 1 | 164 | 56.1 | 33.3 | 3.1 | 51.0 | 47.2 |
| Chromium / 1 | 2 | 302 | 37.0 | 33.4 | 25.9 | 83.3 | 58.8 |
| Firefox / 1 | 0.5 | 86 | 60.0 | 17.1 | 10.0 | 61 | 51 |
| Firefox / 1 | 1 | 164 | 60.0 | 17.1 | 11.0 | 71 | 58 |
| Firefox / 1 | 2 | 302 | 57.0 | 33.2 | 20.0 | 92 | 69 |
| WebKit / 2 | 0.5 | 86 | 13.0 | 82 | 1 | 1 | 0 |
| WebKit / 2 | 1 | 164 | 12.1 | 90 | 2 | 2 | 1 |
| WebKit / 2 | 2 | 302 | 8.4 | 143 | 4 | 6 | 4 |

Final Chromium load/decode wall time 162.8 ms, Firefox 128ms, WebKit 252ms. Regeneration includes model update + diagnostics + UI, 3–14ms in those runners, plus stationary shadow rebuild 41–69ms. No cache builds occurred in measured warmed traversal. Chrome CPU AMD EPYC 7763, Firefox Intel Xeon 6975P-C, four logical cores, ~15–16 GiB reported RAM. WebKit 26, Intel Xeon Platinum 8573C (4 logical cores, ~15.6 GiB RAM) uses a 2360×1440 backing store due to DPR2, versus 1180×720 for others. It passes functional tests including resize and no console errors but **fails the performance goal outright** (12 FPS standard, 8 FPS double). The tiny synchronous stopwatch times alongside poor actual cadence suggest cost outside synchronous JS painting, such as deferred raster/compositing, scheduling, or headless renderer configuration; not a traced root cause. Prior renderer had an additional absolute backing-resolution ceiling. This sandbox only caps DPR, so WebKit backs more pixels than production would; cap pixel count and compare equal resolutions / trace actual raster cost in next session. Do not attribute the speed difference to browser engine alone. A mean FPS near 60 does not prove ≤20ms p95; Chromium default exhibits some longer intervals despite low synchronous paint. Firefox painter and both high-density modes fail the proposal's conservative p95 targets, so the initial desktop benchmark is encouraging, not formal acceptance. Model computation does not run per frame.

Asset estimate 44.91 MiB decoded; ground cache 20.67 MiB measured, max ~31; stationary shadow 6.75 MiB; crop composites 10.54 MiB; scratch 1.8 MiB; visible canvas 3.24 MiB at DPR1 (~88 MiB total illustrative steady estimate excluding compositor and decoded overhead), and at DPR2 the visible canvas alone ~12.96 MiB. Temporary blur adds 6.75 MiB during build. This is not a measured browser memory trace. Prior audit memory goal misses substantially. Optimize pack loading and runtime crops/resolution before real-mobile testing, followed by representative same-machine legacy comparisons and longer traces.

**Final visual evidence:** [12 full screenshots and browser metrics](evidence/final/README.md), in-branch not ephemeral. Initial fractional-zoom Firefox line is absent in final [Firefox reveal](evidence/final/firefox-canopy-reveal.jpg). Cached guard pixel probe mean absolute delta 0 Chromium, .00014 Firefox and WebKit (max 1); selected representative visual evidence, not proof of all seams. Local feathered opacity visibly reveals Lyra while retaining most crown. No direct original Concept D image comparison, no visual approval, and no physical mobile claims. Geometry and performance trial assumptions must be approved before production. WebKit high-DPR performance is a release-blocking issue; investigate absolute canvas cap and pack memory before any production adapter. [Visual evaluation](VISUAL_EVALUATION.md).

## Performance follow-up (later evidence)

The historical tables above refer to the original renderer, not the optimized runtime. See [PERFORMANCE.md](PERFORMANCE.md) for controlled screening, paired confirmation, estimated memory, remaining WebKit/high-native-DPR issue, and release gates. [Confirmation CI](https://github.com/iramler/paw-quest/actions/runs/50513667142) passed all three browser jobs; [matched gallery and raw data](evidence/performance/README.md) preserved on branch. This is not approval to deploy.
