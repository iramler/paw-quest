# Playthrough 3 remediation, Phase 2

Base `e22cc6f1ebddf959ef022991a3f69c7802bfb32b` includes PR #115. Changes apply to the redesigned Chapter 1. The implementation log tracks milestones and resumption details. [Progress log](playthrough3-remediation-phase2-progress.md)

## Artwork and evidence

Comparisons put the baseline on the left and the revised production renderer on the right. Screenshots came from the actual game at a 1120-pixel desktop viewport with matching in-game camera positions. The evidence files resize those captures to fit side by side. Motion screenshots were captured separately during playback.

| Observation | Package | Production change | Evidence |
|---|---|---|---|
| PT3-013 | Whiskerpaw’s chair | Warm wooden frame, high burgundy upholstery and a floor-contact shadow. The illustration uses the original furniture bounds and depth. | [Before and after](playthrough3-phase2-evidence/cottage.jpg) |
| PT3-029, PT3-030 | Ancient Oak and trail | Broad green crown, irregular branching trunk, exposed roots and moss. A curved trail passes in front of the roots and connects the existing trail segments. | [Before and after](playthrough3-phase2-evidence/oak.jpg) · [Halo in flight](playthrough3-phase2-evidence/oak-flight.jpg) |
| PT3-053 | Bridges | Eight complete timber decks and one open workshop frame. Span axes and wood grain follow the existing crossing masks, including diagonal lanes. Decks meet each bank with shaded fascia, rail sections and supports where visible. | [Crossing inventory](#crossing-inventory) |
| PT3-067 | Brookside stepping stones | Two irregular, alternated stone illustrations with waterline shading and offset ripples. Phase 1 hopping and first-crossing dialogue are preserved. | [Before and after](playthrough3-phase2-evidence/stones.jpg) |
| PT3-072, PT3-075 | Ranger Encampment | Restrained ranger and gatherer canvases, illustrated map table and crates, log-and-stone fire, and small bedrolls at the tent entrances. The embers are static when reduced motion is active. Existing characters, approach tiles, safety and Robert’s PT3-074 placement are preserved. | [Main camp](playthrough3-phase2-evidence/camp.jpg) · [Map table and supplies](playthrough3-phase2-evidence/camp-tables.jpg) |
| PT3-022 | Buck’s battle art | Nine foot-registered poses preserve his antlers, olive cloak and established silhouette. All three sparring tiers share the sheet. | [Before and after](playthrough3-phase2-evidence/buck-baseline.jpg) · [Single-target attacks](playthrough3-phase2-evidence/buck-single-target.jpg) · [Sweeping Slash and Whirlwind](playthrough3-phase2-evidence/buck-sweeps.jpg) · [Blade Storm](playthrough3-phase2-evidence/buck-blade-storm.jpg) · [Pose sheet](playthrough3-phase2-evidence/buck-pose-sheet.jpg) |

## Crossing inventory

Reviewed every bridge marker in the redesigned Chapter 1 map set, including maps past the playthrough’s Northern Crossroads stop. The four maps below contain the complete inventory. Browser navigation traversed all eight complete spans from bank to bank and confirmed that the unfinished workshop bridge still stops at the existing blocked frame.

| Map | Audited span | Before and after |
|---|---|---|
| Woodland Entrance | North, toward the Ancient Oak | [Comparison](playthrough3-phase2-evidence/entrance-north.jpg) |
| Woodland Entrance | Main trail | [Comparison](playthrough3-phase2-evidence/entrance-main.jpg) |
| Brookside Trail | West span | [Comparison](playthrough3-phase2-evidence/brookside-west.jpg) |
| Brookside Trail | East span | [Comparison](playthrough3-phase2-evidence/brookside-east.jpg) |
| Brookside Trail | Central diagonal connector | [Comparison](playthrough3-phase2-evidence/brookside-middle.jpg) |
| Gathering Grounds | North diagonal | [Comparison](playthrough3-phase2-evidence/gathering-north.jpg) |
| Gathering Grounds | Long west diagonal | [Comparison](playthrough3-phase2-evidence/gathering-west.jpg) |
| Gathering Grounds | Short east diagonal | [Comparison](playthrough3-phase2-evidence/gathering-east.jpg) |
| Beaver Workshop | Unfinished frame and walkable stub | [Comparison](playthrough3-phase2-evidence/workshop.jpg) |

The renderer places one coherent structure over each original deck mask. The old tile shape remains authoritative for travel, terrain, inspection and encounter rules. The workshop’s open beams show the blocked portion. The surrounding riverbank silhouette and wider woodland terrain remain part of the existing maps.

## Asset inventory

All new production images are compressed transparent WebP. Existing approved NPC walk sheets and dialogue portraits remain in use outside battle.

| Directory | Added files | Replaces |
|---|---|---|
| `assets/mode-d/chapter1/` | `elder-chair.webp` | Canvas chair placeholder |
| `assets/mode-d/chapter1/` | `ancient-oak.webp` | Scaled generic tree at the landmark |
| `assets/mode-d/chapter1/` | `bridge-deck.webp`, `bridge-rail.webp` | Per-square plank and edge shapes |
| `assets/mode-d/chapter1/` | `stepping-stone-a.webp`, `stepping-stone-b.webp` | Repeated synthetic stone shapes |
| `assets/mode-d/chapter1/` | `ranger-tent.webp`, `gatherer-tent.webp`, `ranger-map-table.webp`, `ranger-crate.webp`, `ranger-campfire.webp`, `ranger-bedroll.webp` | Geometric furnishings and campfire. Bedrolls are new decoration inside the existing tent footprints. |
| `assets/combat/buck/` | `poses.webp` | Overworld sprite crop used in Chapter 1 sparring |

## Animation and synchronization

Halo’s flight lands at the painted bough using the adjusted visual anchor. The original 2.70-second ascent and 2.05-second return, dialogue pauses, follower map coordinates and reduced-motion behavior are retained. The stepping-stone change affects only the water-crossing artwork.

Buck selects battle key poses on the production action timeline. Basic Attack cuts at contact, Power Slash uses separate windup and cleave poses, Sweeping Slash shows a broad cut, Whirlwind alternates his turning and sweeping silhouettes, and Blade Storm chains turning and cutting poses into the heavy final cleave. The battle renderer keeps its existing effects and audio scheduling. Hurt, guard and composed conclusion poses reuse the existing state cues. Buck’s existing AI uses attack moves in all three sparring tiers, so regular sparring does not expose his guard pose. The guard pose is exercised in a focused renderer test.

| Move | Contact time on the existing timeline | Browser speed setting exercised |
|---|---:|---:|
| Basic Attack | 440 ms | 1× |
| Power Slash | 950 ms | 1.5× |
| Sweeping Slash | 1,200 ms | 2× |
| Whirlwind | 2,050 ms | 3× |
| Blade Storm | 3,550 ms | 1× and 2× with reduced motion |

The table reports engine-relative presentation contact points. The production playback rate still applies. The reduced-motion path keeps Buck at his own anchor, omits the afterimages and rotation, and retains contact feedback. No statistics, AI, ability pools, MP costs, damage rules or battle-speed settings changed.

## Save compatibility and verification

- **Automated** — `npm test` passed all 323 tests. Four new checks cover continuous deck coverage and the workshop blocker, Phase 1 Oak timing and reduced-motion endpoints, all five Buck contact poses, and the guard, hurt, result and reduced-motion paths. The existing tests cover save parsing, battle continuation, the chapter finale, sparring recognition and story flags.
- **Production browser** — Loaded the cottage and opened Whiskerpaw’s map desk. Played Halo’s Oak scene with both motion settings. Walked all completed bridge spans and tested the workshop blocker. Crossed the stepping stones both ways and saved the one-time dialogue flag. Walked through the camp, finished Robert’s introduction, inspected the campfire and talked to Henry beside the new table.
- **Production browser combat** — Entered each tier through Buck’s dialogue and played seeded rounds with all five techniques through their return to the command menu at the settings shown above. Blade Storm was replayed in reduced motion. The evidence compares the previous overworld stance and the new battle-ready stance on the same field.
- **Existing save** — Continued the repository’s pre-PR #114 Northern Crossroads save through the normal browser entry point and wrote it to a manual slot. Map and coordinates, party, treasures, woodland state, quest, bestiary, finale and checkpoint matched the source. The change introduces no schema changes, save resets or new collision. [Northern Crossroads capture](playthrough3-phase2-evidence/northern-crossroads.jpg)
- **Original edition** — Booted `/willowbrook/` and started a new game in Chromium. Chapter 1 loads the new art through its edition-specific paths. [Original edition capture](playthrough3-phase2-evidence/legacy-start.jpg)

## Outstanding manual verification

The creator’s live save was unavailable. The checked-in pre-PR #114 file was used for the Northern Crossroads compatibility check. Physical-controller and mobile-device checks, a live replay from that creator save, and a listening pass for hit sync and perceived pacing remain open. The visual evidence is headless desktop Chromium. Dedicated Whiskerpaw walking and sitting animations remain deferred under PT3-021.
