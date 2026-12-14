# Playthrough 3 remediation, Phase 1

- Starting main commit `813bae552907824186443a9066f4b9ecab9ee78d`
- Implementation branch `implementation/playthrough3-remediation-phase1`
- Playthrough checkpoint at the Northern Crossroads sign after the Ranger Encampment.

## Checklist

- [x] Create the branch and record the starting state.
- [x] Recover PT3-001 through PT3-075 and document gaps in the partial playthrough log.
- [x] Restore accessibility defaults and verify settings persistence (PT3-002).
- [ ] Audit cottage entrances, desk interaction, sign collision, and Ranger NPC placement (PT3-012, 015, 026, 051, 074).
- [x] Use approved celebratory cues for recruitment and Spiritstones (PT3-019, 039, 064).
- [x] Update berry recovery and Grayson's dialogue (PT3-034, 035).
- [ ] Simulate Buck practice and critical hits and document recommendations (PT3-023, 033).
- [ ] Improve Ancient Oak and fallen-tree cutscenes and verify completed puzzle persistence (PT3-031, 055–058).
- [ ] Measure and refine basic attack pacing (PT3-065).
- [ ] Improve Bestiary, Battle Log, ability-learning screens, and portrait synchronization (PT3-042, 044, 062, 063).
- [ ] Add stepping-stone hops, water-contact rendering, and first-crossing dialogue (PT3-066–068).
- [ ] Run focused and full-suite regression tests, check existing saves and both editions, and capture browser evidence where practical.
- [ ] Open one unmerged pull request to main.

## Dependencies and regressions to check

- Scope shared runtime changes to Chapter 1. Review the edition switches and shared input handlers before implementation.
- Map collision changes can affect pathfinding, interaction reach, exits, checkpoint spawns, and existing saves on modified tiles.
- The fallen-tree completion flag must continue to restore the moved object and open the route. Check new and old saves and map re-entry.
- Preserve reward application and RNG ordering across battle suspension, and keep result screens independent of earned rewards.
- Use existing audio assets and settings. Check transitions and once-only reward flags.
- Keep narrative timing independent of battle speed and respect reduced motion. Verify input ownership when dialogue closes for a cutscene.

## Milestones

The branch starts at the remotely verified main commit. The remote initial checkpoint is c78c29a.

### Playtest log, settings, recovery and audio

- Recovered all 75 numbered summaries and recorded provenance limits in the testing log.
- Added Restore Defaults for the Chapter 1 accessibility controls. It also restores the walk/run preference in that group. Audio, battle, and encounter settings are separate.
- Berries restore up to 5 HP to each living party member. The notification reports the actual gain. Grayson’s first conversation now includes Lyra’s acknowledgment.
- Halo recruitment and successful Spiritstone acquisition use the existing Rising Paws fanfare. Spiritstone progress autosaves at the award. Other reward effects use their existing cues.
- Recent Battle Log has a focusable scroll region. Bestiary hides remaining unlock counts while retaining the existing party statistics threshold.
- Focused playtest Phase 1 unit tests passed. Browser verification remains pending.
