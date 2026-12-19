# Rendering performance investigation

Rollback reference: remote draft PR #129 head `fa4b9877ed2a83db039d303625ab2a64f9b1fc7e`. Main remains `1e473230be8bdca1e02f2957c2b8ffcf23ad6a76`; unchanged release pin `2e8966f4c450bbe10dd3bb64185a185615a1c056`. Existing Pages workflow only deploys on main, never PRs, and its assembler excludes this experiment. Only read-only CI checks will run.

## Screening design

Prior measurements in VALIDATION.md are historical, not a controlled browser comparison. This round compares native/backing DPR 1, 1.5, 2 at fixed CSS viewport 1180×720 within each browser job, adds one-factor contrasts for density, zoom, shadows, stationary camera and reveal. Two runs per condition in fixed shuffled/reverse order; same seed and world-space camera path driven by elapsed time rather than the variable number of frames. The reveal pair uses a fixed manual-canopy probe (static). The path is a renderer test fixture, bypassing movement/collision, not a gameplay replay. Fresh browser context per run, one-second warmup, 2.5-second measurement window; record all warmup and measured rAF samples, stage stopwatch timings, asset load and generation times, canvas dimensions, CPU/OS and memory estimates. Browser job is the hardware block; browser differences across jobs are confounded with hardware. rAF timing is a presentation-cadence proxy, not a GPU trace or proof of physically displayed frames. Delayed intervals >25 ms and estimated missed 60Hz opportunities are proxies.

Frozen JS reference fixtures come from rollback source with only test path and stopwatch instrumentation and explicit shadow/reveal-off short circuits; normal settings preserve the previous algorithm. They let the later confirmation compare both versions on one runner without downloading old commits or changing workflows. Original artwork and all geometry are unchanged. 

## Implementation and initial calibration

Screening uses the original source with instrumentation only. Within-engine paired replicate means (FPS):

| Treatment | Chromium | Firefox |
|---|---:|---:|
| DPR 1 standard | 59.6 | 60.0 |
| DPR 1.5 standard | 36.8 | 59.4 |
| DPR 2 standard | 21.0 | 37.1 |
| DPR 1 half density | 60.0 | 60.0 |
| DPR 1 double density | 42.9 | 60.0 |
| DPR 2 no shadow | 28.9 | 51.2 |
| DPR 2 static reveal | 22.2 | 37.0 |
| DPR 2 static no reveal | 23.4 | 41.0 |
| DPR 1 close zoom | 60.0 | 60.0 |
| DPR 1 static | 59.0 | 60.0 |

These short repeated within-browser trials establish that high backing resolution substantially degrades both engines, with a much larger cadence penalty than synchronous JS suggests in Chromium. Firefox's mean paint at DPR 2 (26.7ms) is over 3× DPR 1 (7.8ms); ground, shadow and objects all rise. Removing shadow blits helps but does not fully resolve pixel cost. Reveal off has a smaller benefit. Close zoom reduced visible objects; density stress hurts Chromium. Do not remove shadows or trees as the default solution. Derive independent backing caps and lighter texture packs; retain world geometry. WebKit screening remains critical.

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
