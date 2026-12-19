# Paw Quest production asset guide

**Proposed handoff for Concept D · December 16, 2026**

[Architecture audit](Paw_Quest_Graphical_Architecture_Audit.md) · [Inventory](Paw_Quest_Graphical_Asset_Inventory.md) · [Willowbrook prototype plan](Paw_Quest_Willowbrook_Prototype_Plan.md)

## Existing requirements and proposed art standards

| Topic | Confirmed in release | Proposed production standard |
| --- | --- | --- |
| World scale | One tile is 24 logical world pixels. At 768-wide canvas, one tile occupies 48 backing pixels at zoom 1, ~34.56 in the village, and ~40.32 in zone maps. Canvas backing width can double. | Author in tile units. Default runtime density is 48 source pixels per tile for environment assets. Keep an editable 4× working master at 96 pixels per tile after cropping, plus the original high-resolution artwork when useful. Export one runtime density first and judge at actual gameplay size. |
| Character scale | Lyra, Halo and Angel use 64×96 overworld cells, drawn as ~24.58×36.86 world-pixel canvases before camera zoom. Cell height includes transparent padding. Lyra's authored baseline is near the bottom of the cell. NPCs have individual foot points and scales. | Use visible feet-to-head measurements on approved adult sprites for proportion checks, including approved Mom and Dad. Use Lyra and Halo too when judging silhouette contrast and occlusion. Preserve their frames, foot/hover baselines, filtering and palette. |
| Camera | Fixed 2D projection, grid-aligned plan with visible fronts and tops, 16:9 world and camera zoom by map type. | Orthographic illustrated three-quarter top-down view, south-facing facade fronts visible and straight horizontal rows. Shallow visible side/tops, consistent verticals, zero vanishing-point drift. Compare against the equivalent in-game shot before accepting art. |
| Props and footprints | `stamp` often aspect-fits and bottom-centers illustrations in authored rectangles. Other paths use explicit sprite feet or hand-coded offsets. Map collision and interactions use tiles and footprints. | Use an explicit ground origin in every cropped runtime image. Measure and record canvas, art envelope, safe overhang and all part offsets. Keep visual dimensions, collision footprint and interaction footprint independent. Preserve existing blockers and approaches in review composites. |
| Lighting | Procedural contact ellipses, manually shaded art, local gradients and effects. | Upper-left neutral-warm main light, soft southeast cast shadows for environment art, and neutral-brown/green or slate shadow color chosen per palette. Ground contact belongs in a separate shadow image or renderer primitive. Bake ambient occlusion and material form into the prop, with a transparent exterior. |
| Files | Illustrated environment typically WebP. Character sheets PNG plus JSON, existing props registered in JS. | Lossless PNG for editable transparency, masks and animated sheets. Runtime WebP for static art after alpha/texture comparison. Use lossless WebP or PNG for thin alpha, mask or hard-edge problems. Begin opaque terrain preview near WebP quality 82–88 and adjust visually. JSON manifests describe render-only semantics. |

**Size examples.** A three-tile-wide by 3.5-tile-tall tree has a 72×84 world-pixel envelope, a nominal 144×168 runtime art canvas and a 288×336 working crop, before padding. A four-tile material repeat exports at 192×192 runtime and 384×384 working. A final placement can be a fraction of a tile. Round export dimensions to the nearest pixel. Position and scale by the declared world dimensions. Generator output may start at 1024×1024 or a suitable 1536px-class landscape/portrait canvas. Crop, resample and validate it locally to the exact target.

## Composition, materials and proportions

- Paint quiet base textures with broad watercolor or gouache-like variations and restrained high-frequency grain. Build textural variation at about two to four tile intervals. Use a small family of hand-painted accents rather than scatter across every tile. Turn repeating art into a seamless 3×3 swatch and inspect opposite edges, color value and line continuation. Base texture should repeat cleanly with no alpha padding. Tiling and masks stay world-aligned as camera pans, during zoom, and across chunk seams. Separate reusable materials from feature-specific marks and cast shadows.
- Work from the current scene at its existing camera. For a 2× runtime texture, evaluate at actual 24-world-pixel tile spacing on village, indoor and regional shots. Check visual ratios with an adult-resident silhouette standing two directions beside furniture. Preliminary targets from the visible adult head-to-foot height are counter worktop approximately 45–60% and door opening about 115–145%. Chair seat is around 28–40% and table top around 45–60%. Treat these as visual calibration ranges within the existing footprints. Room walls, trim and oversize furnishings remain subject to the screenshot and walkability test. Preserve purple furniture and familiar character-relative dimensions, including the bed. Reuse the refitted counter/table before commissioning replacements.
- Maintain warm village greens, golden earth, teal and timber. Deep summer greens and organic earth in woodland. Muted slate/violet for ordinary caves. Selective magenta/violet on corrupted objects. Balanced blue-white at the purified shrine. Soft turquoise highlights around recovery. Use nearby color swatches to harmonize reuse instead of recoloring approved sprites. Keep walkable paths visually quieter than their edges and preserve clear route cues through shadow.
- On a tree, paint trunk and low foliage as the base, crown/overhang as a registered piece, and the ground shadow separately when applicable. Reuse the same origin across parts even when a part is cropped. For buildings, align wall and roof around the same base and threshold. Upper pieces may reveal only when a path actually overlaps them. A contact shadow must sit under the footprint and must not imply a wider physical obstacle. A fringe of low greenery can soften prop bases if it preserves crossings and approach cues.
- For water, use a subtle shallow band and darker channel gradient, bottom-facing and shoreline stones, and sparse transparent highlights. Water art and surface motion share a registered clip. A standalone weathered rock or plant is a prop. A submerged rock has softened value and color and belongs beneath the water highlights. A runtime effect skips the dry spring. Keep static warmth from sunlight or hearth away from text and avoid scene-wide color changes.

