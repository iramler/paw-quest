# Paw Quest Chapter 1 visual asset audit

The captures and findings in this directory record Phase 3A. The December 13 decision superseded recommendations for corruption-dependent terrain shading and purification light changes. See the [current production plan](phase3b-plan.md) and [Batch 1 evidence](../phase3b-batch1-implementation.md).

Phase 3A reviews the redesigned Chapter 1 as implemented on `main` at `2f3341e3c791b82c03284309be98baed78088232`, merged PR #105. It includes 89 environmental family entries, 413 traceable placement/state rows, 49 browser captures, 20 comparison sheets, 57 dialogue portraits, 258 overworld frame or pose records, and 25 Phase 3B specifications. The branch is documentation and audit tooling only.

## Executive summary

| Evidence | Conclusions |
| --- | --- |
| **Confirmed** | The visually straight west bank is a literal line at tile x = 8. Cached and animated Willowbrook water both draw small pale arcs, with separate clipping paths. The canoe, several obstacle families, stone markers and berry bushes are procedural. The 57 dialogue PNGs match the nine approved ZIPs. Lyra’s field sprite has a substantially darker perimeter than her parents’ sprites in the source pixels. |
| **Likely causes** | Shared early woodland lighting and an abrupt dark forest mask contribute to the dull-looking ground beside vibrant trees. The Spiritstone’s small opaque core and low-alpha halo limit salience at ordinary zoom. The source proportions of the counter, table and desk account for most of the apparent scale mismatch. Upsizing the same shelf source nearly doubles each book in Whiskerpaw’s cottage. |
| **Artistic assessment** | The cottages, green oaks, well, recognizable paths, spring and most cave lighting already anchor the chapter. Small procedural shapes are often effective. Mixed rock materials, large flat understory areas and disparate portrait frames are more noticeable than individual differences in decorative detail. Lyra and Halo’s Determined expressions read more tense or angry than focused in the source comparison. |
| **Proposed release work** | Start with a small shared rock family, clearer berries and magical stones, and a warmer Woodland Entrance pilot. Follow with the willow brook and canoe, three furniture pieces and a shared portrait presentation if time allows. Keep existing map branching, approved environmental corrections and interaction footprints as the basis for all previews. |
| **Approval needed** | Select the rock and healthy-to-corrupted palette samples, reward silhouettes, furniture sketches and any portrait/sprite treatments before commissioning or integrating changes. Confirm the Christmas cutoff and whether any shared rendering improvement should later be applied to the original edition. |
| **Further playtesting** | Check visual priorities on a real phone and controller, confirm which Determined lines read poorly in context, and continue logging the unfinished second playthrough. The audit uses the supplied observation IDs and scoped saves. A complete new manual run and device performance profile were outside Phase 3A. |

## Navigation

| Question | Evidence |
| --- | --- |
| How should the chapter look? | [Mode D direction and historical lighting proposal](visual-direction.md), [approved monster reference](contact-sheets/approved-monsters.webp) |
| Where are the visual issues? | [Region-by-region audit](regional-audit.md), [browser capture log](captures/capture-log.json), [specific playtest findings](playtest-findings.md) |
| What is drawn, where and at what size? | [Environment families](environment-inventory.csv), [instances and states](environment-placements.csv) |
| What is oversized indoors? | [Furniture audit](interior-scale-audit.md), [scale comparison](contact-sheets/interior-character-scale.webp), [dimensions and footprints](interior-furniture.csv) |
| Which portraits and overworld poses differ? | [Portrait report](portrait-audit.md), [all portraits](contact-sheets/portraits-all.webp), [portrait measurements](portrait-inventory.csv), [overworld report and sheets](sprite-audit.md), [per-frame inventory](sprite-inventory.csv) |
| What goes into Phase 3B? | [Proposed sequence and approval points](phase3b-plan.md), [replacement manifest](replacement-manifest.csv), [renderer audit](rendering-audit.md) |

## Environmental inventory coverage

- The family CSV covers terrain, procedural effects, fixed scene illustrations, interactable objects and the two shared battle backdrops. It contains 86 active entries and three conditional renderer entries. Conditional cave-rock and crystal assets are present in the painter but the redesigned cavern lacks the older map corruption threshold that selects them. The boundary-marker drawing exists, with zero such markers in the current redesigned outdoor layouts.
- The placement CSV lists authored artwork, runtime woodland decoration, applicable state-dependent instances and deterministic cave-rim stamps. Draw dimensions are world px after proportional fit and vertical compression, before camera zoom and tilt. Approximate Canvas dimensions are labeled with `≈` in the family register. Terrain, masks and effects use family-level dimensions. Empty per-instance footprint fields mean that the source stamp does not carry its own footprint. Inspect the associated map or family note for terrain-based collisions.
- Visual props and solid tiles are separate in the runtime. The station, spring, household furniture, branches and named objects have different footprint semantics. The oak, log, sign and shared Mode D assets retain the same source imagery across editions where expected. Original maps can use the same art at other positions. Standalone fences and stumps were not located in the redesigned scenes. Damaged trees, roots, painted walls and the cut log supply the closest visual families. Old lantern, autumn-tree, fountain and repeating bitmaps in preloads or older modes fall outside the active redesigned map register.
- Disposition leading numbers follow the assignment. 1 retain, 2 adjust rendering, 3 minor art revision, 4 replace, 5 consolidate, and 6 investigate. Many procedural assets are in group 1.

## Progress and verification

- [x] Established the audit branch from merged PR #105 and published the continuity checkpoint.
- [x] Read Mode D production, redesign phases, Phase 1–2 changes and the approved artwork.
- [x] Measured party and NPC sprites, monster reference assets, dialogue portraits, furniture and environmental sizes.
- [x] Captured and inspected the normal production renderer across every redesigned map and all six cave areas.
- [x] Completed the asset manifest, technical notes, proposed implementation order and approval points.
- [x] Ran automated tests, browser regression coverage and scope checks.

Node 24.24.0 ran **301 tests successfully** through `npm test`. Chromium 143.0.7499.0 completed the 49-image audit capture run including the original-edition smoke, without monitored page or response errors. The existing `tools/check-playtest2-phase2.py` also passed its four suites (interfaces, village, later woodland, and transitions), including its simulated desktop controller and landscape touch paths. The audit does not include a physical phone/controller or a mobile memory profile. This matters mainly for the proposed field shader and cache performance topics.

All nine production monster hashes equal the approved manifest. Captures use the unmodified renderer with isolated saves and the standard title Continue flow. The three staged events use the current production sequence. The repository diff is restricted to `design/visual-audit/`; the source trees for both game editions, maps, collisions, save handling, dialogue, audio, art, and renderer are byte-identical to the audited base.

## Reproduce

Run the following from the repository root. Reference sheets need Python with Pillow, NumPy and DejaVu Sans available. Browser capture requires Playwright and a compatible Chromium binary. Set `CHROMIUM` for a specific executable and `PAW_QUEST_URL` if using a different local server. Because screenshot timing and animation vary, compare scene and layout rather than expecting byte-identical browser files.

```sh
python design/visual-audit/scripts/build-environment-inventory.py
python design/visual-audit/scripts/build-reference-sheets.py
npm run dev
# In another shell
python design/visual-audit/scripts/capture-regions.py
python tools/check-playtest2-phase2.py
npm test
git diff --check 2f3341e HEAD
git diff --exit-code 2f3341e HEAD -- . ':(exclude)design/visual-audit'
```
