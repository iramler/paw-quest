# Decision log and source index

Consolidation date: 2026-11-28. Sources are project conversation titles/dates as surfaced in project context; original full message transcripts were not available in the visible excerpts. This is a source index, not a verbatim transcript.

| Conversation | Date | Main decisions recorded |
|---|---|---|
| Discuss Exploration Mechanics | 2026-11-26 | Stat boost items, travel specials, difficulty recovery, zone reset, home save object |
| UI Design Choice | 2026-11-26 | Landscape, phone and keyboard/mouse, battle-order thinking; other option text missing |
| Build Angel Rescue Chapter | 2026-11-26 | Gaunt heal and Wing Buffet, preboss recovery, ending, bush and brook |
| Story Scratchpad Setup | 2026-11-26 | Provisional split final boss; Alice concept |
| Monsters & Bestiary | 2026-11-27 | No spiders, cave beetles, corruption tiers, random encounters, difficulty fleeing |
| Monster artwork guidelines | 2026-11-27 | Green/amber, palette swaps, crystals, side view, bird and Gaunt artwork |
| Chapter 2 Scratchpad | 2026-11-27 | Shrine first, Gargle second, Tibbons, no forest guardian |
| Chapter 3 Brainstorming | 2026-11-27 | Dog village, Leah, Gargle3, reformed boss and scripted combo |
| Chapter 4 Scratchpad | 2026-11-27 | Spruce recruitment, Gargle jealousy, concealed Dark Lord |
| Character Artwork Development | 2026-11-27 | Left-only dialogue, Halo four directions, preview acceptance, shared Heal |
| Set Up GitHub | 2026-11-28 | Repository connection and Pages direction |
| Consolidation request | 2026-11-28 | Separate unresolved decisions, no invented details, public repository approved |

## Combat and character progression consolidation — 2026-11-28

Source: current combat/character mechanics conversation, recovered decision summary, detailed decision review and explicit blanket approval of outstanding mechanical proposals as v1.0 working specifications pending playtesting.

- Approved: five character rating profiles and Spruce 1.5× HP; 37 individual specials, Radiant Blade, Silken Ambush, Paw of Unity; damage, healing, buffs, initiative, targeting, XP and level cap.
- Approved working defaults: linear stat growth including MP coefficient 0.25; enemy archetypes and classification multipliers; hybrid visible/scripted encounters; save slots/autosave, defeat and post-victory revival; BR and Monte Carlo balancing. Numerical calibration remains unvalidated.
- Approved design principle: configurable data separate from engine; automated testing and incremental Chapter 1 prototype.
- Later explicit decisions preserved: Gargle naming, side-view battles, difficulty recovery/flee, permanent stat-boost items, chapter-specific combo and recruitment events.
- Missing specifics (not invented): Normal flee rule (subsequently recovered in Monsters & Bestiary consolidation), higher corruption tiers (subsequently recovered in artwork consolidation below), exact edge-case rules, item boost values, individual enemy data, final phase and unlock scripts. See unresolved register.
- Story constraints: Gargle final boss, Paw of Unity intended to secure victory, benefactor reserved for sequel; split-form details remain provisional.

## Monsters & Bestiary consolidation — 2026-11-28

Source: full visible Monsters & Bestiary conversation, including explicit choices and subsequent corrections.

- Recovered nine regular Chapter 1 enemies across six families, plus Gaunt; six future tier variants, descriptions, roles and named specials. Internal levels 1/3 slimes, 2 squirrel, 2/4 brambles, 4 boar, 3/5 beetles, 3 songbird are provisional balance inputs, not final stats.
- Approved XP-only monster rewards, full encounter XP per participating member including KO, first-defeat full bestiary unlock and persistent counts, no elemental damage or species-group targeting, no regular Chapter 1 healing enemies.
- Approved weighted mixed groups from beginning, maximum six, overlapping habitats, difficulty-based rarity, fixed stats with story-dependent tables, random early AI and progressively conditional later AI. No ambushes/preemptive attacks.
- Exact fleeing: Easy 100%; Normal 75%, 90%, 100%; Hard 75% each. Party-wide, no stat dependence, failed attempt forfeits round, no XP on escape.
- Recovered randomized step threshold and same-zone persistence; conflicts with existing visible-contact/no-invisible baseline. Preserve both with explicit integration question; no trigger change authorized here. Later artwork retained, including bird and beetle visual revisions. Archetype label mappings editorial; no new numeric ratings invented.
- Individual stats/XP, special parameters, regional weights/rates, Gaunt script and production assets remain open. See [monster design](monsters-and-bestiary.md).

## Monster artwork consolidation — 2026-11-28

Source: Monster artwork guidelines conversation, 2026-11-27–28, full visible approval sequence and concept previews reviewed in this consolidation.

- Approved: green/amber only (no blue), single base slime sprite with color swaps; Bramble Branch and crystalline Cave Beetle; squirrel, boar and woodland bird three-tier concepts; corrupted and cleansed Gaunt. 15 designs across seven families, Chapter 1 concept work complete.
- Recovered exact tier labels: Shadow-Touched (1), Corrupted (2), Shadowbound (3). Progressive dark fur/plumage, violet markings and aura; Gaunt retains unique red corrupted eyes.
- Approved side-view direction: monsters left facing right, heroes right facing left. Flip existing asymmetric left-facing monster concepts during production. Retain JRPG expressiveness.
- Angel visible during Gaunt battle; Halo palette-swap approach, final artwork deferred by user. Non-targetability and precise placement were proposals, not approved.
- Provisional: 256 × 256 standard, 512 × 512 large, 512 × 512 or larger boss canvases; RGBA/bottom-center production workflow, generated PNG variants, separate aura effects, purification animation, proposed repository paths and filenames. No final binary assets or engine integration verified here.
- Corrected earlier summary: crystals were explicitly praised for Cave Beetle, not required on all corrupted animals. Accepted cleansed Gaunt preview has closed eyes, so suggested amber eye color is not locked. Existing visible/scripted encounter model remains unchanged.

## Chapter 4 scratchpad consolidation — 2026-11-28

Source: Chapter 4 Scratchpad, 2026-11-27; direct user statements and surrounding replies reviewed.

- Confirmed forest guardian chapter, Corrupted Spruce as mid-chapter boss, and immediate recruitment after defeat and cleansing.
- Confirmed Gargle's defeat, resulting jealousy and voluntary full corruption. The proposed first direct fight conflicts with earlier chapter boss descriptions; preserve the chronology question rather than superseding those entries.
- Confirmed the objective is stopping corruption, with its true nature (Dark Lord) unknown until Paw Quest 2.
- Provisional: Spruce's specific knowledge, forest progression, Flora introduction, exact Gargle boss placement/form and scripts. No new numerical specifications established.

## Chapter 3 scratchpad consolidation — 2026-11-28

