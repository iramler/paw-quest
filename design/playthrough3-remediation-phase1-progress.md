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
- [x] Simulate Buck practice and critical hits and document recommendations (PT3-023, 033).
- [x] Improve Ancient Oak and fallen-tree cutscenes and verify completed puzzle persistence (PT3-031, 055–058).
- [x] Measure and refine basic attack pacing (PT3-065).
- [x] Improve Bestiary, Battle Log, ability-learning screens, and portrait synchronization (PT3-042, 044, 062, 063).
- [x] Add stepping-stone hops, water-contact rendering, and first-crossing dialogue (PT3-066–068).
- [x] Run focused and full-suite regression tests, check existing saves and both editions, and capture browser evidence where practical.
- [x] Prepare one pull request to main with merge left for review.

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

### Battle presentation and portrait synchronization

- PT3-062. Chapter 1 results render each character’s stat gains (with their happy portrait), then a separate blue-and-gold presentation for each ability learned, followed by Victory. Skip to summary is available throughout the presentation. The engine still grants rewards before the screens render.
- PT3-063. The field and battle dialogue boxes wait to reveal text and portrait together. Portraits preload on scene entry, decoded artwork is shared, and the synchronized reveal has an 800 ms image deadline. Narration without portraits reveals without an image wait.
- PT3-065. Lyra’s nominal timeline advances in 650 ms instead of 420 ms and returns in 520 ms instead of 410 ms. Contact moved from 1,000 ms to 1,230 ms and the nominal animation from 1,750 ms to 2,090 ms. With the existing 1× playback rate this is 2.43 s to 2.90 s on screen. Halo’s choreography is preserved. Automated playback verifies alignment across 1×, 1.5×, 2× and 3×.
- The focused result-page and timing tests passed. The full suite previously passed after the scene and portrait changes. Browser verification is in progress.

### Combat audit

- PT3-033. Seeded resolver frequencies ranged from 4.54% to 5.27% around the shared 5% setting. No probability, damage multiplier, or draw-order changes.
- PT3-023. The candidate has 168 HP, 19 ATK and 13 DEF, with existing speed and AI. At level one, ordinary attacks took a median of eight rounds, versus two currently. Candidate tuning is for approval.
- Reproduction instructions and results are in [the combat audit](playthrough3-combat-audit.md). Two additional critical-hit tests passed.
- Chapter 1’s in-battle Accessibility group also offers Restore Defaults for the accessibility controls it contains.

### Verification and handoff

- The final suite passed 313 tests. Focused additions cover sign and cottage interactions, migration from former walkable tiles, persistence and delayed encounters at the stepping stones, capped berry recovery, critical RNG, ability presentation, and attack and audio alignment.
- Chromium covered a new Chapter 1 game, the Willowbrook entry, existing progression fixtures, both playable cottages, Northern Crossroads, accessibility restoration, Oak and fallen-tree choreography, both stepping-stone directions, and reward events.
- Chromium also verified level-up sessions with and without new abilities, Skip to summary followed by save reload, hidden Bestiary data, and Battle Log navigation with keyboard and simulated gamepad. Emulated touch crossed the stepping stones, and the recruitment fanfare finished before Willowbrook music resumed.
- [Verification and save compatibility](playthrough3-phase1-verification.md) links screenshots and notes the remaining physical-device and creator-playthrough checks. [The PT3 log](playthrough3-testing-log.md) records the 75 observations with the pause point and implementation references.
