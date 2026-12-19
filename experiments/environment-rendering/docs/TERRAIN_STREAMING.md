# Terrain streaming / grid seam remediation — experimental only

Baseline public-device implementation: `17ce5d7ff343ac4ffc3bc43223fbe110cef9b626`, draft PR #129. Instrumentation-only baseline: `5c8fd1a3c455d2a1958cd88bd0c5f071228fd402` ([CI browser run](https://github.com/iramler/paw-quest/actions/runs/50530391350)). Main unchanged at `1e473230be8bdca1e02f2957c2b8ffcf23ad6a76`; Christmas release pin unchanged. No production or preview files, deployment workflows, artwork or saves modified. Only the separately hosted Site is eligible for republishing after regression checks.

## Physical-device observations and existing short benchmark

Creator reported initial stutters on new traversal across all three presets, smooth revisits at first then recurrence, and thin seams. High was not noticeably sharper than Balanced on phone. The supplied Pixel export (landscape CSS 862×303, native DPR 2.625; three Standard trials, seeds and short path matched) measured the following **warmed** rAF cadence; original raw user-generated file remains private in the user's Library.

| Quality | FPS | median / p95 / p99 interval (ms) | max interval ms | intervals >25ms | estimated retained MiB | terrain build time |
|---|---:|---|---:|---:|---:|---:|
| Performance | 89.88 | 11.1 / 11.2 / 11.2 | 11.3 | 0 | 31.8 | 0 |
| Balanced | 89.87 | 11.1 / 11.2 / 11.2 | 11.3 | 0 | 40.3 | 0 |
| High | 89.88 | 11.1 / 11.2 / 11.2 | 11.5 | 0 | 64.3 | 0 |

90 Hz cadence, not necessarily physically presented frames; no long traversals or measured generation during that 12-second sampling window. This supports investigating chunk generation, not changing art or quality.

## Protocol and hypotheses

The old terrain cache synchronously computes 37,636 samples per 582×582 chunk (four alpha masks with a 3px lattice), then five opaque/premultiplied compositing passes. Multiple boundary crossings can require two or more chunks at once, with LRU eviction. Cache capacity 10/14/24 is still the preset policy and visible count is protected. Shadow surface is normally static except regeneration/preferences. Terrain guard overlap previously drew the outermost, edge-clamped mask samples of adjacent chunks over interior pixels at fractional translations. Other stutter contributors may include GC, GPU raster/compositor scheduling, or browser engine overhead; these are hypotheses not device-trace conclusions.

New 120-second protocol: seed 426, zoom 1, one fixed horizontal synthetic path y=1152 from x=340 to 2732 at .18 world px/ms, oscillating at the ends. Same world camera clamp; synthetic test intentionally bypasses collision only during benchmark, actual exploration retains collisions. Start cold, label first leg cold (13.29s), repeated passes to 80s, explicitly evict cached terrain at 80s and measure recovery to 120s. Explicit eviction is a deliberately induced event not evidence of natural eviction; ordinary traversal excludes first 0.5s and 80–80.5s. First interval is zero (initial work recorded separately); interval at frame N includes prior JS, browser scheduling/presentation, not only current draw N. A post-build slow-frame measure joins interval N to previous draw N-1. rAF is a cadence proxy. Frame >33.33/50/100 ms counts, effective FPS, median/p95/p99/max and stage timings, cache hit/miss/build/eviction, and retained canvas estimates are exported. Test two fresh contexts per engine in the same 862×303 CSS viewport/native DPR 2.625, Balanced standard; CI browser jobs are hardware blocks. Repeated baseline and optimized jobs have identical conditions but can occupy different runners (no causal between-run FPS inference). Previous cross-browser desktop/mobile emulation and regression tests remain enabled.

### CPU-only isolation (not FPS)

A stub-canvas Node simulation replayed the same 120-second route twice per preset at virtual 60 Hz. Canvas APIs are no-ops, but the actual mask computations and eviction policy use real monotonic clock. This measures JS work only, no actual browser draw/frame cadence. Run `node experiments/environment-rendering/tests/terrain-cpu-probe.mjs` on instrumented baseline and optimized sources. The initial baseline preceded optimization; a repeated baseline/optimized run then used the same machine. Lossless work-frame records: [initial baseline](evidence/traversal/baseline-initial.cpu.json.gz), [repeat baseline](evidence/traversal/baseline-repeat.cpu.json.gz), [repeat optimized](evidence/traversal/optimized-repeat.cpu.json.gz).

