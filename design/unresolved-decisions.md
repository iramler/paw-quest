# Unresolved decisions and verification backlog

As of 2026-11-28, combat conversation mechanical proposals are approved as v1.0 working specifications, subject to playtesting. Later explicit project decisions take precedence. Missing values are not supplied by blanket approval.

| Area | Status | Needed |
|---|---|---|
| Characters | Chapter 1 resolved | Later chapter recruitment level targets deferred |
| Combat edge cases | Implementation detail | Combo interruption on KO, critical roll granularity, direct damage reduction ordering/minimum damage |
| Fleeing | Resolved | Only randomized encounters; successful flee revives KO at 1 HP; no visible retrigger issue |
| Monsters | Chapter 1 numerical defaults approved | Concrete weighted encounter tables and step thresholds belong to map integration; Gaunt bestiary description and dialogue deferred. Final tuning after simulation. |
| Encounter triggers | Resolved | Random step thresholds plus deliberate non-fleeable visible scripted encounters; exact rates/weights deferred |
| Bestiary | Core resolved | Exact UI and undiscovered entry presentation; save schema implementation |
| Chapter 1 | Narrative/concept recovered; content needed | Exact tile grids, trail geometry, dialogue scripts, NPC species where provisional, slime name discovery, item names, chapter transition presentation; see [Chapter 1](chapter-1.md) |
| Chapter 2 | Provisional / open | Town elder and Tibbons employment; village introduction and Gargle's researcher/helper role; shrine revelations and special unlocks; timing and nature of Gargle's experiments, link to animal behavior, boss form, defeat and transition; maps and scripts |
| Chapter 3 | Open story and encounter details | One or both of Silkena's parents as former companions; Leah parental restriction and cameo details; dog village customs; Gargle2/Gargle3 combat requirements, fleeing actor and transition; true boss identity, reformation, combo choreography, maps and quest progression |
| Chapter 4 | Contradiction | “First fight against Gargle” vs. earlier chapter fights; intended form/chronology and exact boss placement |
| Chapter 4 | Open story and encounter details | Forest maps, quest progression, enemies, Spruce's knowledge of corruption, boss stats and abilities, recruitment level, Gargle transformation script; Flora introduction not approved here |
| Final boss | Provisional scratchpad concept | Two-phase merged/split sequence with toad defeat gated by all other forms is recorded; confirm final adoption, individual forms, damage immunity vs. 1 HP floor, shared battle counter, exact Paw of Unity unlock | 
| Alice | Open character and artwork details | Quest/chapter placement, game installment, story and gameplay role, personality, final concept approval and production assets |
| Recovery | Resolved for Chapter 1 | Later Hard exceptions, glow artwork and exact dialogue deferred |
| Saving | Approved requirements; implementation pending | Versioned JSON schema, migration tests, reference completion save |
| UI | Core, controls and menu approved | 16:9 landscape, virtual D-pad, keyboard/mouse, minimalist HUD, hidden initiative, toggleable numberless enemy HP bars, narration/numbers, adjustable speed, quest journal and portraits recovered. Action bindings and nine-entry menu approved in artwork-and-interface.md; exact geometry, submenu layout and visual polish deferred. No identified UI design blocker. |
| Artwork | Recovery needed | Source asset retrieval/verification, final dimensions, portrait expressions, animation frames and specials; extraction, alpha cleanup, orientation, alignment, manifest, binary upload and engine verification; Angel/Halo final assets and Angel battle placement (targetability approved); purification effects |
| Architecture | Core approach approved; implementation pending | Verify Pages configuration; establish actual file hierarchy, map data model, state/save schema and tests during development |
| Balance | Deferred to playtesting | Stat growth, damage, specials, targeting weights, enemy multipliers, BR reference profile and bands, XP pacing, simulation and actual playtest validation |

## Resolved in combat conversation

