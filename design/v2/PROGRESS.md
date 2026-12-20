# V2 implementation log

Baseline 1e473230be8bdca1e02f2957c2b8ffcf23ad6a76 on main. Work only on implementation/v2-responsive-navigation. Keep #129 and Pages separate.

## Foundation

Run npm ci and npm run dev, open /v2/. This separate shell opts into Chapter 1 via data-chapter-one-redesign and development features via data-v2. The shared willowbrook module boots the original data, painter, audio, dialogue, battle and progression. No renderer or gameplay fork. Keep the shell in sync with Chapter 1 DOM changes. Settings, manual slots, autosave and IndexedDB continuation keys use paw-quest.v2. with an extra dev. segment for ?dev=1. Explicit imports retain Chapter 1 validation. No automatic migration.

Audit found a 768×432 logical canvas, 16×9 tile framing, portrait CSS hiding the stage, landscape touch rails, normalized battle formations with overlaid DOM commands, and scroll containers inside panel modes. V2 observes the actual canvas rectangle and caps backing resolution. Next change framing and CSS together. Preserve the game loop's dialogue, cutscene, queued-step and encounter gates. Reuse findRoute, walkVillage and recordTravel. Reference PR #129 NAVIGATION.md and planning/graphical-overhaul-architecture, including the Willowbrook plan. No environmental changes.

357 Node tests passed. Local Playwright lacks its browser executable. Verify new game, dialogue, save isolation and reload via draft PR browser matrix before extending the layout.

Draft PR #130. The first browser check reached the save operation, then the existing saveSlot helper tried to parse our deliberately unmodified Christmas sentinel. Changed the sentinel to a JSON string. Staging must include design/approved-assets/monsters/chapter1/manifest.json (static import) as in tools/build-pages.mjs.

## Responsive gameplay

Verified opening, dialogue and autosave reload in staging. Foundation checks passed in Chromium and Firefox. Shell now fills safe available space. Portrait reserves lower control space only in exploration. Panels and dialogue reclaim controls space, and battle uses a separate command area below party information. The painter exposes the same interpolated view for input. Resize observers only change layout and backing pixels. Mobile browser tests capture dialogue, both home views, party and combat into browser workflow artifacts. Review dense enemy formations, large text and finale on hardware.

Chromium mobile passed both rotation tests at 845e695. Screenshot review exposed two things the original checks missed. The inherited narrow-screen rule placed combat text under the toolbar and the landscape grid put controls above and below the world. Added geometric regression assertions and corrected those selectors. The encounter approach uses the responsive field of view. See TESTING.md for hardware checks. Stage from a clean checkout with tools/stage-v2.mjs.

## Navigation checkpoint

At 85510df Chromium passed all seven desktop and mobile tests including the layout measurements. Firefox passed its desktop suite. The six Chromium screenshots under screens/ were taken at this checkpoint. They show the existing manual-control layout and battle before activating route input.

Route search now yields in bounded work batches. V2 converts a tap into a sequence of requests to the normal movement loop. Tests cover resident dialogue, signs, a berry bush, fallen tree, Stumpcrusher targeting, Spiritstone, both spring types, scripted movement, A* consistency and the home exit. All 368 Node tests passed locally. Continue with the navigation browser matrix, review mobile captures, then verify the isolated deployment and run TESTING.md on physical devices.

At 6a6cc3b all nine Chromium and five Firefox browser tests passed. The staged build also completed Dad's conversation and the home door transition by pointer in Chrome. Follow-up changes opt out of fullscreen orientation locking, reject stale-map input, resolve multi-cell targets from their full footprints, and add cave and menu checks. 369 local Node tests passed. See REPORT.md for final verification.

## Resumed December 20, 2026

Recovered ARCHITECTURE.md from the interrupted checkout. All 23 changed files at f6db67d matched GitHub by blob SHA. The branch was six commits ahead of main with no missing upstream commits. The independent Site checkout was clean. No interrupted code edits or partial publication remained. The completed browser run passed 26 of 26 checks. Replaced the checkpoint captures with final Chromium captures and added the matching WebKit set. Four supplemental gesture, occupancy and isolation tests bring the local Node total to 373 passing. These additions are verification and documentation only. No runtime or hosting files changed after publication.

