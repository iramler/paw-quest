# Validation report — pending browser evidence

## Automated tests
Local Node model suite 5/5 passed: manifest and files, deterministic placement, fixed anchors across strength, min spacing, manual overrides, density, scale limits, inverse transform, collision, continuous mask and multi-seed join behavior. Repeated simulation 50 seeds × 12 settings completed. Existing all-repository test workflow is separate; review checks on draft PR #129.

Browser harness uses existing desktop chromium/firefox/webkit projects; checks init, movement/camera, terrain chunk overlap, deterministic data, reveal, controls/export/import, viewport resize, logs and storage sentinel, screenshots and benchmarks. Browser run not yet verified. Local Chromium launcher failed because executable target /opt/codex/browsers/chromium was missing; Firefox/WebKit Playwright distributions not installed. Local server and cloud browser did not share localhost; do not infer cross-browser pass. Run results, screenshots and timings will be added only when actual tests execute.

## Preliminary artistic evaluation criteria
Use actual approved sprites and world-scale ratios; inspect grass continuity and paving seam, path contours, tree silhouette/pivots, trunk/crown ordering, shadow direction and low foliage, clustered woodland composition and avatar contrast. No original Concept D reference images available. No direct comparison, visual approval or screenshot-based claim until real evidence exists. Missing understory, rocks, aquatic terrain, built landmarks and decorative props naturally make meadow/clearing visually sparse.
