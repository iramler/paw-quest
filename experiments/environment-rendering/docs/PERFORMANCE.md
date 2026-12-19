# Rendering performance investigation

Rollback reference: remote draft PR #129 head `fa4b9877ed2a83db039d303625ab2a64f9b1fc7e`. Main remains `1e473230be8bdca1e02f2957c2b8ffcf23ad6a76`; unchanged release pin `2e8966f4c450bbe10dd3bb64185a185615a1c056`. Existing Pages workflow only deploys on main, never PRs, and its assembler excludes this experiment. Only read-only CI checks will run.

## Screening design

Prior measurements in VALIDATION.md are historical, not a controlled browser comparison. This round compares native/backing DPR 1, 1.5, 2 at fixed CSS viewport 1180×720 within each browser job, adds one-factor contrasts for density, zoom, shadows, stationary camera and reveal. Two runs per condition in fixed shuffled/reverse order; same seed and world-space camera path driven by elapsed time rather than the variable number of frames. The reveal pair uses a fixed manual-canopy probe (static). The path is a renderer test fixture, bypassing movement/collision, not a gameplay replay. Fresh browser context per run, one-second warmup, 2.5-second measurement window; record all warmup and measured rAF samples, stage stopwatch timings, asset load and generation times, canvas dimensions, CPU/OS and memory estimates. Browser job is the hardware block; browser differences across jobs are confounded with hardware. rAF timing is a presentation-cadence proxy, not a GPU trace or proof of physically displayed frames. Delayed intervals >25 ms and estimated missed 60Hz opportunities are proxies.

Frozen JS reference fixtures come from rollback source with only test path and stopwatch instrumentation and explicit shadow/reveal-off short circuits; normal settings preserve the previous algorithm. They let the later confirmation compare both versions on one runner without downloading old commits or changing workflows. Original artwork and all geometry are unchanged. 

## Implementation and initial calibration

Screening uses the original source with instrumentation only. Within-engine paired replicate means (FPS):

| Treatment | Chromium | Firefox | WebKit |
|---|---:|---:|---:|
| DPR 1 standard | 59.6 | 60.0 | 50.6 |
| DPR 1.5 standard | 36.8 | 59.4 | 25.1 |
| DPR 2 standard | 21.0 | 37.1 | 15.9 |
| DPR 1 half density | 60.0 | 60.0 | 55.0 |
| DPR 1 double density | 42.9 | 60.0 | 32.0 |
| DPR 2 no shadow | 28.9 | 51.2 | 19.0 |
| DPR 2 static reveal | 22.2 | 37.0 | 15.5 |
| DPR 2 static no reveal | 23.4 | 41.0 | 16.6 |
| DPR 1 close zoom | 60.0 | 60.0 | 58.1 |
| DPR 1 static | 59.0 | 60.0 | 42.7 |

These short repeated within-browser trials establish that high backing resolution substantially degrades all three engines, with a much larger cadence penalty than synchronous JS suggests in Chromium. Firefox's mean paint at DPR 2 (26.7ms) is over 3× DPR 1 (7.8ms); ground, shadow and objects all rise. Removing shadow blits helps but does not fully resolve pixel cost. Reveal off has a smaller benefit. Close zoom reduced visible objects; density stress hurts Chromium. Do not remove shadows or trees as the default solution. Derive independent backing caps and lighter texture packs; retain world geometry. WebKit corroborates the main resolution effect: ~50.6 FPS at DPR1 versus ~15.9 FPS at DPR2, with tiny synchronous stopwatch timings (~1–2ms), confirming the need to measure cadence rather than JS duration alone. The dense DPR1 case is still only ~32 FPS; recheck after optimization. All three screening browser jobs passed.

Initial trial presets:
| Preset | DPR cap | Absolute backing pixel budget | Side cap | Atlas scale (source) | Terrain cache goal | World shadow scale |
|---|---:|---:|---:|---:|---:|---:|
| Performance | 1 | 900,000 | 1600 | .625 | 10 | .375 |
| Balanced (default) | 1.15 | 1,100,000 | 1920 | .625 | 14 | .5 |
| High | 1.5 | 1,700,000 | 2200 | 1 | 24 | .5 |

