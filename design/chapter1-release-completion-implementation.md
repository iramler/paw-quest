# Chapter 1 Christmas release completion

Start from main at `9a2b3849f000b3894421f5cd7e85aba7ee8e094e`, including merged PR #111. Scope is redesigned Chapter 1.

## Progress

- [x] Verify the exact approved regional map and ending illustration.
- [x] Enable wide trail exits and check gates, arrival lanes and both directions.
- [ ] Integrate the map table viewer.
- [ ] Integrate the ending, completion autosave, manual slots and title replay.
- [ ] Verify the full route, save compatibility and all input modes.
- [ ] Capture production evidence and open one pull request to main.

Creator acceptance and physical-device testing remain open.

## Resume checkpoint

The existing branch contains the three implementation milestones through `6b35f95`. Its first-parent history joins the original documentation checkpoint to the current main at `9a2b384`. The pull-request diff begins after merged Batch 2. The production work for all three features is in place. Remaining work is browser coverage, any resulting fixes, evidence, and release documentation.

- [x] Original signed map and letter-free ending art encoded into two WebP assets. Both preserve the approved crop and source resolution.
- [x] Desk dialogue opens the fit-to-screen viewer with zoom and returns to the field.
- [x] Completion saves the playable bedroom state, stops the playtime clock during the presentation, uses existing manual slots, and exposes title replay when a completed save is available.
- [x] Batch 2 browser transition suite traversed all 43 external activators and five internal cave connections. Engine coverage includes 45 entry vectors, the two gated routes, and repeat crossings.
- [x] The Phase 4 cave-to-bedroom browser suite passed boss victory, suspension and resumption, purification, reunion, completion, continued exploration, and legacy-cave import.
- [ ] Finish the dedicated browser suite including failed autosave, old completed saves, touch and simulated controller.
- [ ] Record Playthrough 3 as the next full manual release-candidate pass and retain outstanding items from Playthrough 2.
