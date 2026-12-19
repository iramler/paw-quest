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

<!-- BROWSER_RESULTS -->

## Retesting and rollback

Use [the public lab](https://paw-quest-environment-lab.tealalto64.chatgpt.site). When the verified updated version is published, refresh/reopen your tab, use Balanced Standard and run the new 120-second test twice (phone landscape, foreground, no orientation changes). Export the complete results JSON before reloading; try Performance and High only if needed. Walk repeatedly across the same corridor yourself and look especially while new chunks enter view and at thin seams. Test actual iPad/iPhone Safari and Android chrome; UI results are not physical-device success until you retest. If the intentionally forced cache flush at 80s causes a momentary hitch, this is distinguished from ordinary movement. After a run, previous settings and location return. A real GPU/thermal trace or a longer multi-route test is still required if stutters persist.

Rollback source: revert experimental commits to the tested starting checkpoint (no force push or main change). Roll back the separate Site publication to version 1 (source `a532fd8cf13e44aa3952908f1a3449068ad5b4e7`) via Sites version history if necessary; disable public access only if requested. No production deployment.