Character ratings and roles, Spruce HP bonus, 37 specials and costs, three combos, damage and healing rules, buff/debuff duration, initiative and targeting defaults, level cap and XP formulas, encounter model and archetypes, classification multipliers, saving slots/autosave, defeat and post-battle revival defaults (updated by exploration review), BR and simulation approach. See [combat](combat-and-progression.md), [characters](game-and-characters.md), and [saving](exploration-and-saving.md).

## Resolved in Monsters & Bestiary conversation

Nine regular Chapter 1 enemies plus Gaunt; six later corruption variants; approved descriptions, origins, roles and named specials; XP-only monster rewards, full XP including KO, first-defeat bestiary unlock, fixed stats, weighted mixed groups, six-enemy cap, overlapping habitats, difficulty-based rarity, no ambushes, exact difficulty flee rules. See [monster design](monsters-and-bestiary.md). Higher-tier mechanics, numerical enemy definitions and exact regional tables remain provisional or deferred. No need to reopen roster; Chapter 1 numerical definitions were subsequently approved in combat balancing below.

## Resolved in monster artwork conversation

15 approved concept designs across seven families (including both Gaunt states); green/amber only, single slime master with palette swaps; three corruption names and visual progression; Cave Beetle crystals; side-view orientation (monsters left/right-facing, heroes right/left-facing); Angel visible in Gaunt battle, Halo palette-swap approach, final assets deferred. Chapter 1 monster concept design complete, not production complete. Proposed 256 × 256 / 512 × 512 canvases and asset paths are not final requirements.

## Resolved in Chapter 2 scratchpad

Whiskerpaw's dual assignment; Lyra and Halo's new woodland route with comically easy returning enemies; Tibbons as treasure hunter and link to the main region; Angel Slime Shrine first, Gargle boss arc second; contrast between understanding innate powers and seeking powers not naturally possessed; no forest guardian. Village meeting and detailed motivation/experiment scripts remain provisional. No new numerical specifications.

## Resolved in Chapter 3 scratchpad

Silkena introduction and family connection; innocent preteen Aang–Katara-inspired chemistry with Tibbons; canine village humor; Leah cameo and relative age; no Flora; Gargle2 early and Gargle3 late; separate true boss following fleeing sequence; normal victory, reformation, Tibbons's near-failed rescue and Silkena's scripted combo intervention unlocking Silken Ambush. No new numerical mechanics; existing combo values retained.

## Resolved in Chapter 4 scratchpad

Forest guardian chapter; Corrupted Spruce as mid-chapter boss, followed by immediate recruitment after cleansing; Gargle defeated and driven by jealousy to willingly embrace full corruption; stop corruption without revealing its true nature (Dark Lord reserved for Paw Quest 2). No new numerical specifications. Encounter chronology remains unresolved.

## Resolved in Chapter 1 conversation

Ordered opening gates, Halo recruitment, three permanent minor rewards, Gaunt motivation/single-phase abilities and scripted Radiant Blade purification, safe cave and escort return, Angel cottage, mentor ending; Willowbrook 40 × 32 working size, expansion, brook exits, interiors, bush cue, camera/movement/followers/NPC/door rules. See [Chapter 1](chapter-1.md). Encounter trigger conflict resolved; initial enemy/Gaunt data needed for complete combat content, not for sandbox with labeled test values. Exact maps and scripts needed for chapter integration, final tuning and art polish can wait. Historical recovery status only: superseded by the approved Chapter 1 combat balancing decisions below.

## Implementation guardrail

Approved working defaults may be implemented and adjusted after playtesting. Minor unspecified edge cases may use sensible explicitly documented defaults without another design discussion; do not represent them as recovered historical decisions. Preserve newer difficulty and story decisions. Do not invent missing historical values.

## Evidence limitations

Some historical messages are represented only by letter replies without matching option text. This register is not exhaustive; exact missing values require additional evidence or a new decision.

