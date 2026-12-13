# Phase 3B Batch 1 implementation

Batch 1 targets redesigned Chapter 1 for Christmas 2026. Base is main commit `524621eab97bc852a1905d96be50fd5e87af9832`, which includes merged PRs #108 and #109. The [approved natural-atmosphere decision](decision-log.md#2026-12-13--chapter-1-natural-environmental-atmosphere) supersedes the audit’s state-dependent lighting recommendations.

## Progress

- [x] Review the visual audit, production rendering and approved Mode D reference artwork.
- [x] Replace state-based environmental shading with fixed natural regional light.
- [x] Integrate the illustrated rock family, both reward stones and berry states.
- [x] Polish Woodland Entrance as a bounded pilot.
- [x] Capture matched browser comparisons and record verification results.
- [x] Prepare the candidate branch and evidence for one pull request to main.
- [x] Creator accepted the Batch 1 artwork.
- [ ] Physical-device verification.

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
- Woodland Entrance keeps the major path and shore bands visible. Cached dappled light, a little grit on the trail, low-contrast leaf masses and a sparse reuse of the approved fern break up the ground. The fern and leafwork are clipped to inaccessible forest. Dappled light covers the same continuous grass underneath object anchors. The new field detail is static and painted into the existing cache.
- Shape families with a common ground contact, low-contrast ground variation and clipped clusters at forest edges can be reused after creator review. The cave mouth, wall ledges, Willowbrook shoreline and stepping stones keep their existing artwork and geometry.

## Modified files

- [Field painter](../src/ui/willowbrook-art.js), [woodland painter](../src/ui/woodland-phase1-art.js), [Mode D surfaces](../src/ui/mode-d-ground.js) and [cave painter](../src/ui/cave-art.js) handle edition-specific artwork and lighting.
- [Cave scene data](../src/data/gaunt-cave-redesign.js) changes the art key for one existing stamp. Its placement, dimensions, collision and interaction data are identical.
- The [playthrough log](playthrough2-testing-log.md), [Christmas checklist](christmas-release-checklist.md), [Phase 3B plan](visual-audit/phase3b-plan.md) and [decision log](decision-log.md) track the implemented scope and review status. The historic audit and older Mode D, woodland, cave and shrine documents point to the superseding lighting decision.
- [Browser comparison runner](../tools/check-phase3b-batch1.py) uses the existing audit fixture machinery. The [Foothills runner](../tools/check-woodland-phase3.py) now expects the recovery message that the live full-health berry interaction already displays. The [cave runner](../tools/check-woodland-phase4.py) reserves space in its resource timing buffer for the late cave music requests after art preload.

## Verification and review

The [visual review index](artwork-qa/phase3b-batch1/README.md) includes matched main/candidate field screenshots, all reward and berry states, standalone sprite previews, compact landscape views, and before/after purification pairs. The stone, berry and boulder outlines and contact points were inspected at field scale. The Entrance retains clear routes and sightlines to the Trail Keeper, crossroads sign, bridge and Sun Rock. The cave comparison shows distinct natural cave darkness and the existing localized shrine and Gaunt art changes.

| Check | Result |
|---|---|
| `npm test` on the candidate | 301 passed on Node 24.24.0 |
| `tools/check-phase3b-batch1.py` | Chromium 143.0.7499.0 rendered all nine new assets and recorded zero monitored page or HTTP response errors. Exact field comparisons passed across purification at five matched cameras in the Entrance, Deep Woodland, Foothills, Cave Entrance and Inner Cavern. Baseline comparison fields detected each former state-driven change. The original Willowbrook village and both original cave states matched main pixel for pixel. |
| `tools/check-woodland-phase1.py` and `tools/check-playtest2-phase2.py` | Passed field interaction, berry harvesting, Spiritstone award, fallen-log scene, desktop and touch movement, controller simulation, save/import/reload paths and independent edition saves. |
| `tools/check-woodland-phase3.py` | Passed route, rock and cliff collision, both directions of the ramps, elevation reload, the nest and Mightstone award plus repeat quartz inspection, audio alignment and post-purification route. Updated an obsolete berry-message assertion to match current full-health feedback. |
| `tools/check-woodland-phase4.py` | Passed the cave route, including shrine scenes, combat, music selection and crossfades, scripted purification, victory and return to the bedroom, plus legacy cave save migration. The resource timing probe initially timed out after preload; the unchanged music checks passed with a larger test buffer. |
| `tools/check-battle-suspension.py` | Passed durable suspension, single-use resume, restart, stale-tab handling, ordinary battles and Gaunt encounters, including touch and simulated controller input. |
| Frame callback sample | 90 intervals per build and layout in an isolated Entrance scene. Median was 16.7 ms on desktop and 844 × 390 emulation for both builds. The 95th percentile stayed at 16.7–16.8 ms. This samples settled browser cadence. Physical-device memory, sustained rendering and touch ergonomics remain open. |

The [browser check results](artwork-qa/phase3b-batch1/browser-checks.json) include the field digests and cadence samples. To reproduce the comparisons, serve the exact main baseline and the candidate on separate local origins, then run `CHROMIUM=/path/to/chromium python tools/check-phase3b-batch1.py --baseline http://127.0.0.1:8081 --candidate http://127.0.0.1:8080 --output /tmp/paw-quest-batch1`.

The creator accepted the Batch 1 artwork after reviewing the screenshots. Physical landscape device verification remains pending. Review the obstacle silhouettes, discoverability of the rewards and berries, and continuity of natural light when revisiting the regions. Shoreline, canoe and furniture work continues in [Batch 2](phase3b-batch2-implementation.md). Portrait presentation remains a separate proposal. Wildlife, wider sprite changes, battle animation expansion and Chapter 2 remain deferred.
