# Matched visual comparison gallery

Actual Playwright browser captures, not concept artwork. All screenshots are 1180×720 CSS pixels for desktop views; native browser DPR 2, identical seed 426, world-space camera position, density and zoom across baseline and all three presets. UI hidden for comparison. The reveal specimen uses the baseline-selected fixed probe position; normal scenes deliberately disable canopy fade to isolate art/depth and texture appearance. Dense/close shots may occlude Lyra in every version. Mobile images are separate emulated functional captures with controls (HUD includes startup/resizing; not a warmed benchmark).

| Scene | Original | Performance | Balanced | High |
|---|---|---|---|---|
| meadow | [Original](chromium/baseline-meadow.jpg) | [Performance](chromium/performance-meadow.jpg) | [Balanced](chromium/balanced-meadow.jpg) | [High](chromium/high-meadow.jpg) |
| path | [Original](chromium/baseline-path.jpg) | [Performance](chromium/performance-path.jpg) | [Balanced](chromium/balanced-path.jpg) | [High](chromium/high-path.jpg) |
| woodland | [Original](chromium/baseline-woodland.jpg) | [Performance](chromium/performance-woodland.jpg) | [Balanced](chromium/balanced-woodland.jpg) | [High](chromium/high-woodland.jpg) |
| dense | [Original](chromium/baseline-dense.jpg) | [Performance](chromium/performance-dense.jpg) | [Balanced](chromium/balanced-dense.jpg) | [High](chromium/high-dense.jpg) |
| paving | [Original](chromium/baseline-paving.jpg) | [Performance](chromium/performance-paving.jpg) | [Balanced](chromium/balanced-paving.jpg) | [High](chromium/high-paving.jpg) |
| reveal | [Original](chromium/baseline-reveal.jpg) | [Performance](chromium/performance-reveal.jpg) | [Balanced](chromium/balanced-reveal.jpg) | [High](chromium/high-reveal.jpg) |
| close | [Original](chromium/baseline-close.jpg) | [Performance](chromium/performance-close.jpg) | [Balanced](chromium/balanced-close.jpg) | [High](chromium/high-close.jpg) |

Additional engine comparisons: [Firefox dense and reveal](firefox/), [WebKit dense and reveal](webkit/). Mobile emulation: [Chromium](chromium/mobile-balanced.jpg), [WebKit](webkit/mobile-balanced.jpg).

## Inspection notes

Chromium all seven four-way comparisons visually inspected, including close-zoom images at full screenshot resolution; Firefox all eight images inspected. Placements, tree silhouette/root anchors, relative scale, path/paving geometry and occlusion order line up in the matched captures. Grass and dirt mask transitions remain continuous; no new obvious chunk seams or atlas bleeding observed. Reveal specimen retains tree crown while showing Lyra near trunk; original and optimized fixed probe look consistent. Compact textures soften intricate needles, bark ridges and leaf edges at close zoom; Balanced may look mildly softer than Performance in CSS-sized captures because of fractional backing downsampling; High retains more fine texture. Performance's reduced shadow density/resolution leads to subtle softness differences but no obvious displaced shadows. Paving retains the same existing soft boundary. No exact pixel equivalence claimed. Static packs are chosen by the user, not switched as the camera zooms, so there is no dynamic LOD popping; manual pack transitions still need physical-device evaluation. CSS-resolution screenshots do not establish perceived sharpness on high-density physical displays or cover every possible camera position. No creator art approval implied.

WebKit dense and reveal four-way shots and the separate emulated mobile screenshot also inspected as a nine-image contact sheet: same composition, aligned trunks and clear probe reveal; there were no obvious new gross visual artifacts at contact-sheet scale. The WebKit startup HUD is not a warmed FPS sample. Mobile controls remain native DOM rather than part of the scaled world canvas; the sandbox's developer panel is not a proposed production mobile UI.
