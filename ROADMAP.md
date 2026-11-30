# Paw Quest RPG — Development roadmap

Last reviewed: 2026-11-30

## Current milestone: playable Chapter 1 (The First Ember)

**Next action:** Playtest the revised woodland pacing, then implement the cave interior and calibrate the combined route against approximately 30 regular encounters before Gaunt.

**Current phase:** The approved Willowbrook opening and Woodland Trail are playable through the exterior of Gaunt’s Cave. Cave integration and Chapter 1 release testing remain.

## Status conventions

- [x] Completed at the stated scope (design approval is not implementation).
- [ ] Outstanding or not yet verified.
- Working defaults may be implemented and tuned after playtesting; they are not validated balance results.
- The roadmap is a proposed development sequence, not a new source of gameplay specifications.

## 0. Project foundation and design recovery

- [x] GitHub repository established; public visibility accepted.
- [x] Initial structured design documentation and decision log.
- [x] Core character and combat working specifications documented: five character profiles, 37 specials, three combos, progression, formulas and balance framework.
- [x] Chapter 1 monster concept designs approved (15 designs across seven families).
- [x] Chapters 2–4 narrative direction documented; final encounter scratchpad recorded as provisional.
- [x] Recover Monsters & Bestiary gameplay decisions (roster, bestiary, XP rules, encounter composition and fleeing; missing numerical data explicitly recorded).
- [x] Approve Chapter 1 level targets (Gaunt 5–6, completion 6–7; level 5 Normal boss reference).
- [x] Approve primary-stat assignments for all five characters.
- [x] Establish permanent upgrade magnitudes and application rules.
- [x] Approve Chapter 1 regular enemy levels and Disruptor archetype.
- [x] Establish initial regular enemy stat profiles and revised Lyra ratings.
- [x] Establish regular enemy specials, AI weights and shared Entangled status.
- [x] Establish initial enemy XP and regional encounter pacing targets; encounter trigger integration resolved.
- [x] Implement weighted Woodland Trail groups and calibrate working step thresholds against actual maps.
- [ ] Implement cave groups and calibrate combined pre-Gaunt pacing.
- [x] Recover Chapter 1 narrative, quest flow, conceptual maps, NPC roles, rewards and Gaunt battle/purification design.
- [x] Establish initial Gaunt and Angel stats, XP, abilities, AI and scripted victory/defeat rules.
- [ ] Establish exact map grids/event scripts for chapter integration.
- [x] Recover Chapter 1 camera, movement, followers, NPC wandering, terrain and doorway rules.
- [x] Resolve exploration encounter triggers, difficulty/recovery exceptions and saving requirements.
- [x] Recover core UI design from original conversation summary (16:9, input modes, HUD, battle feedback, quest journal).
- [x] Confirm initial keyboard/mouse and touch control scheme.
- [x] Confirm main menu organization and navigation defaults; visual polish deferred.
- [ ] Inventory approved character art, animation previews and monster concepts; distinguish approved previews from runtime-ready assets.
- [x] Final gameplay readiness review: no major gameplay blocker for foundation; remaining implementation edge cases and integration work classified.
- [ ] Confirm captive-safe automatic retarget rule before Gaunt sandbox acceptance.

Exit criteria: Chapter 1 requirements are actionable; remaining gaps are explicitly classified as blockers, documented prototype defaults, or deferred work.

## 1. Technical foundation

- [x] Audit complete main repository tree and existing static landing page; no engine, runtime assets, tests or workflow files.
- [x] Verify actual GitHub Pages publishing source and live URL (user screenshot and desktop smoke test).
- [x] Approve vanilla JS / HTML / CSS / Canvas architecture and shared Node test/simulation approach.
- [ ] Establish engine choice, source/runtime/asset organization, data formats, state and save schema, test strategy.
- [ ] Implement a minimal browser shell and desktop keyboard/mouse plus landscape touch input foundation (desktop verified; mobile pending).
- [ ] Establish data-driven character, skill, enemy and balance definitions; keep derived statistics and tunable formulas centralized.
- [x] Publish a minimal test build and verify the sandbox URL (desktop scaffold, not playable combat).