## File, anchor and animation conventions

1. Use the asset ID `family-subject-variant` in lowercase hyphenated English. Use suffixes `-base`, `-overhead`, `-shadow`, `-mask` or `-sheet`. Keep asset IDs stable across revisions. Use a revision field for updates and include the exact approved reference used for each item.
2. One cropped prop image should have 2–4 transparent pixels of guard space at runtime (4–8 on the 4× master), plus space deliberately needed for optical effects. Keep RGB edge bleed to prevent halos and alpha fringes on bright and dark backgrounds. Trim arbitrary excess. The guard is part of the named pixel coordinate system. A seamless texture has zero transparent border. Atlas cells must share dimensions and have the same registered origin, with 2 px edge extrusion per packed region when a later build tool supports it. Use consistent straight-alpha PNG input and test encoded output.
3. The manifest's origin and part offsets are expressed in runtime source pixels. Authored placement is in tile coordinates. The origin anchors the prop at a grounded point, usually bottom center of its solid base. It can be outside a cropped overhead part. Store a single common part coordinate frame, integer part offsets, and an integer logical source canvas. A part blits at ground position plus `(partOffsetPx - originPx) / pixelsPerTile` in tiles. Bounds include each painted part plus expected motion and shadow. Record interaction footprint only for mapping review. Use a deliberate depth offset relative to ground only where an art reviewer can reproduce the visual case.
4. Use static layers first. Loops use 3–4 frames at an initial 180–280 ms per frame, left to right and top to bottom, zero-based row/column, transparent background, fixed frame pivot. Give each a static frame and optional locally authored phase offset. Avoid baked frame-wide shifts. Export ripple shapes and static variants first. Engine-driven clipped highlights can provide the first brook animation. Preserve existing story animations and test reduced motion. Optional twinkle, water and leaf motion should stop, or hold a still frame when reduced motion is active.
5. Proposed source folders outside runtime `design/graphical-overhaul/source-art/<family>/` with originals, working masters, approval contact sheets and revision notes. Proposed runtime `assets/environment/<pack>/` with `common`, `willowbrook`, `woodland`, `interiors`, `water`, `caves` as packs as needed. Keep existing `assets/mode-d/` paths valid and reference them by ID where reused. Store source-of-truth render manifests with runtime assets or through the visual scene registry. Keep one physical copy of shared art. Generated combined previews stay out of the game payload.

### Manifest example for authoring discussion

The numbers are example metadata for a 3×3.5-tile tree. `footprint` is relative to the placement's authored grid cell and documents the matching game footprint. The manifest does not establish collision.

```json
{
  "schemaVersion": 1,
  "id": "tree-oak-village-a",
  "revision": 1,
  "pack": "willowbrook",
  "pixelsPerTile": 48,
  "worldSizeTiles": [3, 3.5],
  "originPx": [72, 148],
  "footprint": { "authority": "existing-map", "solidCells": [[0, 0]], "interactionCells": [] },
  "visualBoundsPx": [0, 0, 144, 168],
  "parts": [
    { "role": "shadow", "file": "tree-oak-village-a-shadow.webp", "sizePx": [120, 36], "offsetPx": [12, 132] },
    { "role": "base", "file": "tree-oak-village-a-base.webp", "sizePx": [144, 108], "offsetPx": [0, 56] },
    { "role": "overhead", "file": "tree-oak-village-a-overhead.webp", "sizePx": [138, 114], "offsetPx": [3, 0] }
  ],
  "overheadPolicy": "reveal-on-overlap",
  "reference": "approved Willowbrook oak reference and village tree placement sheet",
  "approval": "pending"
}
```

For animated assets add `frameSizePx`, `frames` with row/column and durations, `loop`, `stillFrame`, and optional clipping role. Also record authorship/source, art revision date, exported dimensions and file sizes in the submission manifest, attributable hard references, and any fit/lighting exceptions for review. Visual bounds in the example use `[x,y,width,height]` in the common canvas.

## Independent production workflow and quality control

1. In regular ChatGPT, attach the approved reference frame and a crop of the current placement at gameplay scale. Request one reusable material or prop family, with required variants and sizes from the [inventory](Paw_Quest_Graphical_Asset_Inventory.md). Provide its footprint and adult-sprite contact scale as reference. Ask for separate parts with a shared origin or a layered source that can be split and inspected. An asset sheet can be an intermediate approval artifact.
2. Use a local editor or asset-preparation scripts for the exact tile repeat, registration, transparency, padding, export, alpha inspection and manifest. Export final flat layers and include a contact sheet showing full resolution, gameplay size, the unchanged approved sprites, plus transparent, bright and dark backdrops. For terrain show the repeated 3×3 swatch. For tall props show behind, overlap and in-front composites. Pair the new art with the existing view on the same camera and geometry.
3. Review approved silhouette, shared light direction, color hierarchy, edge quality, readability and correct origin. Overlay the current occupancy and approach cells at scale. Inspect collision-readability drift around furniture, trunks, roofs, shorelines and cave ledges. Reject blurred mask edges where they imply an open lane, visible rotation of directional shadows, mismatched registration, visual seams, jagged alpha or scaled-up substitute character art.
4. Verify exact image dimensions and MIME type, positive part sizes, references resolve, and matching animation pivots. Record compressed bytes and decoded estimates. Flag each brand-new static single prop above 100 KiB and obtain an explicit size justification for larger exceptions. A small material tile should normally be far smaller. The whole prototype pack has a shared budget in the [prototype plan](Paw_Quest_Willowbrook_Prototype_Plan.md). Approve the production contact sheet before integration and the matched gameplay captures before expanding the asset order.
