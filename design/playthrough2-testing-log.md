# Chapter 1 — second playthrough testing log

Snapshot as of December 12, 2026, at main commit `b92f5c3`. The second end-to-end playthrough of the redesigned `/chapter1/` is still underway. This log consolidates the December 12 playthrough conversation, the two merged remediation reports and the merged Phase 3A visual audit.

- **Merged corrections.** [PR #104][pr104] (`1551674`) delivered Phase 1, including the final Trail Keeper dialogue review. [PR #105][pr105] (`2f3341e`) delivered Phase 2. “Implemented” means the correction is on main. “Implemented · manual check open” identifies remaining human or physical-device acceptance after the automated or simulated checks.
- **Artwork proposals.** [PR #108][pr108] (`b92f5c3`) delivered the audit, reference captures and a proposed Phase 3B. “Audit approved” refers to the investigation. “Proposed” requires approval for production work. No approved production correction awaiting implementation was confirmed for this snapshot. Use “Approved · outstanding” if a specific change is approved and has yet to land.
- **Source limits.** The conversation was recovered in excerpts. Descriptions summarize the evidence. PT2-071 and PT2-072 reflect their later elevation to High. “Approved” for merged items refers to the implemented scope of the authorized remediation. Positive and deferred entries describe the playtest disposition, with no separate implementation approval implied.
- **Manual evidence.** See the [release checklist](christmas-release-checklist.md) for whole-route, physical-device and save checks. A dash in the manual column means no item-specific open check was documented. The reports used representative older saves, and the active personal playthrough save was unavailable to the implementers.

## PT2-001 through PT2-039

| ID | Observation | Category | Priority | Approval | Implementation | Evidence | Outstanding manual verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PT2-001 | The title music feels cute and cozy. | Audio | Positive | Feedback | Positive feedback | December 12 log | — |
| PT2-002 | Controller could not change accessibility settings. Confirm and directional input now work on the shared settings controls. | Controller / accessibility | High | Approved | Implemented · manual check open | [Phase 1][phase1] | Adjust title settings on the physical 8BitDo Pro 2. |
| PT2-003 | Printed A/B labels on the 8BitDo prompted the wrong actions. The legend now marks the bottom and right face positions. | Controller | High | Approved | Implemented · manual check open | [Phase 1][phase1] | Verify Confirm and Back from controller-only startup. |
| PT2-004 | Consider a controller testing or configuration screen. | Controller | Medium | Pending approval | Proposed | December 12 log | — |
| PT2-005 | The dialogue box looks good in play. Portrait treatments are tracked separately below. | Dialogue presentation | Medium in log | Feedback | Positive feedback | December 12 log | — |
| PT2-006 | Normalize inconsistent portrait borders and framing. | Portraits | High | Audit approved | Proposed · audited | [Portrait audit][portraits] | Compare approved samples in dialogue and party detail at play scale. |
| PT2-007 | Lyra’s portrait looks brighter than the similarly styled Mom and Dad portraits. Review consistency of brightness and linework. | Portraits | Medium | Audit approved | Proposed · audited | [Portrait audit][portraits] | Compare exposure and linework in context if a treatment is approved. |
| PT2-008 | Lyra’s kitchen counter and dining table look oversized beside characters. | Interior artwork | Medium | Batch 2 approved | Implemented · awaiting creator review | [Furniture audit][furniture] · [Batch 2][batch2] | Review the lower counter and table at play zoom and on the target phone. |
| PT2-009 | Review indoor artwork scale across rooms and props. | Interior artwork | Medium | Batch 2 approved | Implemented · awaiting creator review | [Furniture audit][furniture] · [Batch 2][batch2] | Review the furniture bases, aisles and sill openings in both cottages. |
| PT2-010 | The Willowbrook Village presentation made a good impression. | Environment | Positive | Feedback | Positive feedback | December 12 log | — |
| PT2-011 | The Willowbrook canoe artwork needs a more illustrated treatment. | Environmental artwork | Medium | Batch 2 approved | Implemented · awaiting creator review | [Environmental findings][environment] · [Batch 2][batch2] | Review the cedar canoe at the existing grounded berth on the target phone. |
| PT2-012 | Give the Willowbrook brook more visual interest. | Environmental artwork | Medium | Batch 2 approved | Implemented · awaiting creator review | [Environmental findings][environment] · [Batch 2][batch2] | Review the quieter bank detail and water in normal and Reduced Motion. |
| PT2-013 | The left bank of the brook looks too straight. | Environmental artwork | Medium | Batch 2 approved | Implemented · awaiting creator review | [Environmental findings][environment] · [Batch 2][batch2] | Review the west bank along the full camera scroll. |
| PT2-014 | The flowing-water animation looks good. | Environmental animation | Positive | Feedback | Positive feedback | [Environmental findings][environment] | Current glints share the redesigned bank clip. [Batch 2][batch2] |
| PT2-015 | Consider replacing the static water treatment with flowing visuals. | Environmental animation | Deferred enhancement | Deferred | Deferred | December 12 log, [environmental findings][environment] | — |
| PT2-016 | Consider occasional jumping fish in the brook. | Ambient wildlife | Deferred enhancement | Deferred | Deferred | [Phase 3B plan][phase3b] | — |
| PT2-017 | Furniture, shelves and books in Whiskerpaw’s cottage feel oversized. | Interior artwork | Medium | Batch 2 approved | Implemented · awaiting creator review | [Furniture audit][furniture] · [Batch 2][batch2] | Review desk and shelf proportions next to Whiskerpaw on the target phone. |
| PT2-018 | Whiskerpaw’s conversation was well received. | Dialogue | Positive | Feedback | Positive feedback | December 12 log | — |
| PT2-019 | Lyra’s overworld sprite has a noticeably dark outline. | Overworld sprites | Medium | Audit approved | Proposed · audited | [Sprite audit][sprites] | Compare front and side poses at play zoom if a treatment is approved. |
| PT2-020 | Thimble’s Close label wrapped vertically in repeat dialogue. It now stays on one line. | Accessibility / dialogue | High | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-021 | Thimble should use a follow-up after the player answers the hat question. | Repeat dialogue | Medium | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-022 | Heather’s No branch needed a better repeat question. She now asks whether there could be two dragons, and Yes ends the exchange with the celebration. | Dialogue | High | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-023 | Buck’s proximity dialogue was well received. | Scripted dialogue | Positive | Feedback | Positive feedback | December 12 log | — |
| PT2-024 | Moss should remember the completed flower count on repeat visits. | Repeat dialogue | Medium | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-025 | Remove the exclamation marker above Halo’s rustling bush. The bush still shakes. | Scene readability | Medium | Approved | Implemented | [Phase 2][phase2] | — |
| PT2-026 | The nearby oak obscured Halo’s recruitment. The oak moved south so the emergence has a clear foreground. | Scene readability | High | Approved | Implemented | [Phase 2][phase2] | — |
| PT2-027 | Halo’s recruitment sequence was well received. | Scripted scene | Positive | Feedback | Positive feedback | December 12 log, [Phase 2][phase2] | — |
| PT2-028 | The parents’ naming joke landed well. | Dialogue | Positive | Feedback | Positive feedback | December 12 log | — |
| PT2-029 | Audit repeat interactions for completed activities, progression, choices and Close behavior. | Repeat dialogue | Medium | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-030 | The bright magical swirl around the Heartstone makes the event easy to notice. | Effects | Positive | Feedback | Positive feedback | December 12 log, [Phase 1][phase1] | — |
| PT2-031 | Halo’s recruitment needed a more prominent fanfare. The new cue briefly lowers the music and adds a brighter closing chord. | Audio | High | Approved | Implemented · manual check open | [Phase 1][phase1] | Listen on speakers and headphones at the normal mix. |
| PT2-032 | Whiskerpaw’s lesson needed a visible chair in the cottage. | Scene staging | Medium | Approved | Implemented | [Phase 2][phase2] | — |
| PT2-033 | Stage Whiskerpaw walking to the chair when the lesson is accepted, with a skip path and reduced-motion treatment. | Scripted animation | Medium | Approved | Implemented | [Phase 2][phase2] | — |
| PT2-034 | Use Oxford commas consistently in authored dialogue and narration. | Copy editing | Medium | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-035 | The line about Flying Wibbles with halos being gifted at healing naturally establishes variety among Wibbles. | Dialogue | Positive | Feedback | Positive feedback | December 12 log | — |
| PT2-036 | Lyra’s and Halo’s Determined portraits can read as angry rather than focused. | Portraits | Medium | Audit approved | Proposed · audited | [Portrait audit][portraits] | Identify the affected lines in context before selecting any art changes. |
| PT2-037 | Thimble’s already-answered hat exchange could reopen after Whiskerpaw’s tutorial without Close. Completion now carries across stages. | Repeat dialogue | High | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-038 | Offer Buck’s optional practice battle before the party leaves Willowbrook. Practice restores pre-battle resources and awards zero XP. | Combat tutorial | High | Approved | Implemented · manual check open | [Phase 2][phase2] | Try normal completion and End Practice on physical controls. |
| PT2-039 | Extend visible trails all the way to outdoor map transitions. | Route readability | Medium | Approved | Implemented | [Phase 2][phase2] | — |

## PT2-040 through PT2-077

| ID | Observation | Category | Priority | Approval | Implementation | Evidence | Outstanding manual verification |
| --- | --- | --- | --- | --- | --- | --- | --- |
| PT2-040 | Show a larger Neutral portrait on individual party details and retain overworld icons in the overview. | Party menu | Medium | Approved | Implemented · manual check open | [Phase 2][phase2] | Read character detail on a physical phone. |
| PT2-041 | Cycle labeled character expressions and start at Neutral when switching characters. | Party menu | Medium | Approved | Implemented · manual check open | [Phase 2][phase2] | Browse on a physical controller and phone. |
| PT2-042 | Widen the stats area so Speed is readable in the landscape detail screen. | Party menu / accessibility | Medium | Approved | Implemented · manual check open | [Phase 2][phase2] | Check Extra Large text on a physical phone. |
| PT2-043 | Redesign the landscape detail view so learned abilities sit beside stats and progression. | Party menu | Medium | Approved | Implemented · manual check open | [Phase 2][phase2] | Check pane scrolling and focus on a controller and phone. |
| PT2-044 | Make the Journal selectable with concise descriptions for current, optional and completed entries. | Journal | Medium | Approved | Implemented · manual check open | [Phase 2][phase2] | Select and read entries on physical controls during the route. |
| PT2-045 | The Woodland Entrance needs a more vibrant palette. | Environmental artwork | Medium | Batch 1 approved | Implemented · artwork accepted · physical verification pending | [Environmental findings][environment] · [Batch 1][batch1] | Compare the warmer palette and trail contrast on the target phone. |
| PT2-046 | Revise the Trail Keeper’s Blob dialogue with Halo. The final version keeps Halo’s proud flutter and drops the later Blob/Wibble exchange. | Dialogue | High | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-047 | Add visual variety to inaccessible woodland edges while keeping routes clear. | Environmental artwork | Medium | Batch 1 approved | Implemented in Entrance pilot · artwork accepted · physical verification pending | [Environmental findings][environment] · [Batch 1][batch1] | Check the pilot’s edges and routes on the target phone. Wider rollout remains future work. |
| PT2-048 | Controller input could not change battle settings. | Controller | High | Approved | Implemented · manual check open | [Phase 1][phase1] | Adjust battle settings on the physical controller. |
| PT2-049 | Overworld music could intrude during battle. Battle audio now owns playback through results. | Audio | High | Approved | Implemented · manual check open | [Phase 1][phase1] | Listen across a full loop and consecutive battle entries and returns. |
| PT2-050 | The battle screen looks good overall. | Battle interface | Positive | Feedback | Positive feedback | December 12 log | — |
| PT2-051 | Victory music played without interference from the overworld music in the observed battle. | Audio | Positive | Feedback | Positive feedback | December 12 log | — |
| PT2-052 | Keep Up and Down in combat commands, including Attack to Auto Attack wrap, and use Left and Right for the toolbar. | Controller / combat | High | Approved | Implemented · manual check open | [Phase 1][phase1] | Confirm navigation and focus on the physical 8BitDo. |
| PT2-053 | The redesigned Blob sprites clearly establish the monsters’ identity. | Monster artwork | Positive | Feedback | Positive feedback | December 12 log | — |
| PT2-054 | Critical hits need a distinctive, prominent impact sound on either side. | Combat audio | Medium | Approved | Implemented · manual check open | [Phase 1][phase1] | Listen to both player and enemy critical-hit cues in the battle mix. |
| PT2-055 | Critical damage needs an unmistakable visual callout. Both sides now receive outlined critical text and an impact accent. | Combat presentation | Medium | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-056 | Explore critical hits for magical attacks. | Combat mechanics | Deferred | Deferred | Deferred | December 12 log, [PR #104][pr104] for current critical feedback | — |
| PT2-057 | Make ripe berry bushes easier to recognize in the field. | Environmental artwork | Medium | Batch 1 approved | Implemented · artwork accepted · physical verification pending | [Environmental findings][environment] · [Batch 1][batch1] | Review both states at compact landscape size on the target phone. |
| PT2-058 | Berries visibly disappearing after harvest is effective. | Environmental feedback | Positive | Existing behavior endorsed | Positive feedback | [Environmental findings][environment] | The [Batch 1][batch1] fruit layer disappears on harvest. Target-phone review is pending. |
| PT2-059 | Simplify the berry recovery message to say that each party member usually recovers 1 HP. Report actual recovery if any member cannot heal. | Recovery feedback | Medium | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-060 | Auto Attack is enjoyable and useful. | Combat | Positive | Feedback | Positive feedback | December 12 log | — |
| PT2-061 | Put one destination per line on direction signs. | Navigation / accessibility | Medium | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-062 | Have Grayson introduce berry harvesting. The Trail Keeper’s post-ranger conversation closes with a trail warning. | Dialogue / onboarding | Medium | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-063 | Use Happy portraits for level-up results. | Battle results | Medium | Approved | Implemented | [Phase 2][phase2] | — |
| PT2-064 | Add signs at frequently used transitions while keeping the deeper woodland less signposted. | Navigation | Medium | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-065 | Improve combat animations in a broader pass. | Battle animation | Deferred | Deferred | Deferred | December 12 log, [roadmap][roadmap] | — |
| PT2-066 | Branching woodland geography feels more exploratory and less linear. | Exploration | Positive | Feedback | Positive feedback | December 12 log, [woodland implementation][woodland] | — |
| PT2-067 | Buzzbloom’s sprite is cute and appealing. | Monster artwork | Positive | Feedback | Positive feedback | December 12 log | — |
| PT2-068 | Remove the west-bank bypass so the fallen tree visibly blocks the main Brookside trail until cleared. | Route readability | High | Approved | Implemented | [Phase 2][phase2] | — |
| PT2-069 | Rework the fallen-tree artwork and staging so the detailed trunk spans the obstruction and moves clear after the scene. | Scene staging | High | Approved | Implemented | [Phase 2][phase2] | — |
| PT2-070 | Slow Halo’s flight over the tree and make it more playful and visible. Normal motion now includes an ascent and spin. | Scripted animation | Medium | Approved | Implemented | [Phase 2][phase2] | — |
| PT2-071 | The Brookside magical stone looks faint or unremarkable. The audit proposes a shared visual treatment for Spiritstone and Mightstone. | Reward artwork | High | Batch 1 approved | Implemented · artwork accepted · physical verification pending | [Environmental findings][environment] · [Batch 1][batch1] | Review the guarded, available and collected evidence and check discovery on the target phone. |
| PT2-072 | Large obstructing rocks look muted, soft and inconsistent with illustrated scenery. | Environmental artwork | High | Batch 1 approved | Implemented · artwork accepted · physical verification pending | [Environmental findings][environment] · [Batch 1][batch1] | Review each silhouette and blocked route in the candidate, including on the target phone. |
| PT2-073 | Improve environmental detail, color and consistency across the chapter while preserving the map geography. | Environmental artwork | High | Batches 1–2 approved | Partly implemented · awaiting creator review | [Phase 3B plan][phase3b] · [Batch 1][batch1] · [Batch 2][batch2] | Review fixed regional light, the Entrance and selective Hollow and Gathering understory. Broader decorative work remains future scope. |
| PT2-074 | Allow fleeing from optional minibosses, keeping Gaunt’s escape lock. Stumpcrusher and Beetle Nest now use the existing difficulty-based escape rolls. | Combat rules | High | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-075 | Give enemy-special warnings a clearer line layout. The merged version uses three rows for enemy, bold attack name and the warning, with Continue visible at Extra Large. | Battle interface / accessibility | Medium | Approved | Implemented | [Phase 1][phase1] | — |
| PT2-076 | The telegraph clearly communicated that an enemy special attack was coming. | Combat feedback | Positive | Feedback | Positive feedback | December 12 log, [Phase 1][phase1] | — |
| PT2-077 | Stumpcrusher at Level 2 felt challenging but manageable in that attempt. | Combat balance | Positive | Feedback | Positive feedback | December 12 log | Include the encounter in the release balance review. |
| PT2-078 | In the Batch 1 screenshot review, the broad woodland trail pinches at the map edge. Audit all other transitions for the same issue. | Transition readability | High | Batch 2 approved | Implemented · awaiting creator review | [Transition audit][batch2-transitions] | Confirm the approach is readable on the intended physical display. |

## Playthrough 2 handoff

Append each new observation in ascending ID order. Include the location or scene, build, input device, difficulty, and screenshot or reproduction steps when relevant. Record approval, implementation and manual acceptance as they happen. Update existing rows in place when a verification result or decision arrives.

```markdown
| PT2-079 | Location and observation | Category | Priority | Approval | Implementation | Evidence | Outstanding manual verification |
```

**Release handoff.** The creator opted to start a fresh Playthrough 3 after the release-completion pull request merges. Playthrough 2 remains the historical record. Outstanding checks and any available Playthrough 2 save carry forward for targeted compatibility testing. Playthrough 3 should use a fresh save on the merged candidate. The release-completion report tracks the new traversal, map, ending and save checks separately. [Release-completion report](chapter1-release-completion-implementation.md)

[pr104]: https://github.com/iramler/paw-quest/pull/104
[pr105]: https://github.com/iramler/paw-quest/pull/105
[pr108]: https://github.com/iramler/paw-quest/pull/108
[phase1]: playtest2-phase1-implementation.md
[phase2]: playtest2-phase2-implementation.md
[environment]: visual-audit/playtest-findings.md
[furniture]: visual-audit/interior-scale-audit.md
[portraits]: visual-audit/portrait-audit.md
[sprites]: visual-audit/sprite-audit.md
[phase3b]: visual-audit/phase3b-plan.md
[roadmap]: ../ROADMAP.md
[woodland]: woodland-phase-3-implementation.md

[batch1]: phase3b-batch1-implementation.md

[batch2]: phase3b-batch2-implementation.md
[batch2-transitions]: artwork-qa/phase3b-batch2/transitions.md
