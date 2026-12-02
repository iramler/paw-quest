# Technical architecture

## Established project decisions

- Repository: iramler/paw-quest.
- GitHub Pages is the intended distribution mechanism; repository public visibility was explicitly accepted on 2026-11-28.
- Build the game incrementally, beginning with Chapter 1 / The First Ember.
- Browser delivery is consistent with the HTML animation previews already tested. Production technology and file structure are not established by this alone.
- Support landscape phone play and keyboard/mouse input.

## Editorial decisions for documentation

- Design documentation lives under design/, separate from playable files.
- Documentation uses plain Markdown, relative links, and a separate unresolved-decisions register.
- No source code, deployment configuration, or artwork is created as part of the design consolidation.

## Approved design principles and working implementation plan

Separate configurable data from engine logic; centralize damage, progression and balance parameters. Save progression (level/XP and permanent boosts) rather than permanently storing derived maximum stats. Developer testing mode and automated Monte Carlo battle simulation using the production combat engine; generate encounter balancing reports when global formulas or skills change.

Illustrative, not mandated file layout: data/characters.json, skills.json, combos.json, enemies.json, balance.json, encounters.json; engine/combat.js, progression.js, exploration.js, save.js. Actual repository structure and engine choice still require verification.

## Monster asset organization — proposed, not mandated

Separate original concept artwork from runtime sprites. Suggested paths: artwork/monsters/ for originals; docs/assets/monsters/ for runtime PNGs if Pages serves docs/; tools/recolor_monsters.py for palette generation. Existing design/artwork-and-interface.md is the documentation location; no separate monster_artwork.md is required. Proposed snake_case runtime names: slime_green.png, slime_amber.png, bramble_branch.png, cave_beetle.png, {squirrel,boar,bird}_{shadow_touched,corrupted,shadowbound}.png, gaunt_corrupted.png, gaunt_cleansed.png. Asset manifest, binary upload workflow and actual Pages source remain to be verified. No binary upload performed in this consolidation.

## Unresolved

Confirm the actual Pages publishing source, engine/library or vanilla JavaScript choice, source and asset layout, map data representation, state and save schema, test implementation, and release/versioning conventions. Do not invent these technical choices.

## Approved technical architecture — 2026-11-29
Audit of complete main tree: root index.html is static preview 0.0.1, README.md, ROADMAP.md and design Markdown; no runtime assets, engine, test suite, package manifest or committed Actions workflows. Pages settings endpoint inaccessible; verify actual source and live deployment during foundation. Approved vanilla JavaScript ES modules, HTML/CSS accessible controls and Canvas 2D for exploration (DOM/CSS or canvas battle sprites with DOM commands); no backend, framework or bundler required initially. Node built-in test runner and CLI simulations share pure combat/progression modules with browser; inject seeded RNG and separate event output from presentation timing. Static relative paths under existing root publishing layout if verified; preserve landing page and expose sandbox separately. Proposed directories src/engine, src/ui, src/data, assets, tests, tools, sandbox; adapt after source verification. Versioned state contracts; stable IDs, validated data and derived stats. Feature branches/PRs for coherent changes, tests before merge, main remains playable; CI and Pages verification in foundation. Architecture approved by the user (Option A); directory names and deployment details remain adjustable implementation choices. This is not evidence of implemented code.

### First combat sandbox — implementation acceptance criteria (working plan)
- Lyra/Halo levels 1–8 presets, upgrades and HP/MP controls, all nine regular enemies, guard boar and Gaunt/Angel fixtures, configurable groups up to engine cap six, difficulty selector and pre/post Radiant Blade unlock fixtures. No later chapter content required.
- All Chapter 1 legal attacks/specials/combos, round queue, speed/ties, MP, damage/crit/healing, status/AI, flee, KO/victory/XP/level-ups; exact approved data overrides archetype generation. Gaunt action-time AI, Angel MP-funded healing, immunity, Wibble, simultaneous KO failure priority and no flee; event result for purification, unlock and checkpoint defeat without requiring full exploration.
- Side-view placeholders, keyboard/mouse/touch, commands/targets/cancel, narration/numbers, adjustable speed and enemy HP-bar toggle; clear warning about Angel; developer-only numeric diagnostics separated from player HUD.
- Deterministic unit/integration tests for formulas, action legality, status timing, target invalidation, XP, cap, revival, fleeing and boss outcomes; no balance tuning required to pass mechanics tests.
- Seeded headless simulation using the exact production engine, configurable fixtures and policies (basic, reasonable specials, coordinated/captive-safe); default 1,000 trials per scenario, report seed/config/version, win/loss/flee, rounds, KO, HP/MP usage, XP, Angel survival and Gaunt healing counts. Report BR/EDR only with documented reference profile; do not use as substitute for simulations. Separate mechanics acceptance from balance targets. No full maps, production art, later chapters or production save migration required.
- Browser smoke test on desktop and real landscape mobile before marking playable. Preserve stable landing page until sandbox verified; no production release implied.

The user explicitly selected Option A: vanilla JavaScript, HTML, CSS and Canvas 2D, no full game framework initially. Shared headless engine, Node tests and seeded simulations are the development direction. Remaining implementation details and the sandbox checklist are working plans, not new gameplay decisions. Start in a dedicated Technical Foundation & Game Implementation conversation.

