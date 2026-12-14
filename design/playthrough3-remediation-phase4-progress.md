# Playthrough 3 remediation, Phase 4 progress

Baseline `505a1348d74e32d9976696e6bc01a2af3b4e137b` on main, including PR #117. Branch `implementation/playthrough3-remediation-phase4`. Updates apply to redesigned Chapter 1.

- [x] Update Northern Crossroads, the Sun-warmed Rock, Hidden Hollow berries, the Gathering Grounds bridge and the cave sign.
- [x] Verify collision, berry access and save migration from the removed bridge in automated tests.
- [ ] Refine compass visibility, ability cards and combat feedback.
- [ ] Add short workstation and campsite routines with conversation and collision checks.
- [ ] Update the playthrough log and implementation report, capture browser evidence and verify representative saves and inputs.
- [ ] Open a single unmerged pull request.

## Dependencies

Use the existing woodland layouts, NPC movement and combat resolver. Save migrations must preserve state and apply only when required by collision changes. Angel’s post-battle presentation and new art remain deferred.


## Map milestone

Moved the crossroads sign and the Sun-warmed Rock, added two Hidden Hollow approach bushes, removed only the longer Gathering Grounds span and changed the upper Foothills sign. Flood-fill checks confirm every Gathering Grounds exit and berry approach remains reachable. Earlier saves on all ten deck tiles relocate to a connected bank. Older positions on newly solid props move to the adjacent route. No save version change is needed.