## Resolved in exploration review (2026-11-28)
Random step encounters supersede visible ordinary contact; deliberate non-fleeable scripted encounters, tutorial NPC, zone boundaries, counter persistence/reset, successful flee revival; difficulty selection/change, home checkpoint, Normal recovery rounding/consumption/glow, no Hard Chapter 1 springs, defeat reset, travel Specials taught at Chapter 2 opening, menu-only saving, stable autosave, portable versioned snapshots, incremental releases and configurable caps/XP cutoff. See exploration-and-saving.md and Chapter 1. No remaining identified exploration design blockers; exact content, UI and technical schema remain implementation work.

## Resolved in Chapter 1 combat balancing (2026-11-28)
Historical milestones, superseded by the level-5 revision: Gaunt 6–7 (level 6 Normal reference, neither optional upgrade required), completion 7–8; Halo recruitment level 1 target. No mandatory level gates or grinding on Normal. At that decision stage XP and pacing were open; subsequently resolved in Decision 6 below. See chapter-1.md.

Permanent upgrade magnitudes and application rules resolved in Decision 2B: HP 5/10/20, MP 2/4/8, ATK 2/4/8, DEF 4/8/16, SPD 2/4/8. See game-and-characters.md.

Decision 3A resolved: nine regular enemy levels and Disruptor ratings 6/6/5/6/4 (HP/MP/ATK/DEF/SPD) approved working defaults. Individual regular stats subsequently approved in Decision 3; XP remains open.

Decision 3 resolved: Lyra ratings 7/7/8/7/8 and exact nine regular enemy stat profiles approved; see character and monster documents. XP and Gaunt remain open; regular specials subsequently resolved in Decision 4.

Decision 4 resolved: regular specials and AI weights, shared Entangled status. Silkena-specific web interactions and later boss vulnerability deferred; Gaunt parameters and XP remain open.

## Narrative scratchpad — Guiding Light and party defeat (2026-11-28)

Provisional story concept raised by user: ordinary total-party knockouts may feature a mysterious benevolent, goddess-like guiding light connected to Angel Slimes, encouraging the heroes to rise again. Repeated ordinary defeat sequences could foreshadow a later intentionally unwinnable scripted battle whose defeat triggers a distinctive narrative event involving the same presence. Preserve existing checkpoint/recovery mechanics for ordinary defeats. Possible Chapter 2 shrine connection, exact identity, dialogue, visual treatment, frequency and later scripted payoff are not approved. Ensure eventual story is understandable even to players who never suffer an ordinary defeat (recommended constraint). Do not force a Chapter 1 defeat or change Gaunt balance to expose this concept. Defer detailed development to later narrative design; not a prototype blocker.

## Decision 5 resolved — Gaunt (2026-11-28)

Historical working defaults (2026-11-28, stat line superseded): Gaunt L6 HP/MP/ATK/DEF/SPD 500/30/60/50/35, 600 XP per participating hero, all difficulties. Angel is a targetable nonhostile enemy-side combatant, L3 50/12/5/20/10, zero XP, critical-hit immune (reusable property default false). Enemy-side AoE includes Angel. Wibble costs 0 MP and has no mechanical effect; dialogue reflects remaining MP proportion, from nervous to exhausted (exact text adjustable). Gaunt basic targets a uniform conscious hero; Wing Buffet is 1× physical damage to all conscious heroes, 4 Gaunt MP, no secondary effect. Forced healing restores 17.5% of Gaunt max HP (88, rounded upward), consumes his turn and 3 Angel MP, no Gaunt MP or hardcoded use cap; four uses at initial MP, consecutive uses allowed, Angel's own turn unaffected. At action time: above 50% HP basic/Buffet 80/20; at or below 50% with sufficient Angel MP heal 100%; otherwise basic/Buffet 20/80. Insufficient Buffet MP defaults to basic. Victory requires Gaunt KO and Angel conscious. Angel KO interrupts pending actions and takes priority over simultaneous Gaunt KO; scripted unavoidable enraged Wing Buffet knocks out both heroes, normal defeat/checkpoint recovery and encounter reset. Not a playable second phase. No fleeing. Numerical balance pending simulation/playtesting; opening warning and exact dialogue pending.
Remaining implementation detail: safe single-target retarget behavior when only Angel remains or a queued target becomes invalid; do not silently assume an exception to shared targeting rules. Bestiary text and exact dialogue deferred. Regular enemy/quest XP and regional composition targets subsequently resolved in Decision 6; concrete tables and step thresholds remain implementation work.

