# Paw Quest — Environmental Rendering Sandbox

**Experimental only; do not merge or deploy to production.** Concept D / Illustrated Woodland Fantasy. No production maps, code, save storage, workflow, audio or artwork changed. This is a self-contained Canvas 2D lab, not a new Chapter 1 scene.

## Launch locally

From the repository root after checking out the experimental branch:

```sh
git clone https://github.com/iramler/paw-quest.git
cd paw-quest
git switch implementation/environment-rendering-sandbox
npm run dev
```

Open **http://127.0.0.1:8080/experiments/environment-rendering/**. Alternatively, from this directory alone, run `python -m http.server 8765 --bind 127.0.0.1` and visit http://127.0.0.1:8765/. No installation needed for the sandbox, only a static local server (do not open index.html as a file). No production game page is loaded.

- Tap or click ground to walk; double-tap a location to run. WASD, arrows and the touchscreen directional pad immediately override navigation. Movement remains continuous with trunk collision, intentionally not the production step/encounter controller.
- Developer panel: select a scene and click Go, change seed/vegetation mix/strength/range/density and scale; adjust transitions, shadows, reveal and zoom. Collapse the panel for unobstructed evaluation.
- Enable diagnostics, ground anchors, collision footprints and grid; scroll panel for species map and statistics.
- Export settings or generated placements as JSON. Import settings (version 1); settings are not automatically persisted (benchmark history is local IndexedDB). Regenerate produces the same layout for the same settings.
- Village scale button is a nominal reference: 0.72 CSS pixels per 48px sandbox unit, equivalent to the original 768 backing-pixel camera; actual field of view varies with browser dimensions.

## Tests and evidence

```sh
node --test experiments/environment-rendering/tests/model.test.mjs
node experiments/environment-rendering/tests/simulate.mjs
npm ci
npx playwright install chromium firefox webkit
npm run test:browser -- --grep "isolated environmental laboratory"
```

Playwright uses the existing developer server and desktop projects via a new standalone wrapper; it writes actual screenshots and performance JSON in test-results (and the normal existing Actions diagnostic artifact). No workflow edits. Do not use production browser smoke as a test of the sandbox.

- [Implementation status](docs/PROGRESS.md)
- [Rendering architecture](docs/ARCHITECTURE.md)
- [Asset validation and registration](docs/ASSET_INVENTORY.md) and [machine-readable asset manifest](assets/manifest.json)
- [Spatial simulation](docs/SPATIAL_MODEL.md), [50-seed results](docs/spatial-experiment.json)
- [Validation and limitations](docs/VALIDATION.md)
- [Visual evaluation](docs/VISUAL_EVALUATION.md)
- [Actual screenshots and browser measurements](docs/evidence/final/README.md)
- [Region-conditioned experiment](docs/regional-experiment.json)

## Next work

Review actual scenes before production integration. Improve canopy geometry/low foliage handling, evaluate texture and tree scaling against Concept D references and actual phones, add approved understory, stones and flora through the same object contract, then test a separate opt-in visual adapter over production maps. Preserve legacy renderer and production gameplay semantics.

## Experimental rendering quality

Use the **Graphics quality** selector (Performance, Balanced, High), or launch with `?quality=performance`, `?quality=balanced` (default), or `?quality=high`. These are presentation-only; the same seed, placements, collision and camera world coordinates are retained. Changing packs requires a short asynchronous load. Settings JSON optionally includes quality; old version-1 files remain readable. No persisted save state.

`python tools/build_runtime_packs.py` from this directory regenerates the lossless derived packs with Pillow; the source files and manifest are read-only. [Optimization methodology and budget](docs/PERFORMANCE.md); [performance evidence](docs/evidence/performance/README.md). Existing browser CI also runs the isolated controlled confirmation, visual quality gallery and mobile viewport tests. For specific tests use `npm run test:browser -- --grep "isolated environmental laboratory"` from repository root.

## Physical-device lab (isolated publication)

The original GitHub Pages route is deliberately not published: the existing site's main-only deployment replaces the entire Pages artifact and cannot independently add a folder. The separate public Site is hosted at https://paw-quest-environment-lab.tealalto64.chatgpt.site (publication is separate from the repository). No production/preview or Pages workflow changes are necessary. The branch remains draft; the opening optimization checkpoint is `5f1e955a61762797c5f3994ac7ef5031c035bbe4`.

