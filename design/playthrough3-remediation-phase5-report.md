# Playthrough 3 remediation, Phase 5

Baseline `6ccbd866ac643fd8a72cc50b735c7d60e5570953` on main, including merged PR #118. The new artwork loads in redesigned Chapter 1. [Progress](playthrough3-remediation-phase5-progress.md) · [Playtesting log](playthrough3-testing-log.md#phase-5-environmental-artwork) · [Evidence index](playthrough3-phase5-evidence/README.md)

## Artwork and observation coverage

| Observations | Result | Browser evidence |
| --- | --- | --- |
| PT3-106–107 | The Sun-warmed Rock has a broad slab top, irregular stone strata, moss and warm sunlight. It has no magical effects. It uses the Phase 4 anchor at (28, 19) and the original approach, collision and rest sequence. | [Rock comparison](playthrough3-phase5-evidence/sun-warmed-rock.jpg) |
| PT3-104, PT3-105, PT3-124, PT3-125 | Hidden Hollow has an irregular stone rim and painted water. The cave keeps its rounded outline and ripples. Shared cream glints and blue-green water show availability. Normal depletion leaves muted water and Hard uses a dry basin. Reduced motion keeps available-spring glints stationary. | [Hollow comparison](playthrough3-phase5-evidence/hidden-hollow.jpg) · [Six spring states](playthrough3-phase5-evidence/spring-states.jpg) |
| PT3-115–117 | The Deep Woodland damage scene includes a splintered limb, exposed wood, bark gouges, damaged saplings, broken limbs and disturbed ground. The original short branch still leads to the inspection. | [Damaged trees comparison](playthrough3-phase5-evidence/damaged-trees.jpg) |
| PT3-119 | Broad bedrock and weathered scree replace much of the isolated boulder dressing. Illustrated cliff faces follow elevation drops and leave authored ramps readable. Grass, berry bushes, nest, terrain masks and regional audio remain in place. | [Foothills slope comparison](playthrough3-phase5-evidence/foothills-slope.jpg) |
| PT3-121 | The old translucent shapes and pale curve were the renderer treatment for the authored Scenic Overlook at (34, 30). Map data tags it as an overlook, and the inspection describes woodland below. The new dressing shows a rock lip and distant canopy. | [Overlook comparison](playthrough3-phase5-evidence/foothills-overlook.jpg) |
| PT3-122 | A layered natural cave mouth and rubble frame the original eastern threshold. Gaunt’s personal sign remains at the approach. | [Cave entrance comparison](playthrough3-phase5-evidence/cave-entrance.jpg) |
| PT3-128, PT3-129, PT3-160, PT3-161 | The corrupted Strange Shrine has irregular weathered stone and a violet core. Local light washes the nearby rock and floor. Purification keeps the illustrated silhouette and crystal facets, with natural stone, a translucent-looking pale blue crystal and a steady finish. The environmental corruption light disappears. Reduced motion uses steady lighting in the corrupted scene. | [Corrupted and purified Shrine Alcove](playthrough3-phase5-evidence/shrine-alcove.jpg) |
| PT3-134, PT3-135 | The chamber now reads around a layered northern rock ledge with a shallow recess, a contact shadow, flatter flanking rock shelves and a restrained corruption wash. The wash subsides after purification. | [Corrupted and purified chamber](playthrough3-phase5-evidence/gaunt-chamber.jpg) |
| PT3-085, PT3-086, PT3-096, PT3-123 | The regional pass replaces the gathering station, Beaver Workshop props, exposed Deep Woodland roots and conspicuous cave furnishings. | [Gathering station](playthrough3-phase5-evidence/gathering-station.jpg) · [Workshop](playthrough3-phase5-evidence/beaver-workshop.jpg) · [Root](playthrough3-phase5-evidence/deep-woodland-root.jpg) · [Cave belongings](playthrough3-phase5-evidence/cave-belongings.jpg) |

## Regional audit

| Region | Placeables reviewed and disposition |
| --- | --- |
| Willowbrook | Retained the well, canoe, cottages, and approved illustrated interior furniture, including Whiskerpaw’s chair. |
| Woodland Entrance | Replaced the Sun-warmed Rock. Retained the Ancient Oak, ordinary rocks, signs, berries and trail dressing. The rest cue uses the same location and scene. |
| Brookside Trail | Retained the illustrated bridges, stepping stones, fallen log, Spiritstone and creek dressing. |
| Ranger Encampment | Retained the approved tent kit, map table, crates, fire, bedrolls and existing work routines. |
| Gathering Grounds and Northern Crossroads | Replaced the geometric work surfaces and baskets with a weathered gathering table, wicker baskets and herbs. Retained the surviving bridge, trail signs, edible berries and minor clearing plants. |
| Beaver Workshop | Replaced the bench and tools, storage rack, stacks of timber and planks, and a staging frame. Retained the partially built bridge deck, waterway, resident movement and bridge progression. |
| Hidden Hollow | Replaced the blocky pool silhouette and dry appearance. Retained berry and fern dressing and the original shore interaction. |
| Deep Woodland | Replaced the damaged tree group and the drawn root arch. The arch was already authored as exposed roots with no collision and now reads as such. Retained approved moss rock and berries. |
| Rocky Foothills | Replaced the portal-like cave mouth, thin elevation strips and overlook primitives. Added bedrock and cliff imagery. Retained berry and nest landmarks, the Mightstone’s collected and uncollected states, and the cave-side sign. |
| Gaunt’s Cave and chamber | Replaced scattered belongings, selected cave rock formations, both shrine states and the ledge. Retained the updated crates, ferns and recovery-spring outline. Small procedural grit and cave wall edges remain as background texture. |

