# Buck sparring expansion progress

- Starting main commit `97f270f26036162d6ca3d9351a8b9732aa5bc925` (merged PR #114).
- Branch `implementation/buck-sparring-expansion`.
- Chapter 1 includes standard sparring, advanced sparring and a hidden post-purification challenge.

## Checklist

- [x] Establish baseline and milestone branch.
- [ ] Audit sparring, targeting, Defend and encounter isolation.
- [ ] Tune candidate stats with seeded production-engine simulations.
- [ ] Implement selection, repeatable battles, practice isolation, and persistent master recognition.
- [ ] Add isolated developer fixtures and regression tests.
- [ ] Verify both editions and old saves, including browser input and battle outcomes.
- [ ] Document final balance and verification and open one unmerged pull request.

## Dependencies

- Reuse the existing battle resolver and enemy action selection. Check enemy-owned area targets, presentation assets, and skill costs.
- Introductory choices and farewell must still release the woodland gate. Sparring after departure and chapter completion must preserve story state.
- Keep resources, bestiary, progression and saved RNG isolated. Add only the master victory flag to persistent progress.
- Confirm how Defend interacts with speed and how difficulty currently affects battle outcomes before tuning.