Source: full visible Chapter 3 scratchpad conversation, 2026-11-27.

- Approved: Silkena introduced as daughter of at least one former Whiskerpaw companion; innocent preteen Aang–Katara-inspired chemistry with Tibbons motivates their combo.
- Approved: canine village stereotypes and humor; Leah cameo, slightly older than Lyra, future Paw Quest 2 hero; no Flora.
- Approved: Gargle2 early, Gargle3 late; fleeing sequence leads to separate true boss, superseding Gargle3 as final boss.
- Approved: normal boss victory, reformation, Tibbons nearly fails to save party, Silkena intervenes with scripted combo defeating boss and unlocking Silken Ambush.
- Open: both parents as companions, Leah parental restriction, village jokes, fleeing actor and combat requirements, boss identity/reformation and scripts. Chapter 4 chronology question retained.
- No new numerical mechanics; existing combo values preserved.

## Chapter 2 scratchpad consolidation — 2026-11-28

Source: full visible Chapter 2 Scratchpad conversation, 2026-11-27.

- Confirmed: Whiskerpaw asks Lyra to investigate unusual animal behavior and Radiant Blade; Lyra and Halo use the new woodland path, with comically easy Chapter 1 enemies.
- Confirmed: Tibbons is a treasure hunter linking the party to the main region; Angel Slime Shrine linked to special powers is Part 1; Gargle (formerly Bargle) is the Part 2 chapter boss; no forest guardian.
- Accepted general direction: contrast heroes understanding their powers with Gargle seeking powers he does not naturally possess. The user's positive response supports this theme, not every proposed plot detail.
- Provisional: Tibbons's employment and elder connection; Gargle meeting the party in the village, researcher/helper characterization, shrine revelations, jealousy and experiment timing, connection to animal behavior, boss form and resolution. No new numerical specifications; later encounter chronology and Chapter 4 contradiction retained.

## General story scratchpad consolidation — 2026-11-28

Source: Story Scratchpad Setup, 2026-11-26–27; direct user messages, original Alice drawing and generated concept sheet reviewed.

- Provisional user-authored final encounter: two phases, merged Gargle (historically Bargle) defeated and separated into individual forms; toad cannot be defeated until all other forms are defeated; second phase is the true final form. Scratchpad status retained. Immunity versus 1 HP floor was an assistant suggestion, not a decision. Existing Paw of Unity and final antagonist constraints preserved.
- Established: Alice is Flora's younger sister; user intends eventual quest incorporation. No chapter, game installment, personality or gameplay role confirmed.
- Concept sheet generated from user drawing; visual interpretation and personality suggestions remain provisional, not final production artwork. No binary upload or numerical combat specifications in this update.

## Superseded decisions

- Bargle renamed Gargle. Historical scratchpad wording does not create another antagonist.
- Side-view battle presentation supersedes earlier Dragon Quest-like front-view presentation. Other Dragon Quest inspiration remains.
- Difficulty-dependent fleeing supersedes a single uniform fleeing rule.
- Spiders replaced by cave beetles.

- Difficulty-dependent recovery supersedes earlier universally full recovery points.
- Permanent minor stat-boost items are an exception to the earlier no-consumables rule.

## Maintenance

Record new approved decisions with date and source, update the relevant topic file, and move resolved items out of the backlog. Preserve conflicting wording until clarified rather than silently rewriting it.

## Chapter 1 Angel Rescue consolidation — 2026-11-28

Source: Build Angel Rescue Chapter visible conversation and recovered earlier context. Canonical chapter reference: [chapter-1.md](chapter-1.md). Approved opening gates, mandatory mentor reward, Halo recruitment, three minor boosts, Gaunt single-phase heal/AoE and scripted purification/Radiant Blade unlock, safe cave return with Angel escort, village residency/cottage and rest/morning ending. Approved hybrid camera, smooth grid movement, single-file followers, limited wandering, open terrain, mixed boundaries, 40 × 32 village working size, interiors, bush indicator, future bridge/canoe. Later roster and difficulty recovery override earlier hornet/mole and universal spring concepts. Encounter trigger contradiction remains open. Exact Gaunt stats/XP and AI not verified; proposed below-50% heal, fixed amount and cooldown not promoted to approved. Exact map grids, scripts and runtime assets remain pending. No code/art changes.

## 2026-11-28 — Exploration design review
Approved randomized step encounters (supersede ordinary visible contact), visible scripted encounters deliberate and non-fleeable; NPC guarded-treasure tutorial; Woodland includes safe foothills; counters persist in saves and reset on zone change, victory, flee, defeat. Successful flee revives KO at 1 HP. No Hard Chapter 1 springs; home initial checkpoint and reset on difficulty change; Normal springs restore ceil(50% max HP/MP), consume use even full, glow when available; defeat resets zone visit. All percentage healing/recovery rounds up. Difficulty selection New Game default Normal; change only at home object, no dedicated save object. Homeward/Escape 0 MP taught by Whiskerpaw Chapter 2. Versioned local JSON snapshots with import/export, stable autosaves, cross-release migration and reference completion save. Global/Chapter 1 caps 30 configurable, XP not banked, no retroactive level reduction. Chapter 2 begins via Whiskerpaw interaction when released; continued Chapter 1 exploration allowed. Exact dialogue/artwork/schema/rates deferred. See exploration-and-saving.md and Chapter 1. No code implemented.

## UI recovery and exploration consistency review — 2026-11-28

Original UI Design Choice user constraints and approved conversation summary recovered: classic SNES/modern usability, landscape 16:9, keyboard/mouse, touch D-pad, optional controller, minimalist HUD, hidden speed initiative, numberless toggleable enemy HP bars, brief narration/floating numbers, adjustable battle speed, simple journal without navigation markers, important dialogue portraits. Later side-view orientation and left-only portraits retained. Earlier menu labels and later exploration menu proposal differ; grouping and exact controls remain open. Corrected pre-Gaunt recovery wording to exclude Hard and removed obsolete save function from home difficulty object in asset checklist. No new gameplay defaults approved in this review; numerical calibration pending.

## Player control approval — 2026-11-28

User explicitly accepted proposed keyboard/mouse and mobile controls: arrows/WASD, Enter/Z confirm, Esc/X back, Tab menu, click/tap selection, virtual D-pad, A/B and menu icon; held movement, facing interactions, dialogue/menu movement suspension, context-adaptive controls and optional deferred controller support. Initial layout conceptual only. Menu organization remains next decision. See artwork-and-interface.md.

## Main menu approval — 2026-11-28

User approved Party, Specials, Upgrades, Quests, Bestiary, Save, Load, Settings and Title Screen, including their functions and restrictions. Difficulty displayed but changed only at home; menus pause exploration and are unavailable in combat/mandatory scripts; confirm return to title. Supersedes earlier proposed menu lists. Visual layout and polish deferred. Next: numerical enemy calibration.