| Quality | Ordinary foreground chunk builds, each repeat (before → after) | Worst ordinary per-frame generation work ms, two repeat range (before → after) |
|---|---:|---:|
| Performance | 30 → 0 | 42.32–60.02 → 3.35–3.89 |
| Balanced | 16 → 0 | 37.87–75.82 → 2.86–2.98 |
| High | 16 → 0 | 35.82–36.67 → 3.06–3.13 |

Both Balanced/High generate 24 chunks total (12 OG and 12 deliberately regenerated); Performance 38 including 18 ordinary evictions on this corridor. After optimization eight foreground chunks (cold start and explicit eviction) remain in each trial; other builds occur ahead of need. This shows a credible mechanism for pauses even with an overall high hit rate. CPU timings include allocation/GC and row-budget overshoot, not a strict hard real-time bound.

## Implementation

- Retained limit unchanged at 10/14/24, grows only to required visible-count as before. Direction-aware near/future viewport (180px + 180px forward extension), distance-aware victim selection, 72px resident score bias, visible protection, at most one in-progress speculative chunk. No indiscriminate capacity enlargement.
- Foreground miss retains synchronous complete fallback to avoid any visible empty terrain or movement restriction (scene jumps, initial load, resize or exceptional slow hardware can still cause work). Preload approaching tiles with incremental row batches using a 2.5ms soft budget, then at most one indivisible composite pass/frame; one reused overlay and mask upload canvas for all work. All mask lattice coordinates, blends, terrain geometry, artwork, colliders, tree positions, quality caps and backing sizes stay unchanged.
- Active partial job holds approximately 1.29 MiB output + four 194×194 RGBA masks (0.57 MiB) + workspace 1.44 MiB, maximum ~3.30 MiB extra retained during prefetch. Release workspace when idle and obsolete jobs on invalidation; temporary peak browser/GPU copies not measured. Existing memory budget estimates now include in-progress work. No new art/worker/library dependency.
- Chunk draw clips each cell to a shared integer backing-pixel rectangle, then draws the original padded source at the exact unrounded world transform. The adjacent cell has the same integer cut, sufficient internal guard sampling and no outer padded-edge overwrites. Unlike per-tile scaling, this does not distort relative texture placement. Test-only seam probe compares source stitched contiguous reference against legacy overlap and registered clips at fractional scale/translation; pixel differences due to raster quantization possible. Representative screenshots and readback are required before declaring visual success.

## Browser confirmation

### Instrumented baseline (measured browser cadence)

| Engine | Mean FPS | Median / p95 / p99 ms (range across 2 reps) | Worst interval ms | >33.3 / >50 / >100 ms (sum) | Observed foreground builds (per run) | Hit rate | Max estimated retained MiB |
|---|---:|---|---:|---|---|---:|---:|
| chromium | 59.76 | 16.7 / 16.7–16.8 / 16.8 | 133.4 | 20 / 7 / 3 | 24 | 99.933% | 37.67 |
| firefox | 59.89 | 17.1 / 17.1 / 17.1 | 116.7 | 6 / 3 / 2 | 20 | 99.944% | 37.67 |
| webkit | 53.88 | 18.0 / 21.0 / 23.0 | 144.0 | 23 / 20 / 4 | 24 | 99.925% | 37.67 |

The two Chromium trials recorded 20 intervals >33.3 ms, all following a foreground build. WebKit had 23 such intervals, 20 immediately following a build. Firefox had six, three after recorded builds; its first draw was omitted when its initial rAF interval was zero (four missing cold chunks in each baseline run). The optimized instrumentation records that initial draw; compare the ordinary-build counts separately. All engines recorded zero natural eviction on the fixed Balanced corridor, 12 forced evictions per trial, and zero builds during the warm repeated phase. WebKit recorded one >33.3 ms warm interval without generation, so chunk builds cannot explain every pause. Renderer/CPU/GPU contributions on the physical Pixel remain unseparated.

#### Phase-specific baseline

