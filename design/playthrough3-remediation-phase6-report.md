# Playthrough 3 remediation, Phase 6

Built from main at `5c5c3ff03d30a0d57511847732f0bb1e10ac3606`, including Phase 5. [Progress log](playthrough3-remediation-phase6-progress.md) · [Testing log](playthrough3-testing-log.md#phase-6-cinematic-storytelling) · [Evidence and test saves](playthrough3-phase6-evidence/README.md)

## Choreography and expression review

| Observations | Before | Phase 6 |
| --- | --- | --- |
| PT3-092–095 | The staging finished quickly and the initial text described the completed stop. Halo and Lyra could read as neutral. | Halo holds the last following position while Lyra walks one more step. Lyra turns after a pause, approaches Halo and delivers the “Something doesn't feel right” line with a worried portrait. Halo reads as concerned, then determined as the pair continues. |
| PT3-103 | Hidden Hollow used ordinary field-walk timing for the approach and changed rest poses abruptly. | Authored walking steps take 510 ms, followed by a slower draw-in and settling beat. The rest and rise cues let Halo approach and Lyra change posture during the narration. Dialogue, spring and exploration awards use their existing rules. |
| PT3-126–127, PT3-130–131 | The scripted party formation was already in place when the first shrine narration appeared. | Halo visibly makes a short stop and later retreats behind Lyra on the corresponding pages. Their last turn toward the passage receives a silent reaction beat. The readable shrine exchange and approved art stay in place. |
| PT3-132–137 | The party reached its conversation marks and Gaunt was already on the floor. | The approach uses cautious 430 ms steps. A 6.2-second dialogue-free sequence reveals Angel beneath the ledge, holds the party’s reaction, reveals Gaunt above, opens his wings and brings him to a stop between the captive and the party. Gaunt’s plea and Lyra’s promise to help lead into the battle. The battle retains the existing entrance and retry trigger. |
| PT3-140–145, PT3-151, PT3-153 | Angel’s pose could reset after the Radiant Blade impact, and only the first Forced Healing received story dialogue. | The captive faces the party. A longer, small wibble and a lower, increasingly tired pose follow the existing snapshots. Exhaustion persists through Radiant Blade and results. Each Forced Healing use gets a concise reaction in the lower dialogue panel. Routine announcements and the desperation and Radiant Blade scripts keep their existing presentation and controls. |
| PT3-150–159 | Gaunt’s explanation delayed the rescue, and Angel’s awake pose followed purification immediately. | Gaunt acknowledges frightening the captive. Lyra redirects him to the hurt Wibble, turns, and approaches with Halo. Halo casts the existing Heal effect. Angel slowly rises before the naming and affectionate wibble. The party regroups and Rising Paws accompanies the recruitment notification. Gaunt’s reflection about his age is available after the rescue, alongside his shrine discussion when eligible. |

The added Lyra line is “I know you weren't yourself, Gaunt, but that little Wibble is hurt. We need to help them first.” Angel’s new reactions are stage directions and nonverbal sounds. In the most fatigued moments the UI uses the approved sleepy portrait and resting battle frame as the closest available expressions. The existing approved attack, cast, Gaunt spread-wing and purified sprites supply the new choreography.

The ledge uses presentation poses near (17.35, 2.66) for Gaunt, (18.94, 3.45) for Angel’s shelter, and (17.88, 4.68) for Gaunt’s landing. Timings belong to the individual story cues. Reduced motion settles the cast and advances the silent actions while retaining readable dialogue. Normal overworld movement and encounter playback speeds remain available.

## Save and battle behavior

The three [developer testing saves](playthrough3-phase6-evidence/test-saves/README.md) use the ordinary Version 1 save reader. The chamber fixture sets up Level 6 Lyra and Halo with earned upgrades and uses the unmodified normal encounter. Test in a separate browser profile or private window so the fixture’s autosave uses isolated storage.

The rescue uses the existing purification commit and autosave. Halo’s scripted Heal uses the visual and two audio cues from `halo_heal`. The existing battle-result resources and Angel’s recruitment fractions carry through to exploration. The fanfare is scoped to entering the notification page. Older purified saves keep their party and may speak to Gaunt without starting the rescue. Suspended battles keep their resolved state, command selection and RNG stream.

## Verification

- **Automated.** All 351 tests passed, including six Phase 6 regressions. The Phase 6 tests cover fixture import and scene entry, approach timing and expressions, the reveal sequence, all four Forced Healing reactions from real actions, playback acknowledgment at different speeds, Heal effects and audio dispatch, the once-only recruitment and fanfare cue, older purified saves, and resuming a later Forced Healing reaction after battle suspension.
- **Production browser.** Imported all three review saves at the title screen. Played the Deep Woodland, Hidden Hollow, Shrine Alcove and chamber sequences. On Normal at 3×, the Level 6 party played seven rounds, with four Forced Healing uses, Gaunt’s desperation response, and the Radiant Blade awakening. Continued through the rescue, confirmed one Angel in the autosave, walked back to Gaunt and heard his optional reflection. Chromium also loaded the older Level 7 purified save and a suspended battle generated by the Phase 5 build, then reached its next Forced Healing reaction at 1×.
- **Input and accessibility.** Used keyboard and mouse, an emulated D-pad, and an emulated landscape phone with touch input. Checked reduced-motion settling in Gaunt’s chamber and reduced-motion play in the Hollow and resumed battle. Loaded a legacy Willowbrook save and opened its original pause menu.
- **Audio.** Chromium’s running Web Audio context started both shared Heal sound layers. Browser media playback started Rising Paws once at Angel’s recruitment and had no additional start during Gaunt’s reflection. Physical playback and the creator’s live save remain for manual review.

## Phase 7 handoff

The separate Flying Wibble visual redesign, Leo, native touch navigation and gameplay balance remain outside this work. When further playtesting resumes, review the new motion beats on the creator’s own display and input devices, especially the ledge reveal and Angel’s response to Heal.
