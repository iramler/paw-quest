# Phase 3B Batch 1 implementation

Batch 1 targets redesigned Chapter 1 for Christmas 2026. Base is main commit `524621eab97bc852a1905d96be50fd5e87af9832`, which includes merged PRs #108 and #109. The [approved natural-atmosphere decision](decision-log.md#2026-12-13--chapter-1-natural-environmental-atmosphere) supersedes the audit’s state-dependent lighting recommendations.

## Progress

- [x] Review the visual audit, production rendering and approved Mode D reference artwork.
- [x] Replace state-based environmental shading with fixed natural regional light.
- [x] Integrate the illustrated rock family, both reward stones and berry states.
- [x] Polish Woodland Entrance as a bounded pilot.
- [ ] Finish matched browser comparisons and record the final verification results.
- [ ] Open one pull request for creator review.
- [ ] Creator acceptance and physical-device verification.

## Production artwork

The nine transparent WebPs in [the Chapter 1 environment kit](../assets/mode-d/chapter1) total 125,398 bytes and load only in redesigned Chapter 1. Sources use tight alpha bounds, a base anchor and restrained contact shadows. Runtime stamps preserve their authored depth and elevation. The new illustrated pieces are static.

| Artwork | Source dimensions | Field placement |
|---|---:|---|
| Trail rock A and B | 256 × 206 and 256 × 207 | Two seeded compact silhouettes fill the existing Brookside rock cells. The lower variant also fits some shore accents and Foothills rock stamps. |
| Sun boulder | 320 × 162 | A low, sunlit warm-gray face reads at the existing Sun Rock anchor. The low shape also varies some mid-size Foothills obstacles. |
| Gray boulder | 448 × 258 | Broad cool-gray planes mark the Foothills edge and nest cap and replace purple crags at cave formation anchors. |
| Cave boulder | 360 × 260 | Tall slate illustration replaces the freestanding polygon beside the scattered belongings. The original stamp envelope and anchor are retained. |
| Spiritstone | 120 × 224 | A cool jade point and slate base stand about 22 logical pixels tall on the Brookside reward tile. |
| Mightstone | 192 × 171 | A broad amber wedge of about 18 × 16 logical pixels sits above a quartz bed. The quartz remains inspectable after collection. |
| Berry bush and fruit cluster | 256 × 166 and 96 × 85 | A 24 px foliage silhouette supports two small red clusters. After harvest, the foliage, stem and contact shadow remain visible. |

The reward shapes use different silhouettes and material values for recognition in reduced motion and without color alone. Stumpcrusher and the nest beetles still establish the guarded state. Collection clears the Spiritstone and removes the amber core from the quartz. The original reward cues, permanent boosts, harvest effects, interactions and save flags drive those transitions.

### Natural atmosphere and Entrance pilot

- Willowbrook keeps the warm Mode D village art. Outdoor regions use natural woodland greens and a muted rocky meadow palette in the Foothills. The overlook keeps its natural greenery through purification. Area changes that affect play, including the fallen log, picked berries and used springs, still appear.
- The redesigned cave uses warm gray stone, a dark ambient floor and soft gradients at the mouth, spring and chamber. The final approach and side alcove retain ordinary ambient shade. The shrine crystal keeps its local response. The battle, character art, scripted effects, narrative and music continue to express Gaunt’s purification.
- Woodland Entrance keeps the major path and shore bands visible. Cached dappled light, a little grit on the trail, low-contrast leaf masses and a sparse reuse of the approved fern break up the ground. The fern and leafwork are clipped to inaccessible forest. Dappled light covers the same continuous grass underneath object anchors. There is no per-frame foliage effect.
- Shape families with a common ground contact, low-contrast ground variation and clipped clusters at forest edges can be reused after creator review. The cave mouth, wall ledges, Willowbrook shoreline and stepping stones keep their existing artwork and geometry.

## Modified files

- [Field painter](../src/ui/willowbrook-art.js), [woodland painter](../src/ui/woodland-phase1-art.js), [Mode D surfaces](../src/ui/mode-d-ground.js) and [cave painter](../src/ui/cave-art.js) handle edition-specific artwork and lighting.
- [Cave scene data](../src/data/gaunt-cave-redesign.js) changes the art key for one existing stamp. Its placement, dimensions, collision and interaction data are identical.
- The [playthrough log](playthrough2-testing-log.md), [Christmas checklist](christmas-release-checklist.md), [Phase 3B plan](visual-audit/phase3b-plan.md) and [decision log](decision-log.md) track the shipped scope and review status. The historic audit and older Mode D, woodland, cave and shrine documents point to the superseding lighting decision.
- [Browser comparison runner](../tools/check-phase3b-batch1.py) uses the existing audit fixture machinery. The [Foothills runner](../tools/check-woodland-phase3.py) now expects the recovery message that the live full-health berry interaction already displays.

## Verification and review

`npm test` passed 301 tests. Chromium passed Phase 1 woodland interactions and save isolation, Phase 2 interface and transition checks, Phase 3 travel, elevation and Mightstone checks, the Phase 4 cave route, and the battle-suspension checks. Final matched captures and frame comparisons are in progress.

Batch 2 remains open for shoreline and canoe work, furniture scale, portrait presentation, and any selective environmental work approved after this pilot. Wildlife, battle animation expansion, sprite-wide changes and Chapter 2 work remain outside Batch 1.
