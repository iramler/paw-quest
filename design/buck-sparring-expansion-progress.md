# Buck sparring expansion progress

- Starting main commit `97f270f26036162d6ca3d9351a8b9732aa5bc925` (merged PR #114).
- Branch `implementation/buck-sparring-expansion`.
- Chapter 1 includes standard sparring, advanced sparring and a hidden post-purification challenge.

## Checklist

- [x] Establish baseline and milestone branch.
- [x] Audit sparring, targeting, Defend and encounter isolation.
- [x] Tune candidate stats with seeded production-engine simulations.
- [x] Implement selection, repeatable battles, practice isolation, and persistent master recognition.
- [x] Add isolated developer fixtures and regression tests.
- [x] Verify both editions and old saves, including browser input and battle outcomes.
- [x] Document final balance and verification and open one unmerged pull request.

## Dependencies

- Reuse the existing battle resolver and enemy action selection. Check enemy-owned area targets, presentation assets, and skill costs.
- Introductory choices and farewell must still release the woodland gate. Sparring after departure and chapter completion must preserve story state.
- Keep resources, bestiary, progression and saved RNG isolated. Add only the master victory flag to persistent progress.
- Confirm how Defend interacts with speed and how difficulty currently affects battle outcomes before tuning.

## Implementation milestone

- Initial progress checkpoint on GitHub is `0e3be48`.
- Both introductory tiers share the existing safe practice and woodland farewell. After departure they become repeat visits. Purification adds the master’s offer behind Buck’s existing return dialogue.
- All tiers use separate opponent definitions, one NPC artwork source, and the existing weighted enemy selector. Whirlwind and Blade Storm use their approved preview MP costs, targets, and specification multipliers. Lyra’s Chapter 1 learnset stays as authored.
- Practice uses full battle resources, a copied encounter RNG stream, and the existing End Practice path. The ordinary field state is retained. The first master victory autosaves its optional milestone flag.
- The resolver applies Defend before the speed-ordered action phase and mitigates faster opponent attacks. The shared rule needed no changes.
- Playtest tools in `/chapter1/?dev=1` open isolated direct previews for all three tiers. Regression tests include portable saves exported at the pre-PR-114 baseline. All 319 tests passed at this milestone.
- Candidate balance simulations and final browser verification remain in progress.

## Tuning and verification milestone

- Selected fixed profiles after seeded candidate grids and reran 1,000 trials per principal configuration. Standard level-one practice lands at 92.4% basic and 100% tactical wins. Advanced lands at 9.6%, 59.7% and 85.6% by basic, reactive-heal and tactical policies. Level two is substantially easier on the existing growth curve.
- The upgraded post-purification party’s tactical master rates at levels five through eight are 0.2%, 23.9%, 68.4% and 94.4%. The same level-six duo wins 100% against Gaunt and 10.0% against Master Buck. A separate seed sample, Easy and Hard checks, and upgrade/party sensitivity are recorded in the report.
- Chromium verified keyboard, emulated gamepad and emulated touch. Verified Power Slash, Blade Storm, both ability target forms, stopping, defeat, victory, exact stored recovery, the first master autosave, and recognition on reload. The screenshots and details are linked in the [balance report](buck-sparring-balance-report.md).
- All 319 tests passed. The pre-PR-114 Northern Crossroads and completed game exports exercise compatibility with saves from before both remediation and sparring changes. Physical-device and creator playtesting remain.
