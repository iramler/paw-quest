# Unresolved decisions and verification backlog

As of 2026-11-28, combat conversation mechanical proposals are approved as v1.0 working specifications, subject to playtesting. Later explicit project decisions take precedence. Missing values are not supplied by blanket approval.

| Area | Status | Needed |
|---|---|---|
| Characters | Missing details | Primary-stat item mapping, boost amounts, travel specials, recruitment level targets |
| Combat edge cases | Implementation detail | Combo interruption on KO, critical roll granularity, direct damage reduction ordering/minimum damage |
| Fleeing | Recovery needed | Normal difficulty exact probability/rule; post-flee retrigger protection duration |
| Monsters | Recovery needed | Complete gameplay roster and chapter/tier assignments, encounter rates/group probabilities, individual stats and XP, bestiary unlocking |
| Chapter 1 | Recovery needed | Full quest flow, maps, NPCs, items, Gaunt stats and scripts |
| Chapter 2 | Provisional / open | Town elder and Tibbons employment; village introduction and Gargle's researcher/helper role; shrine revelations and special unlocks; timing and nature of Gargle's experiments, link to animal behavior, boss form, defeat and transition; maps and scripts |
| Chapter 3 | Open story and encounter details | One or both of Silkena's parents as former companions; Leah parental restriction and cameo details; dog village customs; Gargle2/Gargle3 combat requirements, fleeing actor and transition; true boss identity, reformation, combo choreography, maps and quest progression |
| Chapter 4 | Contradiction | “First fight against Gargle” vs. earlier chapter fights; intended form/chronology and exact boss placement |
| Chapter 4 | Open story and encounter details | Forest maps, quest progression, enemies, Spruce's knowledge of corruption, boss stats and abilities, recruitment level, Gargle transformation script; Flora introduction not approved here |
| Final boss | Provisional scratchpad concept | Two-phase merged/split sequence with toad defeat gated by all other forms is recorded; confirm final adoption, individual forms, damage immunity vs. 1 HP floor, shared battle counter, exact Paw of Unity unlock | 
| Alice | Open character and artwork details | Quest/chapter placement, game installment, story and gameplay role, personality, final concept approval and production assets |
| Recovery | Clarify | Normal rounding and HP/MP scope, hard exceptions, initial checkpoint |
| Saving | Implementation detail | Import/export, versioning, exact save schema |
| UI | Recovery needed | HUD, exact battle layout geometry and menus, journal, touch controls, settings |
| Artwork | Recovery needed | Source asset retrieval/verification, final dimensions, portrait expressions, animation frames and specials; extraction, alpha cleanup, orientation, alignment, manifest, binary upload and engine verification; Angel/Halo final assets and Angel battle placement/targeting; purification effects |
| Architecture | Recovery needed | Pages configuration, engine, actual file hierarchy, map data model, test implementation |
| Balance | Deferred to playtesting | Stat growth, damage, specials, targeting weights, enemy multipliers, BR reference profile and bands, XP pacing, simulation and actual playtest validation |

## Resolved in combat conversation

Character ratings and roles, Spruce HP bonus, 37 specials and costs, three combos, damage and healing rules, buff/debuff duration, initiative and targeting defaults, level cap and XP formulas, encounter model and archetypes, classification multipliers, saving slots/autosave, defeat and post-battle revival defaults, BR and simulation approach. See [combat](combat-and-progression.md), [characters](game-and-characters.md), and [saving](exploration-and-saving.md).

## Resolved in monster artwork conversation

15 approved concept designs across seven families (including both Gaunt states); green/amber only, single slime master with palette swaps; three corruption names and visual progression; Cave Beetle crystals; side-view orientation (monsters left/right-facing, heroes right/left-facing); Angel visible in Gaunt battle, Halo palette-swap approach, final assets deferred. Chapter 1 monster concept design complete, not production complete. Proposed 256 × 256 / 512 × 512 canvases and asset paths are not final requirements.

## Resolved in Chapter 2 scratchpad

Whiskerpaw's dual assignment; Lyra and Halo's new woodland route with comically easy returning enemies; Tibbons as treasure hunter and link to the main region; Angel Slime Shrine first, Gargle boss arc second; contrast between understanding innate powers and seeking powers not naturally possessed; no forest guardian. Village meeting and detailed motivation/experiment scripts remain provisional. No new numerical specifications.

## Resolved in Chapter 3 scratchpad

Silkena introduction and family connection; innocent preteen Aang–Katara-inspired chemistry with Tibbons; canine village humor; Leah cameo and relative age; no Flora; Gargle2 early and Gargle3 late; separate true boss following fleeing sequence; normal victory, reformation, Tibbons's near-failed rescue and Silkena's scripted combo intervention unlocking Silken Ambush. No new numerical mechanics; existing combo values retained.

## Resolved in Chapter 4 scratchpad

Forest guardian chapter; Corrupted Spruce as mid-chapter boss, followed by immediate recruitment after cleansing; Gargle defeated and driven by jealousy to willingly embrace full corruption; stop corruption without revealing its true nature (Dark Lord reserved for Paw Quest 2). No new numerical specifications. Encounter chronology remains unresolved.

## Implementation guardrail

Approved working defaults may be implemented and adjusted after playtesting. Minor unspecified edge cases may use sensible explicitly documented defaults without another design discussion; do not represent them as recovered historical decisions. Preserve newer difficulty and story decisions. Do not invent missing historical values.

## Evidence limitations

Some historical messages are represented only by letter replies without matching option text. This register is not exhaustive; exact missing values require additional evidence or a new decision.