Historical Decision 6A–F (XP and battle-count values superseded 2026-11-30): fixed regular XP (6 × level baseline), ordinary guard boar 24 XP, no Chapter 1 quest XP, regional group sizes and species marginal targets, approximately 45 regular battles before Gaunt on Normal. See monsters-and-bestiary.md. Exact predefined groups and step thresholds pending map implementation and calibration.

## Implementation readiness review — 2026-11-29
No major gameplay design blocker for technical foundation. Architecture choice subsequently approved: vanilla JavaScript ES modules, HTML/CSS and Canvas 2D, shared Node tests and simulations. No major design blocker to foundation. Before Gaunt sandbox acceptance, explicitly settle automatic retargeting when a queued hostile target is KO and Angel remains; do not silently redirect attacks to the nonhostile captive. Other edge cases (combo KO interruption, critical granularity, modifier rounding and damage reduction) can be documented as implementation defaults with deterministic tests; elevate only if they materially alter approved mechanics. Concrete regional tables, map grids, quest scripts, production art, save migrations and final balance belong to later milestones. Current main tree contains static index.html and Markdown only; no runtime engine/assets/tests/workflow files. Pages settings not accessible through connector; verify publishing source and live site during foundation.

## Foundation verification outstanding
Confirm Pages source and live sandbox URL; execute CI and desktop/landscape mobile smoke tests. Define concrete data validation, combat state and save schema in their implementation milestones. No new gameplay blocker introduced.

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

## Future shared status effects — 2026-11-29
User identified Mute (blocks spells), Paralyze (blocks all actions), and possible Sleep (like Paralyze, but ends when hit). Mute and Paralyze are future design directions; Sleep is provisional. No Chapter 1 implementation or enemy assignment authorized. Durations, application chances, immunities, removal rules, stacking, interaction with party-wide fleeing and combos, and exact spell classification remain unresolved. For Sleep, clarify whether any hit or only damaging hits wake the target. Extend action metadata to distinguish spells from other nonphysical actions when needed; do not infer that all nonphysical abilities are spells. Existing Entangled rules unchanged.

## Difficulty, flee and permanent rewards increment
Implemented combat difficulty configuration (unchanged enemy stats/XP), party-wide flee probabilities, scripted prohibition, enemy-only failed escape rounds, successful escape cleanup and 1 HP KO revival. Corrected ordinary victory KO revival to match approved exploration rules. Added immutable permanent reward application and sandbox-only reward tester; restart resets sandbox rewards. Recovery/checkpoints and persistent reward acquisition remain exploration work. CI/browser acceptance pending. Entangled message PR #8 passed CI and merged.

## Gaunt and Radiant Blade increment
User confirmed all six difficulty/flee/reward browser checks. Implemented Gaunt encounter module, Angel Wibble, conditional forced healing, captive KO precedence, victory XP and purification unlock event; Radiant Blade joint action and sandbox pre/post purification controls. Working defaults: independent damage rolls per combo component, interruption consumes both opportunities but no MP, no automatic retarget to captive after Gaunt KO (battle ends immediately). Wibble and warning text provisional. Sandbox unlock flag is not persistent; exploration will own story persistence. CI and browser acceptance pending; numerical balance not yet validated.

