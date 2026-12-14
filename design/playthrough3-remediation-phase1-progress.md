# Playthrough 3 remediation, Phase 1

- Starting main commit `813bae552907824186443a9066f4b9ecab9ee78d`
- Implementation branch `implementation/playthrough3-remediation-phase1`
- Playthrough checkpoint at the Northern Crossroads sign after the Ranger Encampment.

## Checklist

- [x] Create the branch and record the starting state.
- [x] Recover PT3-001 through PT3-075 and document gaps in the partial playthrough log.
- [x] Restore accessibility defaults and verify settings persistence (PT3-002).
- [x] Audit cottage entrances, desk interaction, sign collision, and Ranger NPC placement (PT3-012, 015, 026, 051, 074).
- [x] Use approved celebratory cues for recruitment and Spiritstones (PT3-019, 039, 064).
- [x] Update berry recovery and Grayson's dialogue (PT3-034, 035).
- [ ] Simulate Buck practice and critical hits and document recommendations (PT3-023, 033).
- [x] Improve Ancient Oak and fallen-tree cutscenes and verify completed puzzle persistence (PT3-031, 055–058).
- [ ] Measure and refine basic attack pacing (PT3-065).
- [ ] Improve Bestiary, Battle Log, ability-learning screens, and portrait synchronization (PT3-042, 044, 062, 063).
- [x] Add stepping-stone hops, water-contact rendering, and first-crossing dialogue (PT3-066–068).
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

### Village and woodland interactions

- PT3-012 and PT3-015. Shifted only the Whiskerpaw approach paint, retained all cottage art, and confirmed both playable doors return to their original approach tiles. The other two cottages are scenery. Expanded the desk interaction to all seven open orthogonal stances around the existing three-tile desk base.
- PT3-026 and PT3-051. Audited the village Trail sign, Woodland Entrance crossroads and four trail signs (including the Brookside Trail sign), Ranger directional sign, both Gathering Grounds crossroads signs, and both Rocky Foothills signs. Four decorative sign bases gained collision. The other seven were already solid. The Brookside Trail sign is on the Woodland Entrance approach.
- PT3-074. Verified the NPC is Robert. Moved him from (7,11) to (7,10) and repainted his former tile to continue the trail. The four formerly walkable sign bases and Robert’s tile can redirect an older save to a neighboring free tile.
- All 302 existing tests passed after updating expected recovery and sign coverage. Three additional tests now cover all sign bases and interaction, cottage doors and desk perimeter, and Robert’s placement and save migration.
- Corrected the award-time Spiritstone autosave to pass a saveable snapshot with the dialogue cleared.

### Narrative pacing and crossings

- PT3-031 and PT3-055–058. Ancient Oak and fallen-tree action pages hide dialogue, pause for attention, play the movement, settle, and resume automatically. Durations are 2.05–3.4 seconds and independent of battle speed. Reduced motion commits the same outcome without movement.
- The intact tree still spans the trail. Lyra braces and moves with the trunk, which shifts three tiles west and one south. Its final five-tile collision leaves an open route on its east side. Older completed saves use the new footprint and migrate off it where required.
- PT3-066–068. The existing stones now use water ripples and Lyra’s field sprite follows a short hop arc. The first completed crossing in either direction plays Lyra’s line after she lands. The first-crossing flag is optional for old saves. An encounter due on the landing waits until the exchange completes.
- Field portrait reveals are synchronized with each dialogue page. Remaining portrait cache and battle-scene work is tracked with the battle presentation milestone.
- All 307 tests passed, including old positioned saves, collision before and after the push, and crossings in both directions.
