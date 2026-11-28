# Unresolved decisions and verification backlog

As of 2026-11-28, combat conversation mechanical proposals are approved as v1.0 working specifications, subject to playtesting. Later explicit project decisions take precedence. Missing values are not supplied by blanket approval.

| Area | Status | Needed |
|---|---|---|
| Characters | Missing details | Primary-stat item mapping, boost amounts, travel specials, recruitment level targets |
| Combat edge cases | Implementation detail | Combo interruption on KO, critical roll granularity, direct damage reduction ordering/minimum damage |
| Fleeing | Recovery needed | Normal difficulty exact probability/rule; post-flee retrigger protection duration |
| Monsters | Recovery needed | Higher corruption tier names, complete roster, encounter rates/group probabilities, individual stats and XP, bestiary unlocking |
| Chapter 1 | Recovery needed | Full quest flow, maps, NPCs, items, Gaunt stats and scripts |
| Chapter 2 | Provisional | Town elder/Tibbons employment and Gargle's village role |
| Chapter 3 | Clarify | Gargle3 encounter vs. true chapter boss; Leah cameo details |
| Chapter 4 | Contradiction | “First fight against Gargle” vs. earlier chapter fights; intended form/chronology |
| Final boss | Story detail | Merged/split forms and phase rules, shared battle counter, exact Paw of Unity unlock |
| Recovery | Clarify | Normal rounding and HP/MP scope, hard exceptions, initial checkpoint |
| Saving | Implementation detail | Import/export, versioning, exact save schema |
| UI | Recovery needed | HUD, battle layout, journal, touch controls, settings |
| Artwork | Recovery needed | Exact accepted source assets, portrait expressions, dimensions, animation frames and specials |
| Architecture | Recovery needed | Pages configuration, engine, actual file hierarchy, map data model, test implementation |
| Balance | Deferred to playtesting | Stat growth, damage, specials, targeting weights, enemy multipliers, BR reference profile and bands, XP pacing, simulation and actual playtest validation |

## Resolved in combat conversation

Character ratings and roles, Spruce HP bonus, 37 specials and costs, three combos, damage and healing rules, buff/debuff duration, initiative and targeting defaults, level cap and XP formulas, encounter model and archetypes, classification multipliers, saving slots/autosave, defeat and post-battle revival defaults, BR and simulation approach. See [combat](combat-and-progression.md), [characters](game-and-characters.md), and [saving](exploration-and-saving.md).

## Implementation guardrail

Approved working defaults may be implemented and adjusted after playtesting. Minor unspecified edge cases may use sensible explicitly documented defaults without another design discussion; do not represent them as recovered historical decisions. Preserve newer difficulty and story decisions. Do not invent missing historical values.

## Evidence limitations

Some historical messages are represented only by letter replies without matching option text. This register is not exhaustive; exact missing values require additional evidence or a new decision.