### Historical level-up recovery — 2026-11-29 (Normal MP rule superseded 2026-11-30)
Approved: Easy fully restores HP/MP; Normal fully restores HP and adds only the increase in maximum MP; Hard adds only the increases in maximum HP/MP. Apply total growth across multiple levels, capped at new maxima. KO heroes leveling up revive under the same rules (Hard minimum 1 HP); KO heroes not leveling up revive at 1 HP after victory. Permanent upgrades unchanged; explicit story recovery remains independent. Supersedes universal full restoration. Manual Gaunt baseline: L6 +5 HP defeat round 14 (122 boss HP); L7 +5 HP victory round 14; L6 no upgrade victory round 16 and level 7. All four Angel heals used each time; Angel unharmed. No boss balance changes. Simulation and browser verification pending.

### Combat feedback and initial simulations
Radiant Blade browser checks all passed; scripted Angel defeat confirmed in log. Level-up recovery CI passed, manual verification deferred. Added combo healing/critical and scripted KO messages without mechanical changes. Initial seeded CLI uses production engine, three heuristic policies, boss levels 5–8 with/without +5 HP, and sample regular encounters. Default 1000 trials per scenario, JSON output, 100-round timeout, ending resources include victory recovery. Policies are technical working defaults, not optimal play; no flee policy, encounter-chain resource depletion, pre-reward KO/resource metrics or full regional sampling yet. CI and numerical results pending; no balance changes.

### Radiant Blade MP cost revision
Approved working default: 3 MP per participant (supersedes 2 each). Rationale: cost sharing with Halo's larger MP pool while limiting repeated use and preserving independent actions. Damage, healing, unlock and action consumption unchanged. Post-purification encounter-chain balance remains to be tested; Gaunt unchanged.


### Gaunt balance — 2026-11-29
Historical level-6 benchmark. User approved 17.5% max HP per forced heal (then 88 HP), superseding 20%; all other mechanics unchanged. Working default pending human playtesting. Normal fully restored level 6 with mandatory +5 HP: specials 45.5%, coordinated 62.6% wins; level 7: 99.3%, 98.3%. At 75% MP and full HP coordinated wins 11.8% and 96.9%, respectively. 1,000 trials per configuration, seeded heuristic policies, not optimal play. Level 5 victory not expected; level 6 challenging, level 7 forgiving. Early NPC should explain penalty-free defeat and suggest gaining experience; exact placement/dialogue pending. Full dungeon pacing and human playtests remain open.

### Willowbrook opening implementation
Lyra names Halo in the implemented [approved opening](dialogue/chapter-1.md). Angel’s naming remains open with the cave dialogue. Final Willowbrook NPC sprites, portraits, bespoke gestures and post-chapter dialogue remain open. Physical phone/tablet fullscreen, orientation locking, browser chrome and physical-controller behavior remain playtest items.

### After Woodland Trail integration

Woodland encounter groups, checkpoints, save persistence and entrance-to-entrance progression are implemented. Human playtests still need to validate Upper Woodland attrition, the optional boar’s recommended level, and the combined cave-plus-woodland target. Willowbrook NPC refresh and approved replacements for provisional trail NPC/enemy art remain open. Cave mapping, outer/deeper encounter integration, pre-Gaunt spring, Angel rescue and post-Gaunt save migration remain Chapter 1 work.

### After the Chapter 1 pacing revision

Working defaults are implemented: roughly 30 combined pre-Gaunt battles, 50% longer woodland intervals, 50% more regular XP, and Normal MP recovery at each new level. The cave layout, encounter thresholds and actual starting resources at Gaunt still require integrated testing. Check whether direct Normal players arrive at the cave at level 3 too often and whether increased MP availability translates into more varied human play.

### Level-5 Gaunt follow-up

The level-5 Specials and Gaunt profile are implemented. Cave traversal still needs to establish arrival HP/MP and levels with the spring and optional treasure. Confirm whether the combined 30-battle starting target overlevels direct routes; a 7–9 battle cave trial is proposed only if playtesting shows that issue. Benchmark policies won no level-4 attempts, so verify that challenge tier in human play.