## Chapter 1 combat balancing — 2026-11-28

Explicit user approval: Chapter 1 milestone level targets, Gaunt level 5 Normal balancing reference (expected entry 5–6, neither optional upgrade required), completion 6–7. Level 6 specials helpful but not required. No mandatory level gates or grinding on Normal. Working defaults pending engine simulation and playtesting; exact XP rewards not yet approved. See chapter-1.md and combat-and-progression.md.

- Chapter 1 combat balancing, Decision 2A (2026-11-28): user approved primary-stat assignments Lyra ATK, Halo SPD, Tibbons ATK, Silkena ATK, Spruce DEF. Reward distribution can address character-specific needs, including extra MP upgrades for Halo. Magnitudes not yet approved.

- Decision 2B (2026-11-28): user approved fixed additive minor/regular/major bonuses HP 5/10/20, MP 2/4/8, ATK 2/4/8, DEF 4/8/16, SPD 2/4/8; separate persistent cumulative bonuses after intrinsic modifiers, immediate corresponding current HP/MP increase. Chapter 1 rewards Lyra +5 HP mandatory, Halo +2 MP and Lyra +2 ATK optional. Working defaults subject to playtesting.

- Decision 3A (2026-11-28): user approved regular enemy levels Green Slime 1, Squirrel 2, Green Bramble 2, Amber Slime 3, Songbird 3, Cave Beetle 3, Autumn Bramble 4, Boar 4, Iron Beetle 5; Disruptor ratings HP 6, MP 6, ATK 5, DEF 6, SPD 4. Playtest-adjustable; individual stat overrides and XP pending.

- Decision 3 (2026-11-28): user approved Lyra HP/MP/DEF ratings reduced from 8 to 7, ATK/SPD remain 8, and exact nine regular enemy stat profiles in monsters-and-bestiary.md. Working defaults subject to simulation/playtesting; other character ratings unchanged.

- Decision 4 (2026-11-28): user approved regular specials and random AI weights, shared physical-restraint Entangled status, Autumn Bramble inherits Tangled Vines, Reckless Charge 1× AoE with −25% DEF, Thorn Whip 1.5× single target, Harden Shell +50% DEF/−50% ATK; all 3 MP. Chapter 1 emphasizes simple tactical learning. See combat and monster docs. Silkena-specific changes deferred.

- Decision 5A (2026-11-28, superseded by the level-5 revision): explicitly supersedes earlier level targets and Gaunt SPD 30. Gaunt entry 6–7, Normal reference 6, completion 7–8, foothills 4–5, deeper cave 5–6. SPD 35 approved to preserve Halo → Gaunt → Lyra at level 6. Power Slash, Holy Light and Healing Wave foreshadow Radiant Blade. Other boss stats and specials remain provisional. No mandatory grinding or level gate.

- Decisions 5B–5F (2026-11-28): user approved Gaunt and Angel profiles, Wing Buffet, targetable captive and scripted TPKO on Angel KO, critical immunity, MP-limited healing, Wibble clues, priority AI and 600 XP. Historical working defaults (2026-11-28, stat line superseded): Gaunt L6 HP/MP/ATK/DEF/SPD 500/30/60/50/35, 600 XP per participating hero, all difficulties. Angel is a targetable nonhostile enemy-side combatant, L3 50/12/5/20/10, zero XP, critical-hit immune (reusable property default false). Enemy-side AoE includes Angel. Wibble costs 0 MP and has no mechanical effect; dialogue reflects remaining MP proportion, from nervous to exhausted (exact text adjustable). Gaunt basic targets a uniform conscious hero; Wing Buffet is 1× physical damage to all conscious heroes, 4 Gaunt MP, no secondary effect. Forced healing restores 20% of Gaunt max HP (100), consumes his turn and 3 Angel MP, no Gaunt MP or hardcoded use cap; four uses at initial MP, consecutive uses allowed, Angel's own turn unaffected. At action time: above 50% HP basic/Buffet 80/20; at or below 50% with sufficient Angel MP heal 100%; otherwise basic/Buffet 20/80. Insufficient Buffet MP defaults to basic. Victory requires Gaunt KO and Angel conscious. Angel KO interrupts pending actions and takes priority over simultaneous Gaunt KO; scripted unavoidable enraged Wing Buffet knocks out both heroes, normal defeat/checkpoint recovery and encounter reset. Not a playable second phase. No fleeing. Numerical balance pending simulation/playtesting; opening warning and exact dialogue pending.

- Decisions 6A–F (2026-11-28, XP and battle-count values superseded 2026-11-30): user approved fixed regular XP using 6 × enemy level baseline (5 × alternative for tuning), standard guard boar XP/classification, no separate Chapter 1 quest XP, regional group-size and species targets, and approximately 45 regular battles before Gaunt on Normal. Exact tables and thresholds deferred to map implementation. See monsters-and-bestiary.md.

## Implementation readiness review — 2026-11-29
Reviewed current roadmap, gameplay/UI/exploration/technical docs and complete main tree. Corrected residual obsolete numerical-status language and clarified Chapter 1-specific group/XP defaults override general guidance. Historical decisions remain in log; later approved entries supersede them. No major gameplay blocker to technical foundation. Architecture and sandbox acceptance criteria proposed in technical-architecture.md, awaiting approval. Captive-safe retarget exception remains to be settled before boss sandbox acceptance; other minor edge cases documented/tested during implementation. No code or assets changed; Pages settings unavailable through connector. Final balance deferred until shared engine simulation/playtesting.

## Technical architecture approval — 2026-11-29
User explicitly chose Option A: vanilla JavaScript ES modules, HTML/CSS and Canvas 2D, no full game framework initially. Shared headless combat engine and Node testing/simulation direction retained. Begin dedicated technical foundation conversation; verify deployment settings, establish modules/data/tests, then build combat engine and sandbox. Captive-safe retargeting remains an open combat edge case before boss sandbox acceptance. No code or assets changed.

## Foundation implementation started — 2026-11-29
Feature branch scaffold: Node 22, dependency-free static server, native test runner, Mulberry32 RNG, versioned JSON convention, separate sandbox and unchanged landing page. These are technical defaults, not gameplay changes. Tests and deployment verification pending.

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

## Enemy instance labels (2026-11-29)
User requested alphabetical labels for repeated species. Assign A–F independently per species in encounter order when multiple instances exist; singleton species remain unsuffixed. Labels remain stable through KO and appear in target selection, combatant displays and logs. Internal IDs remain unchanged.

## Defend command — approved 2026-11-29
All playable characters may Defend from level 1, at zero MP, without a target. Consumes the action opportunity at round start before speed-based actions, doubles effective DEF multiplicatively with temporary modifiers for the current round only, permits critical hits, can be repeated, and is blocked while Entangled. An already-entangled hero attempting Defend receives no stance and loses the next speed-ordered action opportunity; restraint applied after a successful stance persists to the next opportunity without canceling existing protection. No generic enemy Defend. Supersedes earlier no-Defend decision. Automated and browser verification pending.