| Engine | Phase | Mean FPS | Worst ms | >33.3 / >50 / >100 ms (total) | Foreground builds (rep 1 / 2) | Forced evictions (rep 1 / 2) |
|---|---|---:|---:|---|---|---|
| chromium | cold | 58.87 | 133.4 | 10 / 3 / 2 | 12 / 12 | 0 / 0 |
| chromium | repeated | 60.00 | 16.8 | 0 / 0 / 0 | 0 / 0 | 0 / 0 |
| chromium | after-forced-eviction | 59.66 | 116.7 | 10 / 4 / 1 | 12 / 12 | 12 / 12 |
| firefox | cold | 59.29 | 116.7 | 4 / 2 / 2 | 8 / 8 | 0 / 0 |
| firefox | repeated | 60.00 | 17.3 | 0 / 0 / 0 | 0 / 0 | 0 / 0 |
| firefox | after-forced-eviction | 59.90 | 50.3 | 2 / 1 / 0 | 12 / 12 | 12 / 12 |
| webkit | cold | 53.06 | 144.0 | 12 / 10 / 2 | 12 / 12 | 0 / 0 |
| webkit | repeated | 54.10 | 34.0 | 1 / 0 / 0 | 0 / 0 | 0 / 0 |
| webkit | after-forced-eviction | 53.80 | 104.0 | 10 / 10 / 2 | 12 / 12 | 12 / 12 |

### Optimized matched-protocol browser results

| Engine | Mean FPS | Median / p95 / p99 ms (range of 2 reps) | Worst interval ms | >33.3 / >50 / >100 ms (sum) | Foreground / prefetched builds per rep | Hit rate | Max retained MiB |
|---|---:|---|---:|---|---|---:|---:|
| chromium | 59.93 | 16.7 / 16.7–16.8 / 16.8 | 100.0 | 4 / 4 / 0 | 8 / 16 | 99.978% | 39.68 |
| firefox | 59.90 | 17.1 / 17.1 / 17.1 | 149.9 | 4 / 4 / 2 | 8 / 16 | 99.978% | 39.68 |
| webkit | 37.24 | 27.0 / 31.0 / 33.0 | 183.0 | 70 / 4 / 4 | 8 / 16 | 99.964% | 39.68 |

#### Before and after: ordinary traversal (excludes startup/forced-flush half second)

| Engine | Ordinary synchronous builds (per rep) | Ordinary >33.3 ms (sum) | Overall >33.3 ms (sum) | Worst ordinary frame ms | Peak combined MiB |
|---|---|---|---|---|---|
| chromium | 16/16 → 0/0 | 16 → 0 | 20 → 4 | 50.1 → 16.8 | 37.67 → 39.68 |
| firefox | 16/16 → 0/0 | 2 → 0 | 6 → 4 | 49.5 → 17.5 | 37.67 → 39.68 |
| webkit | 16/16 → 0/0 | 19 → 66 | 23 → 70 | 64.0 → 50.0 | 37.67 → 39.68 |

#### Optimized phase results

| Engine | Phase | Mean FPS | Worst ms | >33.3 / >50 / >100 ms (sum) | Foreground builds (rep 1 / 2) | Forced evictions (rep 1 / 2) |
|---|---|---:|---:|---|---|---|
| chromium | cold | 59.63 | 100.0 | 2 / 2 / 0 | 4 / 4 | 0 / 0 |
| chromium | repeated | 60.00 | 16.8 | 0 / 0 / 0 | 0 / 0 | 0 / 0 |
| chromium | after-forced-eviction | 59.90 | 83.4 | 2 / 2 / 0 | 4 / 4 | 12 / 12 |
| firefox | cold | 59.40 | 149.9 | 2 / 2 / 2 | 4 / 4 | 0 / 0 |
| firefox | repeated | 60.00 | 17.5 | 0 / 0 / 0 | 0 / 0 | 0 / 0 |
| firefox | after-forced-eviction | 59.90 | 83.5 | 2 / 2 / 0 | 4 / 4 | 12 / 12 |
| webkit | cold | 36.42 | 183.0 | 10 / 2 / 2 | 4 / 4 | 0 / 0 |
| webkit | repeated | 37.30 | 46.0 | 41 / 0 / 0 | 0 / 0 | 0 / 0 |
| webkit | after-forced-eviction | 37.43 | 121.0 | 19 / 2 / 2 | 4 / 4 | 12 / 12 |

#### Runner blocking and seam evidence