Start with [the report](REPORT.md), [device checklist](TESTING.md) and [architecture and renderer roadmap](ARCHITECTURE.md). Next reproduce the WebKit opening-frame observation on physical iPad Safari, then complete normal-motion rotation and sustained traversal on Pixel and iPad before renderer work. Keep PR #130 in draft.

## Mouse navigation enhancement — December 20, 2026

Reused V2's existing pointer adapter, route planning, movement cadence, collision, interaction, save and camera systems. Hardened auxiliary-button handling, capture loss and live UI hit testing, retained the short ground-arrival double-click window, and converted V2's contextual interaction prompt into a native button. This is still cardinal movement. The runtime checkpoint is c150122e3f709659cb410b7cde88fea2c7f317b8. The follow-up commits bfe1d1e72447aa4c5db47cbe4255fcb15408077b and 76b7abdfd3009e7ee11971847db4bc51d2dc8c60 contain browser diagnostics and fixtures only. See [mouse integration report and checklist](MOUSE_NAVIGATION.md) for final test and publication evidence. Keep the renderer work deferred and PR #130 in draft.

## Navigation and interaction polish — December 20, 2026

Added pointer-only entrance apertures, anchored Continue controls and deliberate ordinary dialogue panel activation, shared 230 ms mouse/touch hold steering (including double-press running), and interaction/entrance destination colors. Runtime checkpoint `5c3a55d8dbf0dce1c319bb2cebad79fa7a3b4a7c`; test-only camera-readiness correction `e60bd5b12578216a6e06333c60412293710d1b01`. Local Node 385/385. Corrected full browser matrix 49 passed, 3 documented engine-specific skips, 0 failures; Node/simulation and Pages smoke also passed. Version 3 deployed privately to the original V2 URL. See [navigation polish report](NAVIGATION_POLISH.md) for exact test evidence, manual checklist, and rollback. Keep `main`, production and preview unchanged, PR #130 in draft. Only after manual device acceptance should Concept D renderer work begin.

## Final responsive/navigation refinements — December 20, 2026

Starting remote commit `9b245b42cf9b83aefda78722061b7515d85fc72c`; private Site v3 is the rollback checkpoint. Owner accepted mouse/touch movement and prefers the phone portrait battle layout; portrait orientation is a first-class design priority. Lyra, Mom, Dad and Buck showed bottom clipping on phones in both orientations; Halo and Whiskerpaw appeared fine; later portraits untested by owner. Cursor feedback remained deferred.

Portrait milestone: reproduced intrinsic grid-track/image overflow in the actual V2 dialogue markup in Chrome. E.g. 390x844: Lyra 80.375px image in 57px slot; panel ended before its bottom. Inherited implicit tracks and percentage-sized images can overrun slots; ordinary V2 dialogue's hidden overflow exposes the defect, and inherited per-character auto-height/cover rules behave differently. Explicit zero-minimum grid tracks and constrained contain sizing apply universally in the V2 shell only. No source-art or production CSS edits. Controlled Chrome viewport fixtures checked 57 expressions at each of 390x844, 844x390 and 1180x720: 171 decoded, zero artwork-bound violations, unchanged Continue vertical anchor (including long fallback lines). All four Node portrait tests passed. Local Playwright launch unavailable (system Chromium launcher has no executable); new Playwright desktop/mobile tests will run through CI. Next: shared hover classification and cross-browser validation, then private publication only after appropriate validation.

Portrait remote checkpoint: `a9651e07c710db896be58eec58fe2156efa26b61` (controlled browser geometry and Node validation before commit).

Hover milestone: shared click/hover target resolution uses the existing entrance aperture, edge approaches, collision and elevation metadata, and engine target lookup. Mouse hover classifies without route search, dispatch or state change; suppresses known locked cave/trail, inactive bush/spiritstone, harvested berries and non-playable boundaries. Local approach does not guarantee whole-map reachability. Mouse-only feedback refreshes immediately on motion, rechecks stationary position at most 10 Hz during rendering to account for camera movement; repeated tile/state classifications are cached. Reset for dialogue/menu/other navigation interruptions, departure, capture cancellation, touch, focus and resize. Existing pointer gesture and colored destination indicators unchanged. 30 targeted navigation/gesture tests passed, including new classifier and passive/camera/lifecycle checks. Browser assertions added to existing home and village route tests. Cross-browser CI is required before claiming completion.