- Open the lab on a phone/tablet in landscape or portrait. Tap to walk or double-tap to run, use the directional touch pad (hold a button to move), keyboard on desktop, or scene jump; collapse Developer controls for exploration.
- Select **Graphics quality** and benchmark density. Run the 15-second test: fixed seed 426, standard (1) or dense (2), zoom 1, 3-second warmup and 12-second measurement along the same 4-second oscillating woodland path. The synthetic path deliberately bypasses collision to compare render throughput, not movement/gameplay. Viewport and native DPR are recorded (not forcibly equal across devices); keep the same orientation/configuration for comparisons. The lab restores your previous exploration settings and position.
- Test Performance, Balanced and High twice each, standard first then dense if time permits; allow the device to cool and note hardware model, browser, orientation and battery/power state. Benchmark cancels if page hidden, focus lost or resolution/viewport changes. No raw benchmark data is transmitted; **Export results** saves completed runs as JSON to share manually. Completed benchmark results are saved automatically in this browser’s local IndexedDB storage; private mode, blocked storage, or site-data clearing may prevent restoration. Export before closing when local storage warns of a failure. Metrics are rAF cadence and synchronous draw timings, not actual display/GPU traces. MiB estimates are not measured process memory.
- Live HUD shows rolling FPS, p95 frame interval, canvas backing dimensions, preset and estimated retained graphics.
- Hosting copy contains only index/style/src and runtime asset files (no game, saves, test captures or source tree artwork). Maintain the separate Site by redeploying a reviewed branch snapshot; never point the game's Pages workflow at it. To roll back, republish a prior Site version, or switch access away from public to take the lab offline; repository rollback can revert the device-testing commit without touching main. The Sites copy is a snapshot, not an automatic branch deployment.

### Repeated terrain traversal test

In the physical-device panel choose **Run 120-second traversal** to reproduce repeated horizontal exploration. The fixed synthetic path starts with a cleared terrain cache, repeats the corridor and deliberately clears cache again at 80 seconds; separate cold, repeated and after-forced-eviction metrics are included in JSON. The older **Run 15-second test** stays available for warmed cadence. No game or save state is changed; cancel on focus loss/resize. See [terrain streaming investigation](docs/TERRAIN_STREAMING.md) for methods, results, memory trade-offs and rollback. Balanced remains the default.


### Reliable benchmark export (terrain-streaming-v2)

Complete a 15-second test or 120-second traversal and wait for the **Saved locally** notice. Results are restored in the same browser profile and experimental URL after a normal page reload or browser close. The large raw frame arrays are stored in IndexedDB, not transmitted to a server; this is not game save storage. An interrupted/canceled benchmark is not saved. Private browsing, quota limits, browser eviction, or site-data clearing can still remove results.

**Test export** selects a small, explicitly labeled diagnostic JSON with no measured runs. Use Download JSON, Share JSON (if native file sharing is supported), or Copy JSON (manual select/copy fallback when clipboard permission is unavailable). The button changes to Back to saved results; starting a test also returns to real benchmark export mode. Real exports include every retained run, renderer version and timestamp, and filenames identify the protocol(s) and renderer version(s). Download feedback confirms only the download request, not a file written to the Android filesystem. Check Downloads or choose a native share destination. **Clear results** asks for confirmation before deleting this lab’s benchmark history, not game saves.

The targeted export regression tests exercise a real short run, refresh restoration, a clearly labeled multi-megabyte traversal-sized fixture, download bytes/names, simulated native-share and clipboard success/failure (not physical OS handoff), and confirmation/cancel. Run from the repository root with `npm run test:browser -- --grep "benchmark export reliability"`. No need to repeat the long benchmark to test the export feature.


## Navigation development lab (navigation-v1)

The existing seeded woodland is the default. **Navigation test course** opens a fixed layout of isolated trunks, narrow passage, dense plantings, sealed clearing, canopy overlap and a gold interaction marker. Tap the marker to approach and invoke the sandbox-only callback. The destination ring fades; the optional **Navigation diagnostics** overlay shows both paths, footprint, collision geometry, elapsed path computation time, nodes and input state. Return to seeded woodland using the same button. The course is independent of density/seed and rendering quality.

The **Run 30-second navigation** benchmark is separate from the original 15s/120s tests and uses a deterministic course and ten scheduled requests. The same automatic storage, summary, Download, Share, Copy and Test export controls work for it. The navigation run measures route computation CPU time, success/nearby/failure, cadence, terrain cache and estimated navigation bytes. See [navigation implementation and production adapter roadmap](docs/NAVIGATION.md) and [CPU replay](docs/navigation-cpu-results.json).

```sh
node --test experiments/environment-rendering/tests/navigation.test.mjs
node experiments/environment-rendering/tests/navigation-cpu-probe.mjs
npm run test:browser -- --grep 'navigation laboratory|benchmark export reliability|touch pad, device benchmark'
```

The existing experimental export-only CI workflow also runs navigation tests on Chromium, Firefox and WebKit (desktop and supported mobile emulation). No production deployment workflow changed.