Exit criteria: A reproducible browser build loads on desktop and landscape mobile; configuration and code are separate; test workflow is documented.

## 2. Combat sandbox

- [ ] Implement Lyra/Halo, all nine regular Chapter 1 enemies, guard boar and Gaunt/Angel fixtures using approved numerical defaults; level 1–8 presets and configurable upgrades/resources.
- [ ] Implement round resolution, initiative, targeting, attacks, specials, damage/healing, statuses, difficulty, fleeing, victory/defeat, and XP according to approved design.
- [ ] Implement side-view layout (monsters left facing right; heroes right facing left), initially with placeholders if needed.
- [ ] Add deterministic mechanics tests, developer battle controls, seeded headless simulations (1,000 trials/scenario default), reports and reproducibility metadata; use the same production engine. See technical architecture for proposed acceptance criteria.
- [ ] Playtest and adjust working defaults where necessary; record changes.

Exit criteria: Repeatable battles can be completed, core rules pass tests, and balance parameters can be changed without rewriting the engine.

## 3. Exploration sandbox

- [x] Implement basic map rendering, movement, collision, transitions and NPC dialogue (PR #15; user confirmed all ten checks).
- [ ] Implement quest state and scripted interactions.
- [ ] Implement randomized step thresholds and deliberate non-fleeable visible scripted encounters, counters and combat transitions.
- [ ] Implement recovery, menu saving, manual slots/autosave, versioned JSON import/export and loading according to the current approved specifications.
- [ ] Test desktop and landscape mobile controls and state persistence.

Exit criteria: A small test map supports movement, dialogue, an encounter, a return to exploration and save/load.

## Woodland Trail milestone

- [x] Earlier Willowbrook preview functionally accepted on a provisional basis.
- [x] Implement the approved Willowbrook opening script, household and residents, Halo recruitment, Heartstone, optional tutorial and authorized woodland departure.
- [x] Add fullscreen controls, landscape layout and a browser-window fallback.
- [ ] Playtest the updated opening on physical phones/tablets and with a physical controller. Replace provisional NPC sprites and portraits separately.
- [x] Lower, Middle and Upper Woodland, optional boar clearing, blocked Chapter 2 spur, recovery spring, and safe Rocky Foothills.
- [x] Integrated party combat, persistent progress, recovery, saving and menu-driven input through the cave entrance.
- [ ] Replace provisional woodland NPCs and battle enemy sprites with approved production assets as available.
- [ ] Human playtest Upper Woodland attrition and tune both cave and woodland together against approximately 30 regular battles across woodland and cave before Gaunt.

## 4. Chapter 1 production assets and integration

Asset work can overlap with sandbox development once formats and requirements are established.

- [ ] Recover/prepare Lyra, Halo, Angel, required NPCs, monsters and Gaunt assets; verify transparency, scale, orientation and animation mappings.
- [ ] Create required environment tiles, UI elements and dialogue portraits; track asset provenance and runtime filenames.
- [ ] Integrate maps, dialogue, quests, recovery points, encounters, Gaunt battle and cleansing, Angel rescue, and chapter ending.
- [ ] Verify required story triggers, progression and saves across chapter transitions; create reference Chapter 1 completion save and migration regression tests.

Exit criteria: Chapter 1 is playable end-to-end from a new game without developer intervention or missing required assets.

## 5. Chapter 1 playtesting and release

- [ ] Test easy, normal and hard; validate pacing, recovery, difficulty, boss behavior and defeat/retry.
- [ ] Verify save/load, mobile/desktop, UI readability and quest completion.
- [ ] Conduct family playtesting; record bugs, feedback and tuning changes.
- [ ] Publish a stable Chapter 1 build with a version and known issues.

Exit criteria: A stable, accessible Chapter 1 build is ready for its intended players.

## 6. Subsequent chapters (deferred)

- [ ] Chapter 2: shrine and Gargle arc; Tibbons.
- [ ] Chapter 3: dog village, Silkena, Gargle encounters and combo.
- [ ] Chapter 4: forest guardian, Spruce and Gargle.
- [ ] Final chapter/encounter: resolve provisional phase design and final combo implementation.

Do not finalize these chapters prematurely. Reassess after Chapter 1 playtesting.

## Working workflow

1. Start each development session by reviewing this roadmap, the relevant design files, and current repository implementation.
2. Select the highest-priority actionable task; identify dependencies and actual blockers.
3. Use topic-specific ChatGPT project conversations for detailed creative or technical work. Save approved decisions to GitHub before treating them as implementation requirements.
4. After each meaningful session, update relevant design files and the decision log; update this roadmap when task status, next action, or priorities change.
5. Do not mark an implementation complete based on a conversation or a concept preview alone. Verify committed files and relevant tests or playable behavior.
6. Keep speculative story ideas and unresolved details out of approved specifications. Do not overwrite newer approved decisions with older ones.

## Canonical references

- [Chapter 1 — The First Ember](design/chapter-1.md)
- [Design index](design/README.md)
- [Unresolved decisions](design/unresolved-decisions.md)
- [Decision log](design/decision-log.md)
- [Technical architecture](design/technical-architecture.md)
- [Exploration and saving](design/exploration-and-saving.md)
- [Combat and progression](design/combat-and-progression.md)
- [Monsters, bestiary and encounters](design/monsters-and-bestiary.md)
- [Game and characters](design/game-and-characters.md)
- [Story and chapters](design/story-and-chapters.md)
- [Artwork and interface](design/artwork-and-interface.md)

## Verification note

Initial roadmap status reflects the current design documents and decision log reviewed on 2026-11-28. Production code, binary assets, deployment configuration and runtime behavior have not been comprehensively audited for this roadmap. Unchecked items may already have partial work in conversations or the repository; verify before duplicating work. Exploration review decisions consolidated 2026-11-28. Complete main tree audited 2026-11-29; only static landing page and Markdown present at audit. Pages configuration/live deployment not verified. Architecture approved; sandbox plan documented, not implemented.

## Foundation implementation in progress
Feature branch establishes shell, RNG, directory conventions and test workflow. No completion boxes changed pending execution and browser/Pages verification. Combat data and engine remain next work.

Verification: GitHub Actions run 46263032148 completed successfully, including npm test on Node 22, for commit fd558cfc. Browser, mobile and Pages verification remain outstanding; foundation not accepted yet.

## Deployment verification — 2026-11-29
User screenshot confirms Pages publishes main / (root). PR #1 merged after successful CI. User confirmed all five desktop smoke checks at https://iramler.github.io/paw-quest/sandbox/: load, placeholder rendering, sample generation, seed reset reproducibility, and return to landing page. Landscape mobile remains unverified; concrete gameplay data and state schemas remain outstanding. Proceed with Chapter 1 combat data and shared engine; no gameplay changes.

## Chapter 1 core implementation increment
Versioned JSON transcribes level 1–8 hero abilities, nine regular enemies, Gaunt/Angel, guard fixture, Radiant Blade and core balance coefficients. Pure calculations cover derived stats, cumulative XP/cap, damage, healing and upgrade magnitudes. XP state uses cumulative XP; critical rolls are per damage calculation (working technical default, multi-hit/area granularity remains to be reviewed). Full battle state, level-up resource restoration, upgrade acquisition, action legality, data validation, later unlocks and regional encounter groups remain outstanding. No balance changes. CI pending.

Core calculation CI run 46267090004 passed. Updated checkout and setup-node actions to current stable releases to address legacy Node runtime warning; game test runtime remains Node 22. Updated workflow verification pending.

## Basic combat vertical slice
Core PR #2 merged after updated CI passed. Basic one-hero/one-enemy attack-only engine and browser integration implemented on feature branch; immutable round snapshots, injected RNG, SPD initiative and random ties, KO cancellation, victory XP and level-up restoration. Placeholder visuals; restart resets progression intentionally. Multi-target, specials, combos, flee, boss scripts, persistence and mobile verification remain outstanding. CI and live smoke test pending.

### Basic combat verification — 2026-11-29
PR #3 merged after CI run 46267746160 passed. User confirmed all six live browser acceptance checks: initial Lyra and slime resources, attack round, victory XP and disabled Attack, restart, and deterministic seed replay. Basic one-on-one desktop slice accepted. Multi-combatant engine, specials, comprehensive validation and landscape mobile testing remain outstanding.

## Party combat increment
Added separate multi-combatant engine and configurable browser sandbox for Lyra/Halo, levels 1–8, up to six regular enemies, six hero specials, action validation, initiative, retargeting, healing and full XP. Legacy one-on-one module retained for regression tests pending consolidation. Enemy basic attacks only in this increment; bosses excluded. Dead healing target skips without MP cost and enemy retarget selects first living opponent (working defaults). CI and browser verification pending.

## Regular enemy specials increment
Party combat PR #4 passed CI run 46268457596 and all six user browser acceptance checks. Implemented weighted regular enemy AI, MP and target eligibility, Entangled one-opportunity restraint, temporary nonstacking stat modifiers and status display. Effective stats retain fractional precision until final damage rounding; weaker modifiers do not refresh stronger ones (working implementation defaults). CI and browser acceptance of enemy specials pending. Bosses, combos, flee and mobile verification remain outstanding.

## Defend command — approved 2026-11-29
All playable characters may Defend from level 1, at zero MP, without a target. Consumes the action opportunity at round start before speed-based actions, doubles effective DEF multiplicatively with temporary modifiers for the current round only, permits critical hits, can be repeated, and is blocked while Entangled. An already-entangled hero attempting Defend receives no stance and loses the next speed-ordered action opportunity; restraint applied after a successful stance persists to the next opportunity without canceling existing protection. No generic enemy Defend. Supersedes earlier no-Defend decision. Automated and browser verification pending.

## Combat browser review — 2026-11-29
User reported effects appear to work, with difficulty isolating all effects manually; checklist marked all 15. Provisionally accepted regular combat, enemy labels and Defend, supported by passing CI. Improved Entangled battle messages at user request; message regression CI pending. Mobile and quantitative balance verification remain outstanding.

## Difficulty, flee and permanent rewards increment
Implemented combat difficulty configuration (unchanged enemy stats/XP), party-wide flee probabilities, scripted prohibition, enemy-only failed escape rounds, successful escape cleanup and 1 HP KO revival. Corrected ordinary victory KO revival to match approved exploration rules. Added immutable permanent reward application and sandbox-only reward tester; restart resets sandbox rewards. Recovery/checkpoints and persistent reward acquisition remain exploration work. CI/browser acceptance pending. Entangled message PR #8 passed CI and merged.

## Gaunt and Radiant Blade increment
User confirmed all six difficulty/flee/reward browser checks. Implemented Gaunt encounter module, Angel Wibble, conditional forced healing, captive KO precedence, victory XP and purification unlock event; Radiant Blade joint action and sandbox pre/post purification controls. Working defaults: independent damage rolls per combo component, interruption consumes both opportunities but no MP, no automatic retarget to captive after Gaunt KO (battle ends immediately). Wibble and warning text provisional. Sandbox unlock flag is not persistent; exploration will own story persistence. CI and browser acceptance pending; numerical balance not yet validated.

### Radiant Blade browser regression
User observed false vine messages during Iron Beetle combo test. Fixed duplicate individual initiative entries during joint actions and added regression coverage for surviving enemies. No balance changes; browser retest pending.

### Historical level-up recovery — 2026-11-29 (Normal MP rule superseded 2026-11-30)
Approved: Easy fully restores HP/MP; Normal fully restores HP and adds only the increase in maximum MP; Hard adds only the increases in maximum HP/MP. Apply total growth across multiple levels, capped at new maxima. KO heroes leveling up revive under the same rules (Hard minimum 1 HP); KO heroes not leveling up revive at 1 HP after victory. Permanent upgrades unchanged; explicit story recovery remains independent. Supersedes universal full restoration. Manual Gaunt baseline: L6 +5 HP defeat round 14 (122 boss HP); L7 +5 HP victory round 14; L6 no upgrade victory round 16 and level 7. All four Angel heals used each time; Angel unharmed. No boss balance changes. Simulation and browser verification pending.

### Combat feedback and initial simulations
Radiant Blade browser checks all passed; scripted Angel defeat confirmed in log. Level-up recovery CI passed, manual verification deferred. Added combo healing/critical and scripted KO messages without mechanical changes. Initial seeded CLI uses production engine, three heuristic policies, boss levels 5–8 with/without +5 HP, and sample regular encounters. Default 1000 trials per scenario, JSON output, 100-round timeout, ending resources include victory recovery. Policies are technical working defaults, not optimal play; no flee policy, encounter-chain resource depletion, pre-reward KO/resource metrics or full regional sampling yet. CI and numerical results pending; no balance changes.

### Radiant Blade MP cost revision
Approved working default: 3 MP per participant (supersedes 2 each). Rationale: cost sharing with Halo's larger MP pool while limiting repeated use and preserving independent actions. Damage, healing, unlock and action consumption unchanged. Post-purification encounter-chain balance remains to be tested; Gaunt unchanged.


### Gaunt balance — 2026-11-29
Historical level-6 benchmark. User approved 17.5% max HP per forced heal (then 88 HP), superseding 20%; all other mechanics unchanged. Working default pending human playtesting. Normal fully restored level 6 with mandatory +5 HP: specials 45.5%, coordinated 62.6% wins; level 7: 99.3%, 98.3%. At 75% MP and full HP coordinated wins 11.8% and 96.9%, respectively. 1,000 trials per configuration, seeded heuristic policies, not optimal play. Level 5 victory not expected; level 6 challenging, level 7 forgiving. Early NPC should explain penalty-free defeat and suggest gaining experience; exact placement/dialogue pending. Full dungeon pacing and human playtests remain open.

## Exploration acceptance and Willowbrook layout
PR #15 merged after CI run 46322050520 passed. User confirmed all ten browser checklist items, including touch controls; exact device/orientation not separately recorded. Willowbrook preview adds 40 × 32 geometry and two interiors, pending CI and browser layout acceptance. No story progression yet.

## Willowbrook artwork increment
PR #17 passed CI and merged; map now 48 × 32 with isolated western bank. Southward expansion remains possible. Initial procedural woodland pixel artwork and interior floor/wall rendering on feature branch; no collision changes. Concept reference not a runtime tileset. Character sprites, furniture, visual acceptance and quest scripting outstanding.

## Willowbrook opening slice
Painterly exterior and furnished interiors, new game and difficulty, the mentor quest and Halo recruitment, home recovery, quest journal, and versioned saves are implemented for the village. The eastern trail opens as the endpoint of this build. Chapter-wide asset production, woodland recovery and encounters, and end-to-end chapter verification remain open.

## Chapter 1 pacing revision — 2026-11-30

- [x] Implement the approved 30-battle target defaults, including 50% longer mean woodland intervals, 50% more regular enemy XP and Normal level-up MP recovery.
- [x] Verify the revised data, multi-level and KO recovery, and preservation of earned XP in an existing save.
- [x] Compare the previous and revised production builds on paired seeded woodland routes. Normal direct averages 20.08 woodland battles at level 3.77 on reaching the cave entrance.
- [ ] Confirm arrival levels and resources in human playtesting. Calibrate the remaining cave encounters and test level-5 MP at Gaunt during cave integration.

## Level-5 Gaunt playtest revision

- [x] Move Power Slash and Healing Wave to level 5 and benchmark the revised boss profile.
- [ ] Verify the level-5 experience after cave traversal and the pre-Gaunt spring. Calibrate encounter counts and the chapter completion distribution in the connected cave.
