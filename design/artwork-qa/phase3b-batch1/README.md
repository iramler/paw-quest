# Phase 3B Batch 1 visual review

Desktop comparisons show the production Canvas at the normal field zoom, using matched camera positions and saves. The baseline is [main at `524621e`](https://github.com/iramler/paw-quest/tree/524621eab97bc852a1905d96be50fd5e87af9832). Screenshots of the candidate use the integrated Batch 1 renderer. The mobile sheet shows the whole landscape viewport with touch input emulated and reduced motion enabled.

| Review | Evidence |
|---|---|
| Woodland Entrance west crossing, junction and Sun Rock | [Three matched main and candidate views](woodland-entrance.webp) |
| Rock silhouettes at Brookside, the Beetle Nest and Inner Cavern | [Three matched main and candidate views](rock-family.webp) |
| Spiritstone discovery and collection | [Guarded, available and collected](spiritstone.webp) |
| Mightstone discovery and collection | [Guarded, available and collected with quartz remaining](mightstone.webp) |
| Berry recognition | [Ripe and harvested in Brookside](berry-states.webp) |
| Natural woodland light before and after purification | [Entrance, Deep Woodland and Rocky Foothills](natural-woodland.webp) |
| Natural cave light before and after purification | [Entrance, cavern, shrine and Gaunt’s Chamber](natural-caves.webp) |
| Readability with touch in a narrow landscape viewport | [844 × 390 CSS px screenshots](compact-landscape.webp) |
| Individual illustrations and berry layer | [Standalone artwork on a neutral background](standalone-art.webp) |

The cave comparison includes the live confrontation and the post-purification field. Changes to Gaunt and the shrine crystal are intentional. The browser runner also freezes the production renderer and omits moving actors to check the field pixels independently from the screenshots.

See [implementation and verification](../../phase3b-batch1-implementation.md) and the [browser check results](browser-checks.json) for coverage and remaining creator review.
