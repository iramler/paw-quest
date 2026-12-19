# Traversal evidence

These gzip-compressed JSON files retain the actual raw samples with metadata. Decompress with `gzip -dc filename.json.gz` or Python's `gzip.open()`. The CPU probe is virtual-time JS isolation, not a rendered browser FPS test.

- Instrumented baseline: [Chromium](baseline-chromium.json.gz), [Firefox](baseline-firefox.json.gz), [WebKit](baseline-webkit.json.gz) — two 120-second traversals per engine. [CI run and complete diagnostics](https://github.com/iramler/paw-quest/actions/runs/50530391350).
- CPU-only: [initial baseline](baseline-initial.cpu.json.gz), [repeated baseline](baseline-repeat.cpu.json.gz), [optimized repeat](optimized-repeat.cpu.json.gz).
- Optimized verification: [CI run](https://github.com/iramler/paw-quest/actions/runs/50531967548).

See [methodology, interpretation and rollback](../../TERRAIN_STREAMING.md). The physical Pixel data are summarized there, not republished.

## Optimized raw data and inspected screenshots

- **Chromium**: [raw traversal JSON](optimized-chromium.json.gz); [9 numerical seam cases](seams-chromium.json); [matched desktop before/after dense and canopy reveal](gallery/chromium/matched-balanced.jpg) (resized contact sheet, original full-size captures in workflow artifacts).
  - Performance: [actual mobile scene](gallery/chromium/scene-performance.jpg) and [actual 1:1 terrain-pixel triptych](gallery/chromium/seam-performance.png) (left contiguous reference, middle old overlapping guards, right new registered integer cuts at zoom .9).
  - Balanced: [actual mobile scene](gallery/chromium/scene-balanced.jpg) and [actual 1:1 terrain-pixel triptych](gallery/chromium/seam-balanced.png) (left contiguous reference, middle old overlapping guards, right new registered integer cuts at zoom .9).
  - High: [actual mobile scene](gallery/chromium/scene-high.jpg) and [actual 1:1 terrain-pixel triptych](gallery/chromium/seam-high.png) (left contiguous reference, middle old overlapping guards, right new registered integer cuts at zoom .9).
- **Firefox**: [raw traversal JSON](optimized-firefox.json.gz); [9 numerical seam cases](seams-firefox.json); [matched desktop before/after dense and canopy reveal](gallery/firefox/matched-balanced.jpg) (resized contact sheet, original full-size captures in workflow artifacts).
  - Performance: [actual mobile scene](gallery/firefox/scene-performance.jpg) and [actual 1:1 terrain-pixel triptych](gallery/firefox/seam-performance.png) (left contiguous reference, middle old overlapping guards, right new registered integer cuts at zoom .9).
  - Balanced: [actual mobile scene](gallery/firefox/scene-balanced.jpg) and [actual 1:1 terrain-pixel triptych](gallery/firefox/seam-balanced.png) (left contiguous reference, middle old overlapping guards, right new registered integer cuts at zoom .9).
  - High: [actual mobile scene](gallery/firefox/scene-high.jpg) and [actual 1:1 terrain-pixel triptych](gallery/firefox/seam-high.png) (left contiguous reference, middle old overlapping guards, right new registered integer cuts at zoom .9).
- **Webkit**: [raw traversal JSON](optimized-webkit.json.gz); [9 numerical seam cases](seams-webkit.json); [matched desktop before/after dense and canopy reveal](gallery/webkit/matched-balanced.jpg) (resized contact sheet, original full-size captures in workflow artifacts).
  - Performance: [actual mobile scene](gallery/webkit/scene-performance.jpg) and [actual 1:1 terrain-pixel triptych](gallery/webkit/seam-performance.png) (left contiguous reference, middle old overlapping guards, right new registered integer cuts at zoom .9).
  - Balanced: [actual mobile scene](gallery/webkit/scene-balanced.jpg) and [actual 1:1 terrain-pixel triptych](gallery/webkit/seam-balanced.png) (left contiguous reference, middle old overlapping guards, right new registered integer cuts at zoom .9).
  - High: [actual mobile scene](gallery/webkit/scene-high.jpg) and [actual 1:1 terrain-pixel triptych](gallery/webkit/seam-high.png) (left contiguous reference, middle old overlapping guards, right new registered integer cuts at zoom .9).

The full screenshots for every prior representative environment and all original raw benchmark exports remain in the linked workflow artifacts. CI raw JSON includes CPU identification, browser build, viewport, DPR, phase and per-frame diagnostics. Reproduce from the repository root: `npm run test:browser -- --grep "repeated 120-second traversal|fractional backing terrain boundaries"`.
