# Playthrough 3 remediation, Phase 3 progress

Baseline `2ee389e6b190cc73a8ac245149fe9f12613540b2` on main, including merged PR #116. Branch `implementation/playthrough3-remediation-phase3`. Production target is redesigned Chapter 1.

- [x] Review the [playthrough log](playthrough3-testing-log.md), [Phase 1 verification](playthrough3-phase1-verification.md) and [Phase 2 report](playthrough3-remediation-phase2-report.md).
- [x] Capture the original menus at gameplay scale.
- [x] Consolidate Party and Abilities with learned moves, targeting and field restorative actions.
- [x] Add Bestiary cards and a bounded Battle History view. Preserve discovery and practice isolation.
- [x] Add title-screen manual-save deletion with slot details, safe focus and cancellation.
- [x] Add the optional exploration compass and integrate it with Restore Defaults.
- [x] Run complete tests and browser checks for save versions, input, settings and responsive layouts.
- [x] Publish the report and visual evidence.
- [x] Open one unmerged pull request to main.

## Dependencies and design decisions

Build on the existing Party card treatment, field-special resolution, Bestiary disclosure helper and chronological battle-log renderer. The previous Recent Battle Log was a single in-memory result cleared on loading a save or returning to the title, and ordinary battle completion was its only writer. Keep history bounded and separate from the save format. Verify the exact behavior of the existing history entry points before consolidation. Leave Buck's practice completion logic untouched.

Manual deletion must be limited to numbered slots on title-screen Load, require an explicit confirmation and preserve neighboring slots and suspended battle data. Check that controller focus starts on the safe choice. The compass should use the accessibility setting group, be visible only during exploration, and keep maps and quest state private.


## Interface implementation milestone

Captured the original desktop menus. Implemented scrollable Party cards, selection, learned abilities and inline restorative targeting through the existing field resolver. Added Bestiary and Battle History tabs with per-entry detail and a ten-result session limit. Added explicit manual-slot confirmation, safe Cancel focus and stale-slot protection. Added an exploration-only compass to the accessibility group. The existing pause-menu Journal stays focused on quests and the regional map gains a shortcut after the introductory quest. The original cottage map interaction remains available.

Six focused regressions cover progressive disclosure, history limits and ordering, numbered slot identity and stale data, compass defaults, generic ability presentation and log navigation. The full suite passed 329 tests. Browser checks across landscape viewports, save compatibility and physical-device follow-up are tracked separately.


## Browser layout and navigation milestone

The production browser checks found cards crowding each other at Extra Large on a phone-sized view. Changed the lists to keep full card heights and retested selection outlines, High Contrast, independently scrolling panes and target selection. Record views now expose tab semantics and support directional focus and activation. The 329-test suite remains green.

Chromium exercised the original edition after its wake dialogue, the original Northern Crossroads autosave, the completed party including Angel, and a synthetic five-member roster through the real Party component. Save verification covered both JSON directions, cancellation with safe focus, and freeing and reusing a manual slot while preserving neighboring slots. The evidence and final verification matrix are the remaining delivery milestone.


## Verification and evidence milestone

Published the [implementation report](playthrough3-remediation-phase3-report.md) and desktop, tablet and phone-landscape captures. All 329 automated tests passed. Chromium covered production fights and scroll input, departure and return focus, legacy boot, older and updated saves, portable JSON, separate slot deletion and reuse, and compass restoration. The report records scope and physical-device follow-up.

Remote checkpoints are `322846d` for the plan, `c090961` for the menu implementation, and `241fc0d` for phone layout and focus refinements. To resume, run `npm test` and `npm run dev`, then open `/chapter1/`.

Evidence was published in `5da9657`. [PR #117](https://github.com/iramler/paw-quest/pull/117) is open against `main`.


## Regional Map follow-up

- [x] Keep the desk viewer available before the Angel rescue quest.
- [x] Add Whiskerpaw’s offer and Lyra’s reply to the existing assignment conversation.
- [x] Award the optional map once at the desk. Autosave, play the existing reward cue and open the viewer.
- [x] Gate the pause-menu entry on acquisition, including later return and post-completion pickup.
- [x] Preserve version 1 saves and grandfather older saves with woodland progress. Preserve explicit skips.
- [x] Run all 332 tests, verify the flow in Chromium and publish representative screenshots.

Resumed the locally implemented changes after the interruption and reran the browser scenarios. Verified the Northern Crossroads and completed Chapter 1 fixtures, the original Willowbrook edition, the ordinary woodland exit and return with an explicit skip, and pickup after completion. The [implementation report](playthrough3-remediation-phase3-report.md#regional-map-acquisition) links the screenshots. Physical-device checks and the creator’s live save remain unverified.
