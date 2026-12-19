# Rendering architecture

## Source and safety
Reviewed the six planning documents on [planning branch](https://github.com/iramler/paw-quest/tree/planning/graphical-overhaul-architecture/design/graphical-overhaul), the [audit PR #127](https://github.com/iramler/paw-quest/pull/127), [issue #123](https://github.com/iramler/paw-quest/issues/123), and [model discussion](https://github.com/iramler/paw-quest/issues/123#issuecomment-7826115355). Do not repeat audit. Baseline latest main at commencement, `1e473230be8bdca1e02f2957c2b8ffcf23ad6a76`. Release pin (production and willowbrook) `2e8966f4c450bbe10dd3bb64185a185615a1c056`.

Pages build workflow permits PR artifact builds, but deploy job requires main ref, non-PR event, and current main SHA. Main push is the only push trigger. Existing test workflow is read-only on push and PR; desktop browser workflow is read-only on PR. Existing production smoke workflow is path-filtered; none of its trigger paths are touched. Site builder uses explicit copy list: src/assets and seven legacy/preview/about routes; experiments/environment-rendering is not copied. No deployment configuration, existing workflow or game asset modified. A new sandbox-specific test registration is the only added file outside the experiment. PR is draft and must not merge.

## Coordinate contract
The completed audit confirms 24 logical px/tile, 48 backing px/tile at default camera. User requested 48 px logical world in sandbox. Therefore 48 sandbox units = one original tile; transform from production logical pixel coordinates is a factor of 2, no production changes. Map 64 × 48 tiles (3072 × 2304). CSS screen = (world-camera) × zoom + screen center, backing × capped DPR. Explicit inverse transform is available; nominal village zoom .72. Production uses a fixed 16:9 view; sandbox responsive viewport may show more area. Lyra 64×96 sheet cells draw at 49.16×73.72 in sandbox, matching legacy 24.58×36.86 canvas scale, with foot offset trial. Camera clamp and exponential tracking. No architecture coupling to production movement or saves.

## Passes and responsibilities
| Pass | Implementation |
|---|---|
| Base | World-aligned repeated approved meadow WebP. |
| Terrain transitions | Low-resolution continuous world-space signed distance and seeded value-noise masks; cached textured chunks. |
| Ground decorative objects | Extensible renderer.decorations draw contract; no new art supplied. |
| Shadows | Independent supplied assets, scale/offset per ground point; cached at half-resolution world scale; composite once with capped layer opacity and optional extra blur. |
| Depth objects | Cull by scaled canvas bounds + shadow margin; stable ground-Y/ID order. Trunk and crown share normalized pivot; normal non-revealed tree uses exact cached visible composite prepared once from the approved split layers. |
| Character | Existing approved Lyra sheet, keyboard pose and per-frame direction; ground contact distinct from visual canvas. |
| Canopies | Separate layer draws directly after own trunk at depth; local feathered opacity adapts when actual sampled canopy overlaps player behind the anchor. |
| Atmosphere | Optional hook after scene objects; unimplemented effects intentionally. |
| Developer overlay | Grid, circles, anchors and stats independent of environmental artwork. |

Tree canopies are not all painted in a globally highest pass: that would cover foreground actors and nearer trees incorrectly. Instead order each object's independent layers in its depth group; an intersecting foreground canopy reveals locally without fading trunk. Geometric splits may contain low foliage in trunk or branches in crown; feedback-based masking or revised artwork partition may be necessary. Use alpha occupancy map (80×92 per species, sampled at 12 player points), no per-frame readback; smooth opacity over ~120ms or immediate OS reduced motion. Initial whole-crown fade was visually unacceptable (tree became apparent stump), so final prototype applies a player-centered feathered cutaway in a canopy-only scratch surface. Multiple intersecting crowns may still hide parts of Lyra; low foliage inside a trunk layer remains opaque. Future buildings, rocks, bridges, landmarks adopt scene entities with id, anchor, per-part registration, bounds, collision/interaction independent of art, optional reveal policy. The demonstration manually places eight fixture trees (not bespoke landmarks); no production collision data consumed.

## Terrain alternatives
Whole-scene cached composite is simplest and seam-free but ~27 MiB for 3072×2304 ground. Tile/autotile atlases require variants and expose grids. Per-frame clipping with texture pattern and path masks simplifies cache but increases frame work. Chunks: 12×12 tile (576px) plus 3px guard each side; world-space pattern transformation resets origin so no camera-relative texture swimming; masks use a common 3px sample lattice. A 24-entry LRU limit bounds complete demo scene to ~31 MiB; a full viewport at min zoom may need most chunks. Only camera-visible chunks draw; padded chunks overlap at render time so fractional camera transforms cannot expose background between adjacent surfaces. Regeneration of plants does not invalidate ground. Width/irregularity do invalidate; interactive rebuilding may hitch. Next step: limit cache by measured target device and prewarm edge chunks during safe time. Terrain source prototype included an offline grayscale alpha mask without reusable runtime code. Reference stored in docs; recreated its mask-feather/noisy-edge principle in continuous distance fields rather than tiling a specific example mask. No visual collision dependency.

## Decisions from audit
- Immediately applicable: Canvas 2D, world origin, shared pivots, independent masks/shadows, culling, cache, deterministic decorations, stable sort, local canopy reveal, preserve original sprites and storage isolation.
- Experiments: registration, sizes, crop/readability, cached chunk seam behavior, density and species clustering, terrain scale, shadow softness, desktop rendering cost.
- Defer: direct gameplay-map adapter, exact production palette and camera parity, elevation/roof bands, water, buildings, caves, understory, landmark authoring, new artwork, mobile input, seasonal assets, lighting animation, touch-to-move, battle and save changes. No engine rewrite.

## Browser-driven performance revision
Initial renderer blitted all visible shadow images to a screen surface each frame and drew both tree parts even when no reveal was needed. Initial Chromium/Firefox showed severe density-related frame loss. Final renderer caches a stationary shadow field at half world resolution (1536×1152, 6.75 MiB), rebuilding only on vegetation or shadow geometry/softness changes. Extra softness blurs the already-composited layer once; opacity remains a per-frame capped scalar. Camera blits just the visible subrectangle. Non-revealed trees use native-resolution visible-crop composites assembled once from complementary approved layers (10.54 MiB additional surfaces). The canopy remains independently drawn with local reveal when necessary. Scratch surface is reused, and ResizeObserver avoids per-frame DOM layout queries; source artwork is unchanged. This is a deliberate CPU/memory tradeoff, not a final mobile asset strategy. Shadow filter availability is browser dependent; supplied masks are intrinsically blurred.

## Performance optimization follow-up

See [PERFORMANCE.md](PERFORMANCE.md) for measured screening, quality policy, atlas registration, memory budget and confirmation. New renderer uses source-space rectangles projected onto one selected crop atlas per species; the precomputed normal composite eliminates full-resolution cached combined surfaces. Quality caps are independent of the scene model. Static depth order is cached, and visible terrain chunks override the nominal LRU budget to prevent thrashing. New packs, presets, test fixtures and gallery are experimental only.

### Terrain streaming follow-up

The terrain cache now retains the same preset capacities but prioritizes current and approaching cells, incrementally prepares a single near-future terrain chunk under a soft row budget, and composites at most one speculative layer per frame. Visible misses finish immediately (no pop-in) and teleports/invalidation can still incur initial work. Shared integer backing-pixel clips with original padded, world-registered source transforms avoid overpainting edge-clamped guard samples. See [terrain streaming investigation and limits](TERRAIN_STREAMING.md).