## Future shared status effects — 2026-11-29
User identified Mute (blocks spells), Paralyze (blocks all actions), and possible Sleep (like Paralyze, but ends when hit). Mute and Paralyze are future design directions; Sleep is provisional. No Chapter 1 implementation or enemy assignment authorized. Durations, application chances, immunities, removal rules, stacking, interaction with party-wide fleeing and combos, and exact spell classification remain unresolved. For Sleep, clarify whether any hit or only damaging hits wake the target. Extend action metadata to distinguish spells from other nonphysical actions when needed; do not infer that all nonphysical abilities are spells. Existing Entangled rules unchanged.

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

## Chapter 1 title — 2026-11-29

Approved official title: **The First Ember**. Retain Angel's Rescue as the internal quest name. The title deliberately foreshadows both Lyra's emerging powers and the growing corruption without explaining the connection to players. This is a naming decision, not a change to established lore or mechanics.

### Combat feedback and initial simulations
Radiant Blade browser checks all passed; scripted Angel defeat confirmed in log. Level-up recovery CI passed, manual verification deferred. Added combo healing/critical and scripted KO messages without mechanical changes. Initial seeded CLI uses production engine, three heuristic policies, boss levels 5–8 with/without +5 HP, and sample regular encounters. Default 1000 trials per scenario, JSON output, 100-round timeout, ending resources include victory recovery. Policies are technical working defaults, not optimal play; no flee policy, encounter-chain resource depletion, pre-reward KO/resource metrics or full regional sampling yet. CI and numerical results pending; no balance changes.

### Radiant Blade MP cost revision
Approved working default: 3 MP per participant (supersedes 2 each). Rationale: cost sharing with Halo's larger MP pool while limiting repeated use and preserving independent actions. Damage, healing, unlock and action consumption unchanged. Post-purification encounter-chain balance remains to be tested; Gaunt unchanged.


### Gaunt balance — 2026-11-29
Historical level-6 benchmark. User approved 17.5% max HP per forced heal (then 88 HP), superseding 20%; all other mechanics unchanged. Working default pending human playtesting. Normal fully restored level 6 with mandatory +5 HP: specials 45.5%, coordinated 62.6% wins; level 7: 99.3%, 98.3%. At 75% MP and full HP coordinated wins 11.8% and 96.9%, respectively. 1,000 trials per configuration, seeded heuristic policies, not optimal play. Level 5 victory not expected; level 6 challenging, level 7 forgiving. Early NPC should explain penalty-free defeat and suggest gaining experience; exact placement/dialogue pending. Full dungeon pacing and human playtests remain open.

## Village visual identity — 2026-11-29
Approved rustic woodland storybook theme for Willowbrook: timber cottages, mossy roofs, natural paths, flowers, modest fountain, brook and warm palette. Each village should have distinct environmental and architectural identity within a consistent overall style. Other suggested village themes remain unassigned possibilities. Exact tile geometry, cottage count and interior furniture are working defaults. Exploration PR #15 passed CI and all ten user acceptance checks; Willowbrook layout preview is next.

### Willowbrook western bank
Approved expansion from 40 × 32 to 48 × 32 tiles by adding eight western columns. Preserve existing village geometry; western bank visible but inaccessible in Chapter 1. Reserve future bridge and canoe access; development details deferred.

### Willowbrook artwork and future growth
User approved proceeding with woodland artwork and future southward expansion if needed. Initial procedural Canvas pixel art is a working visual implementation, separate from collision. Roof colors and decorative details are implementation defaults, not locked art. Concept image is reference only.

### Willowbrook painterly artwork and opening
Style A (Painterly Storybook) supersedes the procedural 16-bit Willowbrook art. The opening build uses individual environment and furniture illustrations plus Lyra, Halo and Whiskerpaw sprites adapted from approved references. NPC names, decoration, furniture and exact dialogue are working implementation choices. The mentor sequence depicts Halo's request through gestures and leaves the in-world reveal of the slimes' names open. The eastern trail unlocks on recruitment and marks this playtest's endpoint.

### Willowbrook pixel-art playtest and controller support
The new Willowbrook art direction uses the approved reference's muted palette, clear pixel clusters, quiet ground textures and top-down readability. The existing village geometry and character identities carry forward. Standard browser-mapped controllers support exploration, dialogue and in-game menu navigation.

### Woodland Trail milestone — 2026-11-30

Recorded provisional acceptance of Willowbrook functionality and kept the NPC art work open. Added the three woodland maps, optional boar guard and one-time Halo MP reward, blocked Chapter 2 spur, Upper Woodland spring, and safe Foothills approach. Implemented full persistent exploration-to-combat integration and shared controls. Woodland groups preserve the approved marginal frequencies; the original 4–5, 4–5 and 6–8 step ranges were working defaults superseded by the pacing revision below. No cave interior or combat balance values were changed.

### Chapter 1 pacing revision — 2026-11-30

Woodland playtesting found too many random encounters, slow-feeling progression and excessive reliance on attacks due to limited MP. Approved as playtest defaults: about 30 regular encounters across woodland and cave before Gaunt, a 50% increase in mean thresholds, and 50% more XP for each regular enemy including the guard boar. Normal restores full HP and adds half the new maximum MP per level gained, rounded up and capped at each new maximum. These values supersede the 45-fight target, previous XP table and Normal’s MP-growth-only recovery. Regional group weights, enemy profiles, level curve, unlocks, difficulty rules outside Normal level-up MP, Gaunt’s mechanics and 600 XP reward remain as previously approved.

### Level-5 progression and Gaunt revision — 2026-11-30

Approved: Power Slash and Halo’s Healing Wave unlock at level 5; the Normal Gaunt target is level 5 with only Lyra’s mandatory +5 HP. Chapter completion now targets levels 6–7. The tuned playtest stat line is 380/20/52/44/30. The captive and purification scripts, 600 XP, spell effects, and prior regular encounter and XP settings carry forward. See the Chapter 1 encounter-budget projection and combat benchmark results.


### Approved Willowbrook opening implementation — 2026-11-30

[Scenes 01–05](dialogue/chapter-1.md) supersede the preview dialogue, book difficulty control and earlier tentative Halo naming. Lyra names Halo in the bush scene. Halo follows immediately and becomes combat-ready during the mandatory return. The Heartstone is awarded before the tutorial decision, and the farewell is the departure gate. The new game defaults to Normal without an up-front selector. Resident placement, short synthesized cues, viewport fullscreen fallback and between-scene save checkpoints are implementation decisions. No combat or balance values changed.

## Design consolidation — 2026-12-01