Quality selection caps native DPR and absolute backing dimensions; very large CSS viewports may render below DPR1. UI remains native DOM text; exact X/Y backing-to-CSS ratios prevent rounding displacement. The conservative Balanced cap reflects Chromium's already problematic DPR1.5 results; High is an explicit visual-quality trade-off. No auto adaptation yet: short benchmark cannot justify hysteresis, thermal behavior or quality oscillation. No WebGL migration.

## Runtime pack and rendering changes

Source PNGs and their manifest remain byte-identical. Reproducible [builder](../tools/build_runtime_packs.py) creates lossless WebP atlases: a visible combined crop, separate trunk/canopy crop and half-source-resolution shadow, with guard padding and source-coordinate offsets. No new artwork. Compact .625 downsampling uses Lanczos; High retains source pixels for normal tree parts. Atlas packing intentionally trades transparent space against fewer decode objects; decoded tree atlas memory estimates are 11.78 MiB compact, 28.89 MiB high versus ~43.13 MiB original tree layers **plus** 10.54 MiB original combined surfaces. Five unchanged terrain textures and Lyra contribute ~1.78 MiB, yielding ~13.6 and ~30.7 MiB decoded RGBA, including atlas padding. The source-based occupancy bitset (80×92 BOX alpha >50) is shared across tiers, so reveal classification does not fluctuate with resolution. It is a slightly changed sampling implementation relative to reference Canvas downsampling and needs visual validation. Inactive pack is closed via ImageBitmap.close where supported, or references released for Image fallback. Switching packs temporarily holds both sets; actual process/compositor memory and browser-retained decoded cache are not measured. Each species has a hand-placed fixture and the spatial model may use all eight; regional loading not meaningful in this sandbox; future map adapters should load only region-required assets.

Pre-sorted static ground contacts are rebuilt only when vegetation changes; insert actor at the same stable depth position instead of sorting every frame. Cull using cached world-space rects; test player intersection only when reveal enabled; use one cropped scratch surface for feathered reveal, no full-source scratch/cached composite copies. Transparent shadows skip blits/builds. Cache goal depends on preset but never forces visible chunk eviction; protect visible chunks, explicitly clear evicted surfaces and temporary mask canvases. World coordinates, deterministic composition, collisions and movement untouched.

## Memory budget

Proposed retained RGBA steady-state target: Performance ≤ 38 MiB typical desktop, Balanced ≤ 48 MiB typical desktop, High ≤ 80 MiB; environment texture budget ≤ 32 MiB in all presets. Dynamic cache cap may rise to the visible chunk count during wide/low-zoom views. Allow additional temporary shadow blur, chunk construction, old/new pack overlap and browser/compositor copies, which are explicitly **not** covered by these estimates. Future regions should target ≤ 20 MiB environment textures in Balanced (about 6 MiB headroom) and ≤ 32 MiB in High; measure actual target devices before adopting these as release criteria. Prefer regional packs, part registration metadata and appropriately sized world-space bounds for new artwork.

## Matched confirmation design and outcomes

