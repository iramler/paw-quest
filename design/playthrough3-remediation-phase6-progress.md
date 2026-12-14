# Playthrough 3 remediation, Phase 6 progress

Baseline main commit `5c5c3ff03d30a0d57511847732f0bb1e10ac3606` includes merged PR #119. Branch `implementation/playthrough3-remediation-phase6`. This checkpoint records the intended work before gameplay edits.

## Implementation checklist

- [x] Reconcile the Phase 5 handoff and Playthrough 3 log with the Phase 6 assignment.
- [x] Inspect proximity movement, dialogue cue timing, battle playback, cave staging and the purification save boundary.
- [x] Retiming and expressions in Deep Woodland, Hidden Hollow and Shrine Alcove.
- [x] Gaunt’s chamber introduction and encounter transition.
- [x] Angel’s battle posture and repeated Forced Healing reactions. Confirm the story dialogue placement.
- [x] Post-battle approach, scripted Heal, recovery, celebration and optional Gaunt conversation.
- [x] Three importable production test saves, regression suite, browser captures and report.
- [x] Open one unmerged PR targeting main. [PR #120](https://github.com/iramler/paw-quest/pull/120).

## Choreography and dialogue

| Milestone | Plan |
| --- | --- |
| Earlier scenes, PT3-092–095, PT3-103, PT3-126–127, PT3-130–131 | Give authored scenes their own movement timing. Halo stops while Lyra takes the last step and turns back. Keep the existing Hollow exchange. Time shrine actions against their cue pages and reuse worried portraits for both characters. |
| Introduction, PT3-132–137 | Stage the captive near the ledge and Gaunt above it. Use the Phase 5 handoff near (17.9, 2.1), (18.1, 3.4) and (18.0, 4.8) as starting guides. Use visual-only interpolation and settling beats around the existing approach and boss transition. Keep Gaunt’s lines about the pain and Lyra’s promise to help. |
| Battle, PT3-140–145, PT3-151, PT3-153 | Use the approved Angel hurt, cast and resting frames, facing the party. Derive presentation from the committed Forced Healing events and captive resources. Keep routine announcements in the battle HUD. Show important story pages in the lower dialogue area with the existing Continue controls. Preserve the engine inputs, effects and encounter order. |
| Rescue, PT3-150–159 | Keep Angel drooped through purification. Gaunt acknowledges the harm and Lyra gently redirects the group to helping Angel. Turn and approach with distinct movement beats. Use the existing Halo cast cue, Heal visual and audio without touching the ability system. Show the recovered Wibble before the affectionate exchange. Synchronize the established recruitment cue with the notification. Move Gaunt’s age and hunting reflection to the existing optional interaction, with the shrine reflection preserved. |

## Reuse and safeguards

Use the existing Gaunt, Halo and Angel sprites and dialogue portraits, scripted scene timing, battle dialogue controls, and shared battle effects. Reuse Rising Paws for the corrected Angel recruitment. Keep the Phase 5 cave art and collision, overworld movement speeds, Radiant Blade, Gaunt’s desperation presentation, and legacy Willowbrook. The existing purification boundary commits Angel’s roster entry, resources and autosave together. Older saves already at that boundary should continue without replaying any award. Prefer transient visual state and the existing save format. Check serialized and suspended saves, production input, reduced motion, and all three pre-scene imports before delivery.

If interrupted, continue from the latest pushed milestone and check the unfinished boxes. Use separate browser storage when previewing the developer test saves.

## Woodland checkpoint

- Deep Woodland retains the same trigger and completion flag. Halo waits behind Lyra, who turns back during a closed-dialogue beat. The revised worried and concerned portraits keep the spoken exchange intact.
- Authored Hollow staging steps are paced separately from player movement. Shrine narration starts with Halo’s stop and retreat, then the group looks toward the passage during a separate reaction beat.
- Browser review of flow and timing is pending with the cross-scene verification.

## Chamber entrance checkpoint

- Added a silent reveal and a 6.2-second story cue for the ledge. Angel is visible first, then Gaunt spreads the approved battle wings and descends to a point between Angel and the party. Existing collision and triggers still define the approach and retry.
- Chapter 1 proceeds into the existing confrontation lines and automatic battle entry. Reduced motion shows the settled composition before dialogue. Legacy confrontation still uses its original entry.
- The approved sprite and anchors still need browser review during the final pass.

## Battle checkpoint

- The captive now faces the party. MP loss moves Angel from a frightened pose to a lower, exhausted posture, and the victory and Radiant Blade views retain that posture. Wibbles have a longer story-specific beat without a leap.
- The first Forced Healing still uses the existing engine dialogue cue. Later reactions come from the presentation snapshot for each real healing action and hold until acknowledged in the lower battle dialogue panel. Boss selection, MP, RNG and action resolution remain in the engine.
- The cave and finale suite passed all 42 targeted tests. Browser review across multiple Forced Healing uses and playback speeds is pending.

## Post-battle checkpoint

- Added the Chapter 1-only rescue dialogue. Gaunt acknowledges the harm and Lyra redirects the group to helping Angel. A turn and approach cutaway precedes Heal. Angel keeps the low, tired sprite until the Heal effect is complete, then rises and nestles beside Halo.
- The rescue uses Halo’s existing cast art, Heal rings and two Heal audio cues. It preserves the heroes’ battle result resources and carries Angel’s existing recruitment resource fractions into the party.
- The recruitment notification uses Rising Paws on entry. The original commitment and autosave remain at scene completion. Older purified saves do not enter the rescue scene. Speaking to purified Gaunt remains optional, and the age reflection is available with or without his shrine conversation.
- The existing cave and finale regression cases passed. Extended tests and production browser verification follow.

## Test saves and regression checkpoint

- Added three importable version 1 saves for the Deep Woodland, shrine and chamber entries. The chamber fixture starts with full Level 6 resources and earned upgrades. The instructions keep the creator’s current browser storage separate.
- Five focused tests passed. They cover immediate fixture triggers, portrait changes, the ledge timeline, all four genuine Forced Healing uses without changing RNG or returned state, rescue posture, shared Heal sounds, once-only recruitment and older purified saves.
- Battle animation now reads the encounter identity from the full battle state. The compact per-action snapshots do not contain that flag. Live verification and evidence are pending.

## Production verification checkpoint

- All 351 automated tests passed, including six Phase 6 regressions. Changed the Deep Woodland entry so Halo stays on the actual follower tile while Lyra walks ahead, refined the ledge reveal, and covered the Heal effect through impact.
- Chromium imported all three fixtures, confirmed the Deep Woodland and shrine reactions, and exercised Hidden Hollow with touch emulation and reduced motion. The older Level 7 save reached purified Gaunt’s optional dialogue, and a suspended encounter from the Phase 5 baseline resumed at 1× and showed its next Forced Healing reaction.
- The normal battle run reached all four Forced Healing reactions, the desperation beat, Radiant Blade and the scripted Heal. Final recruitment and playback checks are in progress.


## Final verification and evidence

- Completed the Normal Level 6 encounter and rescue in the browser. Confirmed both Heal sound layers in the running audio context, one Rising Paws playback, one Angel in the autosave, and continued walking and interaction after recruitment.
- Confirmed the reduced-motion chamber settles before the first dialogue and the legacy Willowbrook save still opens its original menu. No asset request or page errors were reported during the successful verification runs.
- Added the [implementation report](playthrough3-remediation-phase6-report.md), [screen captures and clips](playthrough3-phase6-evidence/README.md) and [Phase 6 observation updates](playthrough3-testing-log.md#phase-6-cinematic-storytelling). Physical-device and live-save review remain open.

- The final shrine review corrected Halo’s retreat direction so the sprite moves away from the shrine and ends behind Lyra. Regenerated the woodland comparison after a clean browser replay and reran all 351 tests.
