# Runtime asset inventory & registration

All binary runtime assets copied byte-for-byte; each recorded with dimensions, bytes and SHA-256 in [manifest](../assets/manifest.json). Source archive fingerprints and original master hashes are recorded. User's original ZIPs retain the full masters and original art; do not overwrite. The branch stores only required runtime artwork, not full-size editable originals or duplicate full-tree images. Lyra taken from latest main's exact sheet and JSON (64×96 cells, approved four directions; 256×384 sheet).

## Tree validation

| Species | Visible bbox (x0,y0,x1,y1) runtime | Proposed ground pivot (x,y) | Visible height range |
|---|---|---|---|
| Oak | 32,35,608,699 | 340,699 | 170–300 |
| Maple | 49,31,591,692 | 328,692 | 190–330 |
| Birch | 84,26,560,710 | 299,710 | 180–320 |
| Pine | 99,27,544,705 | 312,705 | 240–400 |
| Spruce | 114,25,524,705 | 322,705 | 200–360 |
| Willow | 28,58,612,702 | 264,702 | 200–380 |
| Sycamore | 18,87,622,702 | 272,702 | 240–420 |
| Beech | 18,93,622,703 | 299,703 | 200–360 |

All processed masters verified 1280×1472, all tree runtime trunks/canopies/shadows 640×736 RGBA with genuine transparency. Alpha compositing trunk then canopy reproduced **zero differing visible pixels and zero alpha overlap** for every runtime pair against supplied full runtime reference. No mirroring/rotation. Anchor chosen by median x of trunk pixels alpha >160 within last 12 opaque rows, and y of complete visible bbox bottom. This is a provisional empirical correction to source manifest's x=320; old README anchors occasionally disagree. A value near the trunk base is preferable to broad canopy center, notably willow and sycamore. Shadow aligns with same pivot plus southeast offset, adjustable. Collision radii trial values 12–20 px at standard height, scale by species/height. These are sandbox only and need visual review. Source shadows are synthetic with alpha maxima 85–95, may not match individual leaf shapes.

## Terrain

The grass/dirt WebP files are 288×192, fully opaque; source manifest says 6×4 tiles with legacy 144×96 logical dimensions. Here they repeat every 288×192 world pixels (6×4 48px tiles). Paving source is **384×384**, folder labeled pending_paving (artwork approved, scale/seams pending). Displayed at requested 288×288 without altering file. Grayscale dirt transition supplied only as offline prototype, included as reference. Original masters stay in ZIP.

Mean absolute per-channel opposite-edge difference compared with mean adjacent-pixel difference (horizontal/vertical):
| Asset | Edge | Adjacent |
|---|---|---|
| Meadow | 3.56 / 4.27 | 3.55 / 4.14 |
| Woodland | 0 / 0 | 3.58 / 4.36 |
| Village dirt | 1.74 / 3.04 | 3.33 / 5.19 |
| Woodland dirt | 1.45 / 2.55 | 2.78 / 4.33 |
| Paving | 5.27 / 7.00 | 4.29 / 6.85 |

Texture edge statistics support terrain repeats, but not a perceptual seam guarantee. Paving slight edge mismatch deserves in-engine review. Texture scale changes only through declared repeat dimensions, not canvas origin.

## Cost
Runtime environmental asset set ~5.1 MiB compressed + Lyra ~93 KiB. Decoded environmental images ~44.53 MiB (RGBA 4 bytes × dimensions) plus Lyra ~0.375 MiB; excludes browser copies and renderer canvases. Cache cap ~31 MiB at 24 × 582²×4, plus 6.75 MiB half-resolution world shadow field, 10.54 MiB cached composite crops, ~1.80 MiB reused reveal scratch and visible canvas (~3.24 MiB at 1180×720 DPR1, ~12.96 at DPR2). A temporary blur surface adds up to 6.75 MiB during rebuild. These costs exceed the prior prototype's **24 MiB additional decoded+surface target**, so downsample, crop, lossless WebP or pack per region only after visual review and timing measurements; do not assume mobile acceptance. Tree source images have transparent padding and multiple decoded layers; optimize by crop with preserved part offsets (not a change to original art).

For reproducible read-only validation against the two original attachments, install Pillow/NumPy and run `python tools/validate_assets.py /path/to/paw_quest_approved_terrain_assets.zip /path/to/paw_quest_tree_library.zip` from the experiment directory. This verified source archive fingerprints, byte-identical runtime sprites and terrain, exact visible reconstruction, zero overlapping alpha, master dimensions/hashes and opaque terrain. No replacement assets written.

## Runtime derivatives (performance follow-up)

[Runtime manifest](../assets/runtime/manifest.json) records each lossless WebP atlas's dimensions, bytes, SHA-256 and exact source/destination rectangles; [builder](../tools/build_runtime_packs.py) verifies original SHA-256 values and lossless visible pixels/alpha of written atlases. Source master and runtime tree PNGs remain unchanged. Compact pack uses .625 source scale and 11.78 MiB decoded atlas memory; High uses native size and 28.89 MiB. Both use half-resolution shadows because the cached world shadow surface already downsamples. See [optimization report](PERFORMANCE.md) for total estimated memory, transient overlap, and quality policy.