| Engine | Baseline runner CPU | Optimized runner CPU | Legacy maximum mean seam RGB difference | Registered maximum mean seam RGB difference | Unfilled pixels |
|---|---|---|---:|---:|---:|
| chromium | AMD EPYC 9V74 80-Core Processor | Intel(R) Xeon(R) 6975P-C | 0.13036 | 0.00008 | 0 |
| firefox | AMD EPYC 9V45 96-Core Processor | AMD EPYC 7763 64-Core Processor | 0.09033 | 0.00008 | 0 |
| webkit | Intel(R) Xeon(R) 6975P-C | INTEL(R) XEON(R) PLATINUM 8573C | 0.08574 | 0.00016 | 0 |

All 27 seam test configurations (3 engines × 3 presets × 3 zoom/fractional translation combinations) compare against a contiguous ground reference. Registered boundaries have no unfilled sentinel pixels. Actual rendered seam triptychs, mobile preset screenshots and matched before/after dense/canopy scenes were inspected; no visible new grid line, incomplete terrain, composition change or new noticeable blur in those samples. This is not a pixel-identity claim for all zoom/viewport hardware. See [the screenshot and data index](evidence/traversal/README.md).

**Remaining WebKit performance gate:** mean cadence 53.88 → 37.24 FPS and >33.3ms intervals 23 → 70 despite 20 → 4 intervals >50ms and no ordinary synchronous chunk builds. All 41 optimized >33.3ms warm-phase intervals occurred with no terrain generation; warm synchronous draw maximum was 3–4ms. Baseline ran on Xeon 6975P-C, optimized on Xeon Platinum 8573C. This is not a verified WebKit speedup and does not establish the clipping change as the cause; hardware and browser presentation work are confounded. Next: controlled same-run WebKit warm A/B clip versus guard overlap, then physical iOS Safari verification, before any production adoption. The independently hosted lab is a testing candidate for the Android Pixel, not production acceptance.

Browser FPS is rAF cadence and hardware differs between several baseline/optimized runners; the matched path is descriptive, not a same-CPU causal FPS experiment. The independently repeated same-machine CPU-only test isolates the changes in foreground generation. Initial or forced cache flush can still exceed 100 ms; Firefox and WebKit startup were worse in the optimized run (Firefox also had substantially more initial shadow-generation time), making it important not to characterize the worst overall frame interval as universally improved. The max additional transient working surfaces are 3.30 MiB, paired observed peak combined increase is recorded above; retained cache returns to its warm estimate, and the limit is unchanged. Actual GPU copies and thermal throttling remain unmeasured.

Regression results: all browser jobs successful ([run 50531967548](https://github.com/iramler/paw-quest/actions/runs/50531967548)); Chromium/Firefox/WebKit desktop and Chromium/WebKit mobile projects include DPR/resizing, deterministic placement and collisions, scene screenshots, canopy reveal, terrain transitions, quality and touch interactions. The added 120-second protocol and raw exports and fractional boundary tests passed. [367/367 Node tests and seeded balance simulations](https://github.com/iramler/paw-quest/actions/runs/50531967582) passed. [Pages staged artifact build and smoke check](https://github.com/iramler/paw-quest/actions/runs/50531967547) passed, deployment skipped.

## Retesting and rollback

Use [the public lab](https://paw-quest-environment-lab.tealalto64.chatgpt.site). The updated experimental Site version 2 (source `3a3be6ce4fccd2f7e3ea44f94feb8b0f7c73a7e0`, published Dec 19) was confirmed active and loaded in a cloud browser. Its actual 120-second button started the cold phase; cancel restored controls. Full completion/export was checked by the browser suites, not repeated on the public URL. Refresh/reopen your tab, use Balanced Standard and run the new 120-second test twice (phone landscape, foreground, no orientation changes). Export the complete results JSON before reloading; try Performance and High only if needed. Walk repeatedly across the same corridor yourself and look especially while new chunks enter view and at thin seams. Test actual iPad/iPhone Safari and Android chrome; UI results are not physical-device success until you retest. If the intentionally forced cache flush at 80s causes a momentary hitch, this is distinguished from ordinary movement. After a run, previous settings and location return. A real GPU/thermal trace or a longer multi-route test is still required if stutters persist.

Rollback source: revert experimental commits to the tested starting checkpoint (no force push or main change). Roll back the separate Site publication to version 1 (source `a532fd8cf13e44aa3952908f1a3449068ad5b4e7`) via Sites version history if necessary; disable public access only if requested. No production deployment.
