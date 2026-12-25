# Environmental rendering sandbox — checkpoint A
Baseline: 1e473230be8bdca1e02f2957c2b8ffcf23ad6a76 (main).
Scope restricted to experiments/environment-rendering; no production imports, persistence or workflow edits.
Pages workflow gates deploy on main and excludes this directory from site assembly. PR can build a nonpublic staged artifact; it cannot deploy.
Assets copied unmodified from supplied ZIPs; original archives retain masters. Anchor x measured from median lower 12 opaque trunk pixels (provisional); y from visible alpha bottom. Terrain manifest source had legacy 24px logical dimensions; this sandbox follows 48px tiles and user-requested world repeats. Paving source 384px, displayed at 288px. No artistic modification.

## Checkpoints on GitHub
- A `bf2127e6c72bc21378cfd97478657fde167870b9` assets, isolated directory and shell (not a playable checkpoint yet).
- B `25931b316d877fa6166503390222798dd5b5c7fa` masks, chunk cache, image loader.
- C `fc844089d56c7f310cc1b3decaefff7447605ed2` character/camera, modular layers and reveal.
- D `12ad20dde456b8cb07ced44e45fb57b91da34ac5` generator dependencies + spatial diagnostics; first full runnable integration.
- E `a37f9a50e46efd55bf955a5c3768e2d457a2eb43` test harness, deterministic fixes, 50-seed experiment. Local Node tests pass; browser execution is pending.
- Draft PR [#129](https://github.com/iramler/paw-quest/pull/129); never merge during this assignment.

A–C intermediate commits are incremental code snapshots, not individually playable versions; D is the first full runnable integration. Remote commits were transferred through GitHub Git object API with blob hash checks because git push authentication was not configured; the branch is recoverable directly via GitHub.

Resume: checkout experimental branch, run local dev as README, run model suite, run desktop Playwright sandbox test, inspect and preserve screenshots and performance report. Browser performance, real mobile, original Concept D reference comparison and eventual production map adapters not validated. No gameplay changes authorized.

## Validation refinement and resumption (Dec 19)
- `ed7c6cda82f857e2698b2a454b53b1a9ca601d5b` initial technical docs.
- `c97c924f5acb60c79c8167e9b5752c38847020a5` cached shadow and tree composites, local feathered canopy reveal (initial whole-canopy reveal looked like a stump).
- `95526b6d262e8a5dc31682d1fe9caf48241accd8` first benchmark and canopy evidence.
- `e7a26ade7d33c577029256612217fb2d5fb5c3b5` corrected WebKit DPR resize assertion.
- `f1dcb7d00809f16f7f9eadb00a87bfbfcf5cb1a2` regional-conditioned analysis and reproducible asset validation.
- `f64fce97a6e8811008520dfbb528ae87d0a3ad62` overlapping full guard pixels fixed a thin Firefox seam.
- `ed5e522f25196e8e54d7c006318cdc5155d176a7` warmup measurements and zoom HUD updates.
- `041a151ac63bb14e6bdd062c964c7caec9a35874` avoid redundant vegetation/shadow regeneration; blur shadow field once.
- `ae2fd49089aa8b4edfe398fe77a8d9c43f841b00` tested runtime HEAD with prior evidence, final cross-browser run [50505714290](https://github.com/iramler/paw-quest/actions/runs/50505714290).
- `3a19bb26de066f01142b1667b86781b8e5eef8b7` permanent final Chromium images, Firefox seam evidence, initial final browser JSON. Documentation-only final commit follows.

### Working state
A–D complete for synthetic sandbox; E functional validation, performance and evidence complete to extent detailed in VALIDATION. Local model suite, archive verification, Node CI, all three browser CI jobs and Pages staged smoke all passed. WebKit functional pass but ~12 FPS at standard density at DPR2 is not production ready. No deploy. Chapters, preview and gameplay untouched. Real mobile testing, absolute backing resolution cap and high density targets, all possible occlusion cases, source art direct concept comparison, production map integration and storage migration out of scope. 

### Prioritized next session
1. Add explicit absolute backing pixel ceiling (audit's production reference 1536×864), matched DPR and long traversal traces; target WebKit raster/compositing and frame cadence. Confirm actual Android/iPhone hardware before any release.
2. Reduce decoded working set: crop transparent bounds with correct pivots, choose runtime mip/resolution and regional pack loading, release unused surfaces and evaluate memory plateau; compare with matched production renderer, not unequal CI runners.
3. Creator review of tree scale, shadows and collision radii; test all species front/rear, low-hanging willow, broad sycamore and stacked canopies. Compare Concept D original reference when found.
4. Add approved understory, flowers, rocks, logs and shrubs as independent placement categories (separate ecological covariates and collision). Then build water/shore, structures, landmarks and a real opt-in game-map visual adapter under separate authorization.
5. More ecological calibration: per-region editor, species-specific field range/strength, local sizes/age, arbitrary authored exclusions/landmark data schema, fitted intercept calibration vs target marginal composition.

## Environmental performance follow-up (Dec 19)

Original reference head `fa4b9877ed2a83db039d303625ab2a64f9b1fc7e`; instrumented screening `7572830c822ae365ae08c7a14f13ddf09a16c1f8`; optimized runtime `95cec051ce6130e4ebc52a69834dcb965b274053`. All changes restricted to experiment and sandbox-specific browser registrations. See [performance report](PERFORMANCE.md), [raw data and gallery](evidence/performance/README.md). Do not merge. The review gate is physical-device validation plus approval of the environmental artistic direction; continue remaining approved detail categories against the performance budget.
