# Buck sparring expansion progress

- Starting main commit `97f270f26036162d6ca3d9351a8b9732aa5bc925` (merged PR #114).
- Branch `implementation/buck-sparring-expansion`.
- Chapter 1 includes standard sparring, advanced sparring and a hidden post-purification challenge.

## Checklist

- [x] Establish baseline and milestone branch.
- [x] Audit sparring, targeting, Defend and encounter isolation.
- [ ] Tune candidate stats with seeded production-engine simulations.
- [x] Implement selection, repeatable battles, practice isolation, and persistent master recognition.
- [x] Add isolated developer fixtures and regression tests.
- [ ] Verify both editions and old saves, including browser input and battle outcomes.
- [ ] Document final balance and verification and open one unmerged pull request.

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
