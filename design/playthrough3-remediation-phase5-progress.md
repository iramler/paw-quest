# Playthrough 3 remediation, Phase 5 progress

Baseline `6ccbd866ac643fd8a72cc50b735c7d60e5570953` on main, including PR #118. Branch `implementation/playthrough3-remediation-phase5`.

## Delivery checklist

- [x] Review the visual audit, Phase 2 art and live Chapter 1 baseline.
- [x] Priority A. Dedicated Sun-warmed Rock, shared spring identity and damaged trees.
- [ ] Priority B. Exposed foothills rock and scree, investigate the cave-side scenery and illustrate the entrance.
- [ ] Priority C. Illustrate the Strange Shrine and Gaunt’s ledge, and light the alcove and chamber for both story states.
- [ ] Priority D. Inventory each region and replace the remaining conspicuous placeholder placeables.
- [ ] Verify production imagery, reduced motion, both editions and representative older saves. Publish the report and screenshots.
- [ ] Open one unmerged pull request.

## Art direction and safeguards

Use Clean Illustrated RPG proportions and subdued painted texture. Compose the assets at gameplay scale with consistent top-left lighting, opaque silhouettes and transparent edges. Follow the existing canvas layers and load optimized local WebP. Keep the Phase 2 Ancient Oak, tents, table, crates, campfire, bridges, stepping stones and approved interior furniture. Preserve map terrain masks, walkable lanes, NPCs, collisions, encounter rules, audio and all story branches. Postpone new character art and Gaunt’s descent choreography to their dedicated phases.


## Priority A checkpoint

- Captured the shipped maps before making edits. Reviewed the approved Phase 2 art and the Playthrough 3 testing log.
- Replaced the roadside rest rock and damaged-tree scene. The road, interaction anchor and script are unchanged.
- Added wet and dry Hidden Hollow illustrations and a shared glint treatment. The cave spring keeps its rounded basin and ripples. Normal depletion dims the water, Hard stays dry, and reduced motion retains static glints.
- Chromium loaded all six pool state combinations, the rock and tree interactions, and the active Hollow at phone landscape size. All 340 baseline tests passed. Final browser evidence and cross-package regression coverage are pending.
