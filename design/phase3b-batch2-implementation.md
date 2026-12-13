# Phase 3B Batch 2 implementation

Baseline: main at `e0899da203f7329ed22310ed6dd9c076ae4adc62`, including merged PR #110. Batch 1 artwork has creator approval. This batch targets redesigned Chapter 1 and retains the original Willowbrook edition.

## Progress

- [x] Start the implementation branch and continuity report.
- [x] Inventory production doors, interior entrances and cave zone boundaries.
- [ ] Inspect and correct transition rendering, test travel and capture evidence.
- [ ] Implement Willowbrook shoreline and canoe artwork.
- [ ] Review and implement priority furniture scale improvements.
- [ ] Complete selective environment polish.
- [ ] Run regression suites and compare browser rendering performance.
- [ ] Publish evidence and open one pull request to main.

## Constraints

Maintain the Mode D palette and natural regional atmosphere through purification. Artwork, collision-aligned placement and rendering corrections are in scope. The existing route structure, gates, narrative, rewards, combat and save behavior govern this pass.

## Review

The production inventory resolves 30 directed departures with 32 walkable entry vectors. It includes Buck’s scripted departure, the ranger-gated cave entrance and three physical exit tiles from the cave. Five passages on the continuous cave map contribute 16 neighboring walkable tile pairs. The [inventory runner](../tools/chapter1-transition-inventory.mjs) exercises the production movement routine across all discovered entry vectors and both directions of each internal pair. The [browser runner](../tools/check-phase3b-batch2.py) captures the real field and steps through the connections on desktop.

The woodland painter now carries the neighboring lanes of broad approaches through the scene edge. It retains one lane at narrow junctions and preserves the underlying collision tiles and elevation checks. Short diagonal joins connect authored dirt patches where the intervening ground is walkable. The Foothills cave mouth gets a clearer shadowed aperture at the existing one-tile entrance. Browser comparisons and the row-by-row audit are in progress. Batch 2 creator acceptance and physical-device verification are pending.
