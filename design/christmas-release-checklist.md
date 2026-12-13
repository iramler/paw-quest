# Chapter 1 — Christmas 2026 release checklist

Release target is a polished, reliable Chapter 1 for the intended recipient. Use the redesigned `/chapter1/` build as the release candidate and keep the original `/willowbrook/` edition available. Begin a fresh Playthrough 3 after the release-completion pull request merges. Retain the [Playthrough 2 log](playthrough2-testing-log.md) and its open compatibility checks.

## Completed

- [x] Connected Willowbrook, the branching woodland and the redesigned cave into a playable Chapter 1 with a return to town and a completion save. [Chapter progression](chapter-1.md) · [Cave implementation](woodland-phase-4-implementation.md)
- [x] Integrated the nine approved dialogue portrait sets, the Chapter 1 soundtrack and the redesigned monster roster. [Dialogue](dialogue/chapter-1.md) · [Audio](audio.md) · [Monsters and bestiary](monsters-and-bestiary.md)
- [x] Implemented exploration manual saves, autosave, portable saves and single-use battle suspension. [Save and suspension design](battle-suspension.md)
- [x] Merged Phase 1 controller, accessibility, dialogue, audio, sign and combat feedback fixes, including the final Trail Keeper revisions. The merge report records 292 passing tests and automated browser checks. [Phase 1 report](playtest2-phase1-implementation.md) · [PR #104](https://github.com/iramler/paw-quest/pull/104)
- [x] Merged Phase 2 character details and expressions, Journal, Willowbrook staging, Buck’s optional practice and Brookside route polish. The merge report records 301 passing tests plus desktop and simulated controller and touch checks. [Phase 2 report](playtest2-phase2-implementation.md) · [PR #105](https://github.com/iramler/paw-quest/pull/105)
- [x] Finished the Phase 3A visual audit. Phase 3B Batches 1 and 2 shipped their approved environmental work. [Visual audit](visual-audit/README.md) · [PR #108](https://github.com/iramler/paw-quest/pull/108)

## Essential before release

- [ ] Complete Playthrough 3 from a fresh New Game after the release-completion pull request merges. Record the build, device, findings and retests. Run the existing Playthrough 2 save separately as a compatibility check if available. [Playthrough 2 history](playthrough2-testing-log.md)
- [x] Implement full-width functional trail transitions, Whiskerpaw’s illustrated map and the Chapter 1 ending with durable completion and continued exploration. [Implementation](chapter1-release-completion-implementation.md) · [Production evidence](artwork-qa/chapter1-release-completion/README.md)
- [ ] Accept the three release essentials in Playthrough 3. Include broad and narrow crossings, the desk map, the full narrative conclusion, saving and reloading, and title replay.
- [ ] Resolve and reproduce the fix for all open progression blockers, save-loss bugs and high-priority release bugs before marking them closed.
- [x] Creator reviewed and accepted Batch 1 artwork. [Batch 1 implementation and evidence](phase3b-batch1-implementation.md)
- [ ] Review and accept Batch 2’s transition fixes in the release candidate. Check broad trails at the edge, locked and unlocked gates, cottage sills, and unobstructed routes on the target device. [Transition audit](artwork-qa/phase3b-batch2/transitions.md)
- [ ] Review the integrated Batch 2 brook, canoe, furniture and understory on the intended landscape device. Confirm normal and reduced motion, unobstructed aisles, and readable shoreline boundaries. [Batch 2 visual evidence](artwork-qa/phase3b-batch2/README.md)
- [ ] Verify the required story route from a clean New Game through camp, cave, return to town, bedtime, and reloading **Chapter 1 Complete**. Exercise the lesson accept/skip, practice accept/skip and a defeat/recovery route in targeted passes. Confirm optional detours and repeat dialogue leave the main objective reachable. [Chapter progression](chapter-1.md)
- [ ] Review combat pacing and boss readiness on Normal along representative direct and exploratory routes. Check encounter frequency, progression, recovery, optional miniboss difficulty and escapes, Gaunt’s fight and retry. Spot-check Easy and Hard and capture any release-impacting issues. [Combat and progression](combat-and-progression.md)
- [ ] Check new and representative older saves, including the current playthrough save if available. Verify manual slots, autosave, JSON export/import, checkpoint reload, scripted progression states, battle suspend and single-use resume across browser restart, and isolation between editions. [Save and suspension design](battle-suspension.md)
- [ ] Test physical controller, keyboard, mouse and landscape mobile touch. Cover title and settings, movement, dialogue, menus, battles, Save/Load and controls after switching input methods. Check 8BitDo face positions and focus, and mobile safe areas, sustained presses and restored touch controls on Android Chrome and iOS Safari. [Interface and controls](artwork-and-interface.md)
- [ ] Listen on speakers and headphones. Check title and regional music, sustained battle loops, back-to-back battles, victory and return, recruitment and critical-hit cues, independent volume/mute and persisted settings. [Audio](audio.md)
- [ ] Verify Standard, Large and Extra Large text, High Contrast, reduced motion, focus visibility and battle-effect settings at desktop and compact landscape sizes. Check that dialogue Close, sign text, Journal panes and battle Continue remain usable. [Phase 1 verification](playtest2-phase1-implementation.md#verification) · [Phase 2 verification](playtest2-phase2-implementation.md#verification)
- [ ] Run `npm test` and the relevant production browser regressions on the final candidate. Record the commit, test results, device and browser details and any minor issues the creator accepts. [Phase 2 verification](playtest2-phase2-implementation.md#verification)
- [ ] After release approval, verify the deployed link in a fresh browser and on the intended device. Confirm assets, audio, New Game, saves and reloads work on the deployed build. Confirm the existing public links and original playable edition still work. Use the candidate’s full-route evidence and the deployed build’s smoke test to verify the copy being given. [Public landing page](../index.html)

## Desirable polish

Keep these audit proposals subject to creator approval and the release cutoff.

- [x] Implement the shared shoreline contour, current and illustrated canoe at the existing berth. [Batch 2 shore comparison](artwork-qa/phase3b-batch2/shoreline.webp)
- [x] Implement the lower counter, table, cottage desk and refitted bookshelf. [Batch 2 cottage comparison](artwork-qa/phase3b-batch2/cottages.webp)
- [ ] Compare consistent portrait framing with existing assets at dialogue and party-menu sizes. Review brightness and the Determined expression in context before deciding on individual revisions.

[Visual audit and technical specifications](visual-audit/README.md)

## Optional if time permits

- [ ] Review the structural cave ledges for selective surface refinement once the Batch 2 cave aperture has been reviewed.
- [ ] Preview a modest outline adjustment on a few of Lyra’s overworld poses. Consider integration only with approval and time to check all affected directions at play scale.

[Phase 3B optional proposals](visual-audit/phase3b-plan.md)

## Deferred until Chapter 1.5 or later

- Broader battle choreography and custom character or ability effects. The current critical-hit presentation and enemy special warnings are part of Chapter 1. [PT2-065](playthrough2-testing-log.md#pt2-040-through-pt2-077) · [Roadmap](../ROADMAP.md)
- Magical critical hits. Later design and balance review remains open. [PT2-056](playthrough2-testing-log.md#pt2-040-through-pt2-077)
- Ambient wildlife such as jumping fish, additional ambience and broad sprite or shading passes. [Phase 3B proposal](visual-audit/phase3b-plan.md)
- After Playthrough 3 and its defect remediation, prioritize an Expanded Playtester Release with native tap-to-walk and double-tap-to-run, Leo as an alternate protagonist, and optional microphone recording with synchronized gameplay telemetry. Christmas ships Lyra only. Rolling battle recovery and voice acting remain deferred. [Open decisions](unresolved-decisions.md) · [Battle suspension](battle-suspension.md) · [Decision log](decision-log.md)

[Graphics and environmental layering follow-up](https://github.com/iramler/paw-quest/issues/112) is tracked separately. Further optional environmental artwork is outside the Christmas release-completion batch.

## Release decision

Give Chapter 1 to the intended recipient once the creator has accepted the candidate and all essential checks are complete. A clean start and a migrated save must support the expected progression. The recipient’s device must reliably start, play, save and restore the deployed game with usable controls and audio. Keep the candidate commit and deployed link with the verification results.

Unapproved proposals and unfinished desirable or optional polish can carry forward. If an essential check fails, fix it and recheck the affected route or device before giving out the build.