Optimized runtime commit [95cec051](https://github.com/iramler/paw-quest/commit/95cec051ce6130e4ebc52a69834dcb965b274053), [browser run 50513667142](https://github.com/iramler/paw-quest/actions/runs/50513667142). Two repetitions of seven conditions per browser, paired reference and optimized renderer within a runner, alternate variant order and reverse condition order on replication 2. Frozen instrumented reference is served through Playwright route interception from the same versioned source fixtures; shared unchanged world, vegetation and artwork are served by the existing local development server. The baseline screening test can be rerun from instrumentation commit 7572830c; confirmation test and all reference fixtures remain on this branch. Native DPR is distinct from actual internal backing size; the DPR 3 mobile-size condition uses 844×390 CSS pixels (desktop context), while separate actual mobile project tests use Pixel/iPhone emulation, rotate portrait/landscape and change quality via the developer control. These are not physical devices.

All three browser jobs passed including pre-existing normal-game tests, sandbox movement/controls/storage sentinel, seam probe, generation, quality invariant, screenshot and mobile emulation tests. Node tests and seeded simulations passed ([run 50513667135](https://github.com/iramler/paw-quest/actions/runs/50513667135)); model tests 7/7 locally. Staged Pages build and smoke passed; deployment skipped ([run 50513667241](https://github.com/iramler/paw-quest/actions/runs/50513667241)). No production or preview paths, code, save data, workflow, release pins or approved master/PNG artwork changed. The branch is still experimental.

### Confirmatory performance table

Two-trial means: effective FPS and mean of trial p95 frame intervals in parentheses. These are repeated descriptive observations, not inferential confidence intervals or measured GPU render/presentation times.

| Condition | chromium | firefox | webkit |
|---|:---:|:---:|:---:|
| dpr1-standard | 60.0 (16.7 ms) → 60.0 (16.8 ms) | 60.0 (17.2 ms) → 60.0 (17.1 ms) | 56.3 (21.0 ms) → 59.3 (20.5 ms) |
| dpr1-dense | 56.3 (33.3 ms) → 60.0 (16.8 ms) | 60.0 (17.1 ms) → 60.0 (17.2 ms) | 35.2 (34.5 ms) → 43.4 (27.5 ms) |
| dpr2-performance | 28.1 (50.0 ms) → 60.0 (16.8 ms) | 37.4 (34.1 ms) → 60.0 (17.2 ms) | 18.3 (62.5 ms) → 32.4 (34.5 ms) |
| dpr2-balanced | 28.0 (50.0 ms) → 60.0 (16.8 ms) | 37.4 (34.2 ms) → 60.0 (17.2 ms) | 17.4 (75.0 ms) → 29.6 (42.5 ms) |
| dpr2-high | 28.1 (50.0 ms) → 54.9 (33.3 ms) | 36.7 (33.8 ms) → 60.0 (17.1 ms) | 16.9 (71.5 ms) → 22.3 (57.5 ms) |
| dpr2-dense-performance | 17.0 (66.7 ms) → 60.0 (16.8 ms) | 21.4 (58.4 ms) → 60.0 (17.1 ms) | 12.1 (102.0 ms) → 26.7 (41.0 ms) |
| mobile-high-dpr | 60.0 (16.8 ms) → 60.0 (16.8 ms) | 60.0 (17.2 ms) → 60.0 (17.1 ms) | 30.9 (37.5 ms) → 41.4 (29.0 ms) |

| Engine / case | Baseline decoded → optimized MiB | Warm retained surface estimate MiB | Mean paint (ms) | Backing resolution before → after |
|---|---:|---:|---:|---|
| chromium / dpr1-standard | 44.9 → 13.6 | 84.0 → 40.9 | 0.62 → 0.30 | 1180×720 → 1180×720 |
| chromium / dpr2-performance | 44.9 → 13.6 | 93.8 → 34.1 | 0.56 → 0.31 | 2360×1440 → 1180×720 |
| chromium / dpr2-balanced | 44.9 → 13.6 | 93.8 → 41.8 | 1.04 → 0.21 | 2360×1440 → 1342×819 |
| chromium / dpr2-high | 44.9 → 30.7 | 93.8 → 62.1 | 1.06 → 12.91 | 2360×1440 → 1669×1018 |
| chromium / mobile-high-dpr | 44.9 → 13.6 | 81.9 → 35.4 | 0.37 → 0.14 | 1688×780 → 970×448 |
| firefox / dpr1-standard | 44.9 → 13.6 | 84.0 → 40.9 | 7.88 → 7.30 | 1180×720 → 1180×720 |
| firefox / dpr2-performance | 44.9 → 13.6 | 93.8 → 34.1 | 26.76 → 7.36 | 2360×1440 → 1180×720 |
| firefox / dpr2-balanced | 44.9 → 13.6 | 93.8 → 41.8 | 26.42 → 9.37 | 2360×1440 → 1342×819 |
| firefox / dpr2-high | 44.9 → 30.7 | 93.8 → 62.1 | 27.53 → 14.28 | 2360×1440 → 1669×1018 |
| firefox / mobile-high-dpr | 44.9 → 13.6 | 81.9 → 35.4 | 9.87 → 3.59 | 1688×780 → 970×448 |
| webkit / dpr1-standard | 44.9 → 13.6 | 84.0 → 40.9 | 0.90 → 0.49 | 1180×720 → 1180×720 |
| webkit / dpr2-performance | 44.9 → 13.6 | 93.8 → 34.1 | 1.37 → 0.80 | 2360×1440 → 1180×720 |
| webkit / dpr2-balanced | 44.9 → 13.6 | 93.8 → 41.8 | 1.43 → 0.77 | 2360×1440 → 1342×819 |
| webkit / dpr2-high | 44.9 → 30.7 | 93.8 → 62.1 | 1.60 → 1.08 | 2360×1440 → 1669×1018 |
| webkit / mobile-high-dpr | 44.9 → 13.6 | 81.9 → 35.4 | 0.65 → 0.41 | 1688×780 → 970×448 |

 
### Interpretation and acceptance

* At native DPR2, standard Performance and Balanced reach 60 FPS in Chromium and Firefox, and Performance also reaches 60 FPS in the doubled-density desktop case. High remains mostly within the desktop target in those engines but Chromium's p95 interval is 33.3 ms. The WebKit native-DPR1 standard result is encouraging (59.3 FPS); its dense result, 43.4 FPS, is slightly below the 45–60 target.
* Native-DPR2 WebKit Performance improves from 18.3 to 32.4 FPS standard and 12.1 to 26.7 FPS dense, missing 60 FPS and the 30 FPS dense minimum respectively; Balanced 29.6 FPS and High 22.3 FPS standard are below the minimum. The emulated-size high-DPR case goes from 30.9 to 41.4 FPS; this is not a physical-phone measurement. Despite a 1180×720 backing in both native-DPR1 Balanced and native-DPR2 Performance conditions, WebKit cadence is 59.3 versus 32.4 FPS. Other preset settings differ, so this is not a clean isolation of native DPR, but suggests additional native scale/compositing/scheduling factors. Synchronous stopwatch means are well under 2 ms in both cases; no native GPU trace was collected and this does not establish a specific causal bottleneck.
* Compact texture estimates decrease from 44.9 to 13.6 MiB (70%); High to 30.7 MiB (32%). All tiers provisionally meet the texture budget; typical DPR2 retained graphical estimates (34.1 / 41.8 / 62.1 MiB) meet the provisional 38 / 48 / 80 MiB targets. These include an estimated RGBA backing and warmed retained surfaces, not process memory or peak GPU residency.
* Seam probe mean absolute channel delta was 0 in Chromium and about 0.000145 in Firefox/WebKit. Matched captures were inspected; finite scene samples cannot establish absence of all render defects. Compact close-up fine texture is softer. Quality invariants compare deterministic vegetation geometry, collision and alignment to the reference. No environmental topology, tree density/composition or movement simplification was introduced.
* Keep these empirically screened caps as provisional settings; retain Balanced by default, offer Performance when needed and High as optional. Do not activate adaptive DPR yet, and do not migrate to WebGL solely on these headless results. A future controlled native-DPR experiment using identical preset/backing values, an actual Safari device and GPU/compositor tracing is the appropriate next investigation if the residual persists.

### Evidence and next steps

[Raw datasets, summaries and matched screenshots](evidence/performance/README.md) are stored on this branch. Raw JSON contains per-frame timestamps, synchronous subsystems, interval summaries including median/p99, delays and missed-frame estimates, initialization/generation timing and surface/cache dimensions. Screenshots and repeated conditions are descriptive engineering evidence, not a factorial significance test.

Physical validation remains required: same-device low/high-DPR testing on iPhone/iPad Safari, Android Chrome and desktop; long traversal and repeated resize/orientation/quality toggles; check sustained frame pacing, memory/thermal pressure, touch coordinates, zoom and visual registration. Start with Performance and Balanced; measure developer HUD separately from real traces. Set a device-specific default only once evidence supports it. Continue environmental art/region integration incrementally under these budgets without changing the Christmas release. No production adapter or deployment is authorized by this report.