The consolidation request supplies the approved [battle interface](battle-interface.md). Reconciled against main at `7195a0c`, merged implementation PRs, approved source packages and accessible workshop summaries. See [evidence limits](unresolved-decisions.md#evidence-limits).

| Status | Decision | Basis |
|---|---|---|
| Approved | Side-view battlefield with size-aware formations for up to five heroes and six enemies, contextual commands, direct targeting, explicit round confirmation, reusable scrollable Specials, persistent focus and no turn-order timeline. | Redesign Battle Layout and consolidation specification |
| Approved | Transactional combo reservation and revision, recheck before action and slowest ordinary participant’s effective speed. Radiant Blade stays at 3 MP per participant. Paw of Unity retains its separately defined priority. | Battle interface and combat rules |
| Approved | Sequential impact feedback, full encounter history with pause/resume, one shared party level and XP bar, accessible live battle speed, scripted battle dialogue and checkpoint defeat hook. | Battle interface |
| Superseded | Faster ordinary-combo initiative, optional controller support, toggleable enemy HP bars and PQ-003 deferral. Current UI and engine differences are recorded separately from design. | Earlier combat/UI drafts, Willowbrook playtest and current Battle Interface approval |
| Approved | Freeing Angel is the displayed objective. Preserve the approved encounter rules and purification unlock. The sandbox’s explicit loss warning is an implementation gap. | Chapter 1 and approved scripted battle interface |
| Approved | Playtest defaults are about 30 ordinary battles across woodland and cave, the revised fixed XP table, revised Normal level-up MP recovery and Level 5 Power Slash, Healing Wave and Gaunt reference. Earlier numerical values are Superseded. | [PR #27](https://github.com/iramler/paw-quest/pull/27), [PR #28](https://github.com/iramler/paw-quest/pull/28) and Chapter 1 revisions |
| Implemented | Scenes 01–05 use regular speech and italicized meaningful actions, including Halo’s nonverbal communication. The independent Buck farewell, after mentor authorization, clears the exit. This supersedes older notes that recruitment or Whiskerpaw’s farewell alone opens it. | [Chapter 1 dialogue](dialogue/chapter-1.md) and [PR #34](https://github.com/iramler/paw-quest/pull/34) |
| Implemented | Approved Lyra and Halo assets and approved exploration music. The production art remains in use. Cave soundtrack and purification transitions have fixture coverage pending the connected cave. | [PR #22](https://github.com/iramler/paw-quest/pull/22), [PR #25](https://github.com/iramler/paw-quest/pull/25), [PR #36](https://github.com/iramler/paw-quest/pull/36) |
| Implemented | Illustrated Storybook Mode C in the separate visual sandbox. Production adoption is Proposed. | [PR #37](https://github.com/iramler/paw-quest/pull/37) and art workshop |
| Proposed | Clean Illustrated RPG Mode D mockup, optional higher Halo hover using unchanged sprite art, exact defeat staging, final art, final bindings and battle recordings. | Art and audio workshops and [unresolved decisions](unresolved-decisions.md) |
| Deferred | Future-enemy telegraph implementation, with an opt-in design approved. Gaunt retains his existing mechanics. | Battle interface |

The previous roadmap and decision register remain linked for historical numbers and test references.

### Christmas release scope approval

The user approved the consolidation with one release planning change. All approved battle interface features target the Chapter 1 Christmas release, including the expandable log, enemy and status inspection, individual level-up screens and persistent status presentation. This supersedes the earlier scheduling recommendation that placed some approved interface features after Chapter 1. Complete the playable route first, retain lower priority for the listed interface work, and reassess scope only if development progress warrants it. Functional specifications remain as approved.

## Battle interface sandbox refinement — 2026-12-02

Source: physical visual playtest and the user’s Battle Interface Sandbox Refinement 2 implementation request.

- **Approved:** Mode D Clean Illustrated RPG for production environments. The woodland and cave comparisons favored its silhouettes and clarity. This supersedes Mode D’s proposed direction status. Mode C remains a reference. Individual assets still require acceptance.
- **Approved:** Navy and gold as the default interface theme, with persistent optional parchment. Theme and environment are independent selections.
- **Approved:** BI-001 contextual Wait replaces Defend for conscious Entangled heroes, using the existing action opportunity without bonuses, resources or a status cleanse. BI-002 uses environment ground zones, compact size-aware staggered formations and a five-member HUD that fills the available width.
- **Implemented for review:** BI-003 regression coverage reproduces one targetless fallback rejection and verifies Wait and visible queue recovery. Exact circumstances of the intermittent physical report remain unconfirmed. Revised formation geometry, maximum-occupancy readability, exact Halo height, physical-device usability and comprehensive functional playtesting remain open.

## Chapters 2–4 scratchpad follow-up — 2026-12-03

- Approved (2026-11-29): Tibbons's village very loosely inspired by Waterville from Emmet Otter's Jug-Band Christmas; specific architecture, inhabitants and music remain proposals.
- Approved (2026-12-03): Chapter 2 begins with Tibbons as the sole playable character, develops his story and levels him up, then switches to Lyra; the characters meet within the chapter. Dragon Quest IV is structural inspiration. Preserve shrine first and Gargle second after the prologue.
- Preferred working concept: Gargle hires Tibbons as bodyguard, accompanies him on an expedition and parts ways after a disagreement. Non-playable companion behavior, artifact activation dispute, destination and exact scripts are provisional. Level 1 and 20–30 minutes were assistant suggestions only; no numerical targets approved. Shared XP reconciliation and release integration remain open.
- Chapters 3 and 4: existing consolidated story decisions retained. Silkena-focused Chapter 3 opening and established-party Chapter 4 opening are assistant proposals only, not approved. Preserve Spruce's mid-chapter recruitment and unresolved Gargle chronology. No implementation or Chapter 1 release-scope change.

## Chapter 3 solo opening — 2026-12-03

- Approved: Silkena starts Chapter 3 as the only playable character, mirroring Tibbons's Chapter 2 opening. This supersedes the proposed-only status in the preceding scratchpad follow-up; Chapter 4 opening remains proposed.
- Provisional user idea: angel slimes appearing more frequently may motivate Silkena's story. Assistant suggestions only: injured visitor, mysterious gathering, missing slimes, parental recollections, possible response to corruption, and avoiding another permanent angel slime companion. No cause, plot or lore revelation selected.
- Open: starting level, duration, progression and recruitment reconciliation, perspective transition, save/checkpoint behavior, and exact story. No numerical mechanics or Chapter 1 release scope changed.

## Chapter 3 rescued angel slime party — 2026-12-03

- Preferred user working concept: Silkena starts alone, rescues angel slimes that join her temporary playable group, and escorts them somewhere they can leave the group. This may be where she meets Lyra. Exact destination and meeting sequence are provisional.
- User endorsed the magic-blasting combat direction. Proposed treatments: larger enemy formations, Silkena's AoE specials, angel slime healing and Holy Light, differentiated colors/ability kits, and Tibbons impressed by her magic. These are not finalized mechanics or scripts.
- Existing five-member limit implies at most four temporary slimes alongside Silkena; no exact count approved. No new permanent heroes, numerical balance changes, or Chapter 1 scope changes authorized. Temporary progression, recruitment, departure and save behavior remain open.

## Chapter 4 historical flashback — 2026-12-03

- Preferred user working concept: opening flashback to Spruce's former party with Whiskerpaw and both of Silkena's parents; they save the forest from a villain and Spruce becomes guardian. This supersedes the earlier assistant-only established-party opening proposal as the preferred direction.
- User-proposed alternative origin: Bruce the deer merges with a dying bear guardian to become Spruce. User also proposed a connection between the historical villain and Gargle's benefactor. Neither exact origin nor villain identity is finalized.
- Assistant proposals only: playable four-member flashback, predetermined advanced abilities, Bruce as attacker and Whiskerpaw as mage/support, voluntary permanent merger with shared memories and distinct identity, occasional Bruce dialogue, historical villain as earlier servant of the benefactor (preferred suggestion), and thematic contrast with Gargle's selfish merger.
- Preserve present-day Corrupted Spruce mid-chapter defeat and recruitment, Gargle defeat and voluntary full corruption, unresolved encounter chronology, and sequel-only revelation of the Dark Lord. No new numerical specifications, gameplay implementation or Chapter 1 scope changes.


## December 4 production environmental integration

Physical playtesting identified the old terrain and interior treatment and a partially obscured mirror. The approved Mode D direction applies to production Chapter 1 environments before comprehensive playtesting resumes. Preserve the positively reviewed parents and rabbits. The [runtime environment pass](mode-d-production.md) positions the mirror clear of the bed using its existing interaction tile. The artwork and runtime placements remain subject to individual review.

### 2026-12-04 — Production battles and field healing

**Implemented.** The Chapter 1 runtime and battle sandbox share the approved battlefield, resolution snapshot playback, cues and rendering. Production persists the battle theme and speed, and version 1 saves can remember each hero’s last confirmed Special. Gaunt and the Chapter 1 finale retain the existing story hooks and unlock timing. Field casts use explicitly eligible learned abilities and the shared restoration calculation. Browser coverage and acceptance gaps are recorded in the [integration notes](production-battle-integration.md).

### December 4 alpha usability review

**Approved:** Install a town well in Willowbrook in place of the fountain. Town wells provide recognizable arrival landmarks for future travel design. Remove redundant single-recipient selection for all-target battle abilities while retaining confirmation and target eligibility.

**Implemented for playtesting:** Edge feedback, short prop descriptions, repeat conversation cancellation, movement modes, acting and recipient markers, enemy action readability, save presentation and accessibility controls. **Provisional:** Abilities naming, numeric movement pace, palette treatment, new flavor lines and the optional Bestiary threshold preview. See the [refinements and physical acceptance notes](playtest-refinements.md).

## December 5 physical playtest pass

- **Approved** Spring supersedes summer. Dagur, Heather and Velma replace the earlier displayed names while preserving identity, story and save keys. Hazel’s southwest placement and Buck’s gate revisions come from #65–67.
- **Implemented** The Bestiary reveals ordinary stats after 20 individual defeats of a species. This supersedes first-defeat full entries and the optional preview threshold. Scripted boss and captive cases retain their disclosure boundaries.
- **Implemented working defaults** Apply the largest main-trail encounter reduction in Upper Woodland. Preserve early training, XP, enemy weights, ordinary Upper boars and the current scripted solo boar. See the [seeded results](december-5-playtest.md#reproducible-balance-evaluation) before further tuning.
- **Implemented** Party resource bars, Journal and session battle history, held-input handoff, Y and hold-RB, longer 1× playback, explicit XP advancement, adjusted portrait and text sizes and audio cue auditions await physical verification.
- **Deferred or pending review** Buck practice battle, dedicated title/introduction/battle recordings, extra prop animation, revised guard composition and Halo offense rebalance. Physical/magical stats, equipment, consumables, visible regular enemies, voice acting and conversation archives remain future ideas. See the [feedback matrix](december-5-playtest.md#feedback-traceability).

### December 6 physical playtest — Session 8

Approved outdoor and cavern paths to map edges, reciprocal directional connections, recognizable wider main routes and discoverable narrower branches. Buildings keep doors and justified special transports remain valid. Gaunt guards Angel, and either can start the confrontation. Approved Dynamic as the default with a persistent Classic option, Manual / Extended / Quick enemy announcements, portrait-left level results and Miracle’s spring impact sound. Numerical pacing and Iron Beetle values are provisional. See the [Session 8 matrix and evidence](december-6-playtest.md).

## 2026-12-06 · Sessions 9–10 finale and return

Approved: manual battle dialogue, the guaranteed frantic Wing Buffet at Gaunt’s established 50% forced-heal threshold, and a required free, extended Radiant Blade awakening in battle. The captive’s KO consequences remain. Angel becomes a temporary playable companion through the Elder report, sharing party XP and level with half Halo’s core stats, Heal and no combo. The report establishes permanent residence. This supersedes the noncombat escort and arrival-based residency. All angel slimes are genderless.

Approved: roughly 15% fewer regular encounters before Gaunt and 50% fewer after, including post-completion, in both cave and woodland. This supersedes a permanently encounter-free cave. The matched-seed playtest implementation uses 10/20/31/41/51 regular XP because density alone made level 4 the typical direct Normal arrival. Gaunt XP and the progression curve are preserved. Exact cadence and calibrated XP require physical verification.

Approved: Party cards and character details replace the standalone Upgrades menu. Auto Attack lasts one round. Ordinary menus lock during action playback. Battle speed moves to Settings. Enemy HP visibility is difficulty-dependent. Inspection disclosure and miniboss classification remain unresolved. See [Session 9–10 details and evidence](december-6-finale.md).

## 2026-12-07 · Chapter 1 narrative completion

The official interface title is **Paw Quest**. Chapters use numbers and the completion card is **Chapter 1 Complete**. The former chapter title remains in historical records only.

[#79](https://github.com/iramler/paw-quest/issues/79) approves the mandatory awakening’s 1 HP revival for downed playable companions. Ordinary Radiant Blade and the captive-KO defeat condition retain their mechanics. [#80](https://github.com/iramler/paw-quest/issues/80) approves Wibbles and Flying Wibbles as terminology, with Halo and Angel as genderless healer-class characters. Elemental variants and replacement art remain proposed.

[#81](https://github.com/iramler/paw-quest/issues/81) and [#82](https://github.com/iramler/paw-quest/issues/82) move Gaunt’s explanation before recruitment and make the Elder report, optional-timing homecoming and confirmed bedtime separate milestones. This supersedes the former post-report conclusion and residency. Angel remains playable during and after Chapter 1. The eventual Chapter 2 residency trigger stays open. The canoe footprint is solid and interactable from adjoining bankside tiles. The brook has subtle Reduced Motion-aware ripples.

[#83](https://github.com/iramler/paw-quest/issues/83) approves extended first and abbreviated repeat Halo-linked defeat presentation. Ordinary Chapter 1 battles require a party containing Halo. Future combat-capable parties should include a healer Wibble except where deliberate story-specific recovery alternatives are established. The other chapter presentations remain proposals. See the [implementation and review notes](december-7-narrative.md).

### December 7, 2026 — Chapter 1 soundtrack approval

- **Approved:** Small Paws, Great Adventures is the Paw Quest main theme across chapters. Heroic Adventure is the signature regular battle composition, with approved blended arrangements of Beneath the Canopy for forest fights and Secrets of the Deep for cave fights. Major encounters may use genuinely dark and frightening music.
- **Approved:** Wings of Dread plays in Gaunt’s battle. The 148 BPM main arrangement gives way to the separately arranged 184 BPM Frantic version at the existing scripted escalation. Both are 32 bars. The five approved filenames and contexts are recorded in [Audio design](audio.md). Unused alternatives are reserved without encounter or chapter assignments.
- **Implemented:** Production routes these recordings through the shared audio manager. The frantic crossfade, beat-relative seek and battle playback gains are working defaults pending listening. Existing results and effects continue through the same mixer.
- **Superseded:** The production title previously used A Place Called Home. Chapter 1 now plays Small Paws, Great Adventures on the title and the separate exploration themes on entering the world. The earlier exploration-only battle soundtrack is superseded by the approved battle arrangements.


### Chapter 1 continuity resolutions and playtime

The approved resolutions for NC-01–13 are recorded in the [implementation report](chapter-1-narrative-playtime.md). The latest [dialogue specification](dialogue/chapter-1.md) supersedes the former exhaustion claim, Gaunt’s original apology, the early party announcement and two legacy Wibble lines. Optional NPC reactions use the new progression states. Angel’s rescue carries captive HP and MP fractions, and bedtime and defeat use presentation fades at their existing progression boundaries. NC-05 and NC-06 are retained, NC-09 is deferred and FC-01–03 remain future planning.

[Issue #85](https://github.com/iramler/paw-quest/issues/85) adds active gameplay time and chapter completion snapshots to Version 1 saves. Legacy time starts at zero. Model estimates support planning and carry no target duration.


### Chapter 1 NPC appearance and production artwork

The approved NPC appearances are integrated through separate named templates in the [runtime inventory](chapter-1-npc-art.md). Whiskerpaw’s approved illustrated treatment replaces the low-resolution sprite. Halo’s approved geometry remains the basis of Angel’s rose recolor. Gaunt’s final purified appearance is elderly, tired and remorseful, with no bandages. The supplied reddish-eyed purified exploration alternatives and earlier youthful versions are superseded. Production asset extraction, playback and fit are implemented. Subjective and physical-device acceptance remain separate from appearance approval.

## 2026-12-08 — Landscape touch controls and captive Angel

Approved for Chapter 1 under [#90](https://github.com/iramler/paw-quest/issues/90): fix native selection and long-press handling and place the D-pad and Run to the left of a dedicated 16:9 game viewport, with A, B and Menu on the right. Keep existing mappings and hide the side panels during physical-controller use with a visible way to restore them. Tap-to-move remains deferred until after the Christmas release. Layout dimensions and device-specific acceptance remain open to physical testing.

Approved for Angel: captive idle uses Hurt while conscious with MP, forced healing uses Cast through impact, and conscious exhaustion at zero MP uses the Defeated artwork. Actual zero HP retains its established KO presentation and consequences. Once purified Gaunt releases Angel, the normal Wibble animation rules apply. See [implementation and verification](chapter-1-touch-and-captive-polish.md).

## Save anywhere and battle suspension — 2026-12-08

Source: project commercialization discussion, subsequent save-anywhere and active battle suspension discussion, and explicit approval of the concept for the noncommercial edition as well. Approved direction: Respect the Player's Time, retain existing exploration save contract, add single-use Suspend & Quit at safe battle boundaries with deterministic RNG and no casual reload/reroll loop. Automatic crash recovery desired; cloud saves future; no intrusive anti-cheat. Implementation and Christmas scope remain subject to architecture review and verification. See [saving specification](exploration-and-saving.md#battle-suspension-and-interruption-recovery--2026-12-08). Exact transaction/storage mechanism remains an engineering decision.


## 2026-12-13 · Chapter 1 natural environmental atmosphere

Approved for the redesigned Chapter 1 and included in Phase 3B Batch 1. Regional surfaces and lighting remain consistent through Gaunt’s purification. Use a warm, lively Willowbrook, naturally shaded green woodland, rock and vegetation in the foothills, and naturally darker enclosed caves with localized illumination. Corruption remains visible in characters, monsters, narrative and localized magical effects. Keep scripted changes, audio transitions and gameplay flags. This supersedes the progression palette proposal in the [Phase 3A audit](visual-audit/visual-direction.md) and the older environment-grade direction in the [shrine design](woodland-redesign/ancient-shrine.md). The original Willowbrook edition retains its authored environment treatment.

## 2026-12-13 · Chapter 1 Batch 2 thresholds and illustration

The creator accepted Batch 1’s artwork and identified a broad trail that narrows at the map edge. Batch 2 carries broad approaches through their existing boundaries and inventories the full transition network. Narrow cave and cottage openings retain their authored traversal. Willowbrook adds a shared brook contour and illustrated canoe. Cottage work concentrates on the counter, dining table, study desk and large bookshelf. The accepted natural atmosphere remains in effect. [Batch 2 work and review](phase3b-batch2-implementation.md)

## Christmas release completion — 2026-12-13

- Full-width functional trail connections, Whiskerpaw’s signed illustrated regional map and an illustrated Chapter 1 completion screen are release essentials for redesigned Chapter 1.
- The ending follows the existing bedtime conclusion. The game persists completion first and presents the screen once automatically. Completed saves load into the playable world. The ending offers exploration, existing manual save slots and return to title. A completed save enables a read-only **View Ending** option on the title screen.
- The creator will start Playthrough 3 from a fresh New Game after this work merges. Playthrough 2 results and unresolved compatibility checks remain part of the release record.
- Christmas Chapter 1 ships Lyra only. After Playthrough 3 and defect remediation, priorities for an Expanded Playtester Release are native tap-to-walk and double-tap-to-run, Leo and optional playtester microphone recording with synchronized gameplay telemetry. Further optional environmental artwork is deferred. [Graphics and environmental layering issue #112](https://github.com/iramler/paw-quest/issues/112)

[Release-completion implementation and verification](chapter1-release-completion-implementation.md)


## Franchise mythology and tone checkpoint — 2026-12-23

Source: overarching storyline discussion, user approvals and clarifications through December 23.

- Established: mortal siblings; DL ascended first via accumulation, LL via amplification through cooperation specifically to stop DL; ascension is ongoing. DL's original intention was to help mortals transcend limitations, but its potential success is intentionally unknowable. DL increasingly fails to comprehend harm to ordinary creatures and feels betrayed by LL. DL was stronger; LL won by expending everything while DL would not relinquish accumulated power.
- Established: LL's deliberate complete sacrifice of consciousness and physical existence; independent Flying Wibbles are fragments of LL, emerge magically, and actively sustain the seal. LL's collective magical legacy can grow or diminish. No ordinary Wibble species is established. Holy Wibble distinction remains open.
- Approved working direction: active corruption as a shortcut to power and harvesting mechanism, with inadvertent environmental disturbances from leakage past the seal; historical antagonist rediscovered DL's research, established contact through it, and the historical adventure compromised the seal. Exact mechanisms and motives are deferred.
- Corrected: Gaunt is a corrupted mortal, not a guardian; accepts help without understanding the consequences. Bruce succeeds the dying guardian; detailed merger and guardian mythology remain open. Gargle's pursuit of ascension fits DL's original motivations; later fate unresolved.
- Chapter 2: subtle incidental NPC observation of ecological/seasonal oddity when first reaching Tibbons; no Chapter 1 edit. Paw Quest 1 ending sets up DL's discovery of Flying Wibbles' significance without revealing the source's identity; sequel follows up. Gargle remains the final antagonist of Paw Quest 1.
- Approved tone: hopeful, approachable, charming RPG for tweens and adults, with restrained darkness, non-graphic treatment, understated foreshadowing, and optional depth. Author-level mythology need not be explained to players.
- Consolidated in [mythology](mythology.md) and [narrative guidelines](narrative-guidelines.md), with open questions and status distinctions retained. Documentation only; no gameplay, release, or implementation decisions.

## Guardianship and magical anchors checkpoint — 2026-12-23

- Approved: natural anchors exist independently, benefit their surroundings, and are immovable; natural guardians arise spontaneously from ordinary living creatures and have an innate protective affinity. Created guardians reproduce natural guardianship through research, can be living or constructed, and may have imposed purposes and varying autonomy.
- Approved: guardians can travel independently of anchors, age very slowly, and lose all guardian benefits if their anchor is destroyed. Living guardians resume ordinary aging. Specific environmental benefits, construct behavior and distance mechanics are not fixed.
- Approved: Bruce permanently fuses with the dying bear guardian into Spruce, with memories of both. Fusion can be voluntary or involuntary; losing the anchor does not undo Spruce's fusion. Exact historical circumstances remain open.
- Approved: guardianship is a conceptual step toward ascension, not a required individual stage. LL created artificial anchors for DL's restrictive seal. Flying Wibbles share concepts with created guardians but are not classified as such.
- Corrected: improving appearance is not canon as Gargle's motivation. Keep his precise motives open. See [mythology](mythology.md#guardianship-anchors-and-fusion). This supersedes earlier provisional guardian-origin alternatives. Documentation only.


## Chapter 1 mythology reconciliation — 2026-12-23

- Approved natural magic, uncommon practical aptitude, partly hereditary talent, Lyra's all-rounder education, recovery sites as weaker natural magical concentrations, enhancement stones and equipment longevity, distinct shrine networks, Flying Wibble cooperation and purification, Gaunt's severed connection and magical recoil, and Whiskerpaw's cautious investigation. See [mythology](mythology.md).
- Chapter 1 cave and Gaunt dialogue reviewed against approved design and boss source; retain existing scenes, including shrine observations, healing versus purification, and Whiskerpaw's report. Cave spring remains unaffected; universal immunity is not established. No runtime trigger audit was performed.
- Two approved dialogue revisions are pending implementation, not part of this documentation checkpoint. Opening Mom exchange (fit into existing surrounding script): Mom: “Elder Whiskerpaw wanted to speak with you today.” Lyra: “Ooh! Maybe he has some new magic to teach me!” Mom: “If only you were that excited when I tried to teach you a little healing magic!” Lyra: “Mooom!”
- Approved optional Whiskerpaw abilities tutorial sequence: Whiskerpaw: “An ordinary Attack doesn't require any MP. Abilities, however, can do remarkable things.” Lyra: “Buck has been teaching me some sword techniques!” Whiskerpaw: “You're fortunate to have such a good instructor. And don't forget the magic we've been practicing together.” Lyra: “I wonder what other abilities I'll learn!” Whiskerpaw: “Some deal powerful blows, while others can restore health. Each adventurer has their own unique Abilities.” Whiskerpaw: “I learned some of my finest spells during my own adventures, and others from the pages of old books. Never underestimate the value of either, Lyra.” Whiskerpaw: “Flying Wibbles with halos are particularly gifted at healing.” Lyra: “Really? That's amazing, Halo!” Halo: “Wibble!”
- Preserve Buck's existing dialogue. No gameplay changes, production changes or new mechanics authorized in this checkpoint. Historical adventure details, Holy Wibbles, precise shrine activation and recovery spring resistance remain open.

## Historical adventures checkpoint — 2026-12-28

- Approved original party: Bruce, Whiskerpaw, both of Silkena's parents, and their researcher friend. Whiskerpaw participates in rediscovering direct enhancement-stone absorption; the researcher is the stronger book scholar and initially seeks to continue DL's beneficial ambitions.
- Approved: DL encourages the researcher behind the scenes; already corrupted, he attacks Spireoak to overcome the guardian's obstruction of access to the natural anchor. The remaining four defeat him. Whiskerpaw's conventional healing fails; the researcher briefly regains clarity before dying. Exact dialogue and mechanism remain open.
- Approved: Spireoak proposes fusion after the battle. Bruce accepts out of protective selflessness. Spruce combines their names and is fundamentally Bruce with Spireoak's additional memories and guardian connection. Bruce's birthplace remains provisional.
- Approved: Chapter 3 Part 1 is a historical adventure led by Silkena's parents, introducing the party and earlier Flying Wibble encounters. Chapter 4 Part 1 continues that history with Bruce as lead, using playable stages and short cinematics to develop the research and its consequences. Exact stage order, duration, abilities and transitions remain open.
- The failed historical healing explains Whiskerpaw's surprise at Gaunt's purification and strengthens the significance of Radiant Blade and Paw of Unity. Whiskerpaw need not recognize all historical connections. Preserve Paw Quest 2 revelation boundaries.
- Open: researcher name/species, parental identities and roles, precise shrine activation and seal compromise, Wibble encounter details and rarity, fusion ritual, combat and progression mechanics. Earlier shrine reactivation is a working possibility only.
- See [mythology](mythology.md#the-historical-adventure) and [story and chapters](story-and-chapters.md). Documentation only.