## Foundation implementation defaults
Node 22+, native ES modules, root-relative directory organization (relative URL references), sandbox/index.html, src/engine, src/ui, src/data, assets, tests and tools. JSON schemaVersion and stable snake_case IDs; engine receives validated data and injected Mulberry32 RNG (uint32 seed). No gameplay values introduced. Native HTML controls and placeholder Canvas. Save schema and combat state contract remain pending. CI and browser/Pages verification required before acceptance.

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

## Future shared status effects — 2026-11-29
User identified Mute (blocks spells), Paralyze (blocks all actions), and possible Sleep (like Paralyze, but ends when hit). Mute and Paralyze are future design directions; Sleep is provisional. No Chapter 1 implementation or enemy assignment authorized. Durations, application chances, immunities, removal rules, stacking, interaction with party-wide fleeing and combos, and exact spell classification remain unresolved. For Sleep, clarify whether any hit or only damaging hits wake the target. Extend action metadata to distinguish spells from other nonphysical actions when needed; do not infer that all nonphysical abilities are spells. Existing Entangled rules unchanged.

## Difficulty, flee and permanent rewards increment
Implemented combat difficulty configuration (unchanged enemy stats/XP), party-wide flee probabilities, scripted prohibition, enemy-only failed escape rounds, successful escape cleanup and 1 HP KO revival. Corrected ordinary victory KO revival to match approved exploration rules. Added immutable permanent reward application and sandbox-only reward tester; restart resets sandbox rewards. Recovery/checkpoints and persistent reward acquisition remain exploration work. CI/browser acceptance pending. Entangled message PR #8 passed CI and merged.

## Gaunt and Radiant Blade increment
User confirmed all six difficulty/flee/reward browser checks. Implemented Gaunt encounter module, Angel Wibble, conditional forced healing, captive KO precedence, victory XP and purification unlock event; Radiant Blade joint action and sandbox pre/post purification controls. Working defaults: independent damage rolls per combo component, interruption consumes both opportunities but no MP, no automatic retarget to captive after Gaunt KO (battle ends immediately). Wibble and warning text provisional. Sandbox unlock flag is not persistent; exploration will own story persistence. CI and browser acceptance pending; numerical balance not yet validated.

### Difficulty-dependent level-up recovery — 2026-11-29
Approved: Easy fully restores HP/MP; Normal fully restores HP and adds only the increase in maximum MP; Hard adds only the increases in maximum HP/MP. Apply total growth across multiple levels, capped at new maxima. KO heroes leveling up revive under the same rules (Hard minimum 1 HP); KO heroes not leveling up revive at 1 HP after victory. Permanent upgrades unchanged; explicit story recovery remains independent. Supersedes universal full restoration. Manual Gaunt baseline: L6 +5 HP defeat round 14 (122 boss HP); L7 +5 HP victory round 14; L6 no upgrade victory round 16 and level 7. All four Angel heals used each time; Angel unharmed. No boss balance changes. Simulation and browser verification pending.

### Combat feedback and initial simulations
Radiant Blade browser checks all passed; scripted Angel defeat confirmed in log. Level-up recovery CI passed, manual verification deferred. Added combo healing/critical and scripted KO messages without mechanical changes. Initial seeded CLI uses production engine, three heuristic policies, boss levels 5–8 with/without +5 HP, and sample regular encounters. Default 1000 trials per scenario, JSON output, 100-round timeout, ending resources include victory recovery. Policies are technical working defaults, not optimal play; no flee policy, encounter-chain resource depletion, pre-reward KO/resource metrics or full regional sampling yet. CI and numerical results pending; no balance changes.

### Woodland vertical slice

Chapter 1 exploration uses the existing exploration screen and production party combat engine. The trail data declares paths, collision, interactables, doorway links and weighted encounter groups. Battle state is transient. The round engine accepts persistent HP and MP and returns progression to exploration on victory, flight or defeat. The combat screen has focusable command and target buttons with gamepad, keyboard and pointer input. Bestiary data is persisted per species and updated on return to exploration. The independent sandboxes remain outside the play route.


### Willowbrook scripted opening

Approved lines and visual cue IDs live in `src/data/willowbrook-dialogue.js`. The Willowbrook engine advances pages and validated choice indices, applies story effects and gates travel. The UI renders the current page and visual cue, routes keyboard, pointer, touch and standard gamepad input through the same engine and saves between completed scenes. The fullscreen controller uses browser fullscreen and orientation events with a viewport CSS fallback. The battle model and encounter data use the existing implementation.

## Current interface integration boundary

The [battle interface specification](battle-interface.md) supersedes historical presentation proposals. Current production boundaries are Lyra/Halo combat, six possible enemies, per-action playback snapshots, exploration save version 1, settings persisted locally, approved audio infrastructure and a separate visual comparison renderer. Future battle UI should reuse the production engine, with explicit queue confirmation and revision, scalable presentation and action-time feedback. Keep five-member and long Special list cases exercisable with fixtures. Verify save compatibility when adding shared progression presentation and persistent battle preferences.