[Preserved scene samples](playthrough3-phase5-evidence/preserved-scenes.jpg) · [Phone landscape](playthrough3-phase5-evidence/phone-landscape.jpg) · [Landmark details](playthrough3-phase5-evidence/landmark-details.jpg)

## Asset inventory and performance

All files below are transparent WebP in `assets/mode-d/chapter1/`. The new art originated as four purpose-generated illustration sheets. For the final purified shrine, I used a generated color study and applied its palette to the approved illustration. The final WebP shares the original dimensions and exact transparency mask. I used approved environmental images and shipped game views for style and scale reference, then cropped, resampled and compressed the raster output and checked the assets at gameplay scale. Lighting and spring glints use the existing Canvas 2D rendering system. The assets depict fixed painted perspectives, with reusable bedrock art and simplified edges in the distant overlook.

| Package | New asset basenames |
| --- | --- |
| A | `sun-warmed-rock`, `hollow-spring`, `hollow-spring-dry`, `damaged-grove` |
| B | `foothills-bedrock-a`, `foothills-bedrock-b`, `foothills-cliff`, `gaunt-cave-entrance` |
| C | `strange-shrine`, `strange-shrine-purified`, `gaunt-ledge`, `cave-stone-shelf`, `cave-supplies` |
| D | `gathering-station`, `workshop-bench`, `workshop-tool-rack`, `workshop-timber`, `workshop-frame`, `deep-woodland-root` |

The 19 WebP images add 501,540 bytes, approximately 490 KiB, to the redesigned edition’s initial environment preload. Foothills texture and cliff shading are cached with the rest of the map ground. The cave uses up to three small, viewport-culled light gradients. Springs use lightweight runtime glints and ripples over static artwork. All images ship with the game. Cold-start performance on physical phones remains unmeasured.

## Save compatibility and verification

Phase 5 changes presentation and retains version 1 saves. Collision masks, slope rules, door coordinates, story flags, party sprites, checkpoints and engine code are unchanged. No new migration is needed. The Chapter 1 assets are loaded only by the redesigned edition. The legacy path continues to use its established assets.

- **Automated.** All 345 tests passed. The five new tests check landmark art anchors and interactions, the cave transition, Level 7 Angel escort and spring state round-trips, active/depleted/dry and reduced-motion rendering, viewport culling, and local asset format and size. The full suite also covers encounter progression and suspended battle restoration.
- **Chromium.** Rendered and inspected the before and after scenes at 1120 × 755 desktop and the Phase 5 scenes at 844 × 390 emulated phone landscape. Checked both springs in active, depleted and dry states, recovered at both and confirmed the used flag, HP gain, checkpoint and depletion dialogue after autosave reload. Exercised the rest rock, damaged trees, gathering station, overlook and Gaunt’s sign. Walked six tiles across the foothill ramp and verified an elevation change in a manual save. Entered the cave and returned to the foothills through the existing door. Reviewed staging, sorting and both purification states. Used keyboard, mouse dialogue controls, an emulated gamepad and touch emulation. The capture pass reported no page or WebP request errors.
- **Final shrine verification.** Chromium displayed both versions at the same location and opened the existing inspection in each state. The floor’s purple cast was absent in the older purified save. The purified shrine and nearby light remained steady with motion enabled and after reloading that save. The corrected comparison retains the PR #118 reference panels.
- **Older saves.** Continued the repository’s pre-PR #114 Northern Crossroads and Chapter 1 completion fixtures. Loaded a Level 7 Angel escort generated by the pre-Phase 5 build and confirmed its party, followers, coordinates, checkpoint and finale data in a new manual save. Continued the legacy Willowbrook completion fixture and opened the legacy pause menu. Verified a Phase 4 suspended encounter in the production browser.
- **Manual follow-up.** Review the rock, cliff scale and spring legibility on the creator’s own device and playthrough. Physical controllers, phones and the creator’s live save were unavailable for this verification.

## Phase 6 handoff

The authored cast still uses Gaunt at (17, 4), Angel at (20, 5), Lyra at (18, 6) and Halo at (17, 6). The new ledge occupies the northern wall visually and keeps the existing depth baseline at about y = 3.02. For the later cinematic, use a presentation-only perch near (17.9, 2.1), a shelter near (18.1, 3.4) beneath the central overhang and an open-floor landing near (18.0, 4.8). Fractional positions describe visual anchors. Review those anchors in motion with the Phase 6 sprites and camera. Gaunt’s descent, Angel’s rescue and recruitment sequence, Forced Healing and other character, combat and input changes are deferred.
