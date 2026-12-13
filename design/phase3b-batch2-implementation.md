# Phase 3B Batch 2 implementation

Base is main at `e0899da203f7329ed22310ed6dd9c076ae4adc62`, the merge of PR #110. The creator accepted Batch 1’s artwork. This batch applies to redesigned Chapter 1 and preserves the natural regional atmosphere through purification.

## Progress

- [x] Review the visual audit, Batch 1 comparisons, Mode D guidance and release records.
- [x] Inventory and exercise production doors, interior exits and internal cave passages.
- [x] Correct broad trail pinches, nearby trail discontinuities, the cave aperture and cottage sills.
- [x] Integrate the Willowbrook shoreline, canoe and five-item art set.
- [x] Refine the priority shelves and furniture and add selective Hollow and Gathering Grounds understory.
- [ ] Finish matched visual evidence and the isolated main comparison.
- [ ] Open one pull request to main.
- [ ] Creator acceptance and physical-device verification.

## Transitions

The [transition audit](artwork-qa/phase3b-batch2/transitions.md) covers fourteen inter-map links, thirty directed departure tiles and five within-cave passages. The village east exit comes from the live Buck gate in `walkVillage`. The three cave doorway tiles share the single Foothills arrival. The Node inventory exercised all 32 valid door approach vectors and all 16 walkable cross-area pairs inside the cave in both directions. Chromium stepped through all thirty doors, walked each of the five cave passages in both directions, and exercised both closed gates and the pre-rescue confrontation.

| Improvement | Placement and rationale |
|---|---|
| Six broad trail exits | Extend continuous inboard dirt lanes through the edge at Entrance T1/T2/T3, Brookside T13 and camp T2/T5. Retain the original set of traversable tiles and the authored elevation. At Entrance T2 skip a decorative oak that would have overlapped the widened painted shoulder. |
| Three broken trail approaches | Join short diagonals at the Entrance T4 and T13 approaches and the Hollow’s T7 approach where the neighboring ground is walkable. Preserve bridges and narrow bend or forest geometry. |
| One cave aperture | Make T11’s recessed doorway readable at the Foothills boundary with a warm-gray rim and deep neutral interior. Keep the gate and narrow entrance alignment. |
| Two cottage sills | Open the painted sill beneath the existing cottage exits. Door cells and the timber threshold interaction area stay in place. |

The broad painted shoulders reflect the approaching road width. The original central tile still activates each crossing. The narrower bridge-side approaches, building entrances and cave lanes retain their authored geometry. No transition in the inventory currently needs a geographic redesign.

## Artwork and rendering

| New transparent WebP | Source size | Integrated treatment |
|---|---:|---|
| `brook-canoe.webp` | 384 × 198 | Warm cedar planks, twin cross-seats, a clear angled gunwale, and a narrow contact shadow along the hull. Uses the same 60 × 32.4 px envelope, ground anchor, scenery depth and four blocked canoe tiles. |
| `cottage-counter.webp` | 384 × 166 | Lower honey-oak counter with small bowl and jug. The front fits the existing 4 × 2 blocked footprint. |
| `cottage-table.webp` | 352 × 214 | Low oval table, lilac stools and little vase. Fits the existing 3 × 2 dining run and keeps the aisle open. |
| `cottage-desk.webp` | 384 × 189 | Lower writing surface, short ink bottle and small books. The front now sits at the existing blocked row and map-table interaction. |
| `cottage-books.webp` | 256 × 283 | Smaller book spines on a four-tier shelf, fitted inside the cottage wall and existing floor footprint. The smaller home shelf retains its approved illustration. |

The five sprites total 124,102 bytes. Alpha is trimmed to the connected artwork. Art loads exclusively with the existing Chapter 1 field kit. Existing cottage props such as the bed, chair, rugs and hearth maintain the established look and staging.

The painted brook derives its banks from the existing water columns. Restrained bends round those boundaries within the tile scale. The bank stones sit at the current contour, and quiet patches of shoreline grass and shallow-water color soften the edge. Normal-motion glints are clipped to the same shape as the water. Reduced Motion displays the static surface. Existing bridge, brook and canoe collision cells remain authoritative.

Hidden Hollow and Gathering Grounds use the Entrance pilot’s cached leaf shapes and existing fern illustrations in a few inaccessible pockets. The Hollow retains its shaded enclosure, and the clearing keeps its open work and walking areas.

## Modified files

- [Woodland painting and edge decoration](../src/ui/woodland-phase1-art.js), [Mode D ground and shore](../src/ui/mode-d-ground.js) and [field drawing, depth and current](../src/ui/willowbrook-art.js).
- [Edition map selection](../src/data/game-editions.js) and [edition-only furniture and canoe art placements](../src/data/willowbrook-remediation.js).
- Five [environment cutouts](../assets/mode-d/chapter1), the [visual evidence index](artwork-qa/phase3b-batch2/README.md), [transition audit](artwork-qa/phase3b-batch2/transitions.md), [inventory runner](../tools/chapter1-transition-inventory.mjs) and [browser runner](../tools/check-phase3b-batch2.py).
- [Release checklist](christmas-release-checklist.md), [playthrough log](playthrough2-testing-log.md), [decision log](decision-log.md), [production plan](visual-audit/phase3b-plan.md), [manifest](visual-audit/replacement-manifest.csv) and [Batch 1 acceptance](phase3b-batch1-implementation.md).

## Verification and review

Final visual captures and isolated performance verification are in progress. Desktop and touch-emulated checks are recorded separately from creator acceptance and physical-device verification.

The next release-critical priority is physical landscape review of the exits, shoreline, furniture aisles and reload flow. If those pass, a later batch can refine camp and workshop props, structural cave ledges and other local edge dressing. Character and portrait changes, wildlife, alternative protagonists, voice acting and Chapter 2 remain deferred.
