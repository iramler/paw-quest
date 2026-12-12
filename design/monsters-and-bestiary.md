# Monsters, bestiary and encounters

Source: full Monsters & Bestiary conversation, 2026-11-27; consolidated 2026-11-28. See [combat](combat-and-progression.md) for numerical engine defaults and [artwork](artwork-and-interface.md) for later approved visuals.

## Redesigned Chapter 1 bestiary

Animals are intelligent inhabitants. Sporelings, Buzzblooms and Stumpcrushers are ordinary woodland monsters. Regional corruption can make them more aggressive. Green and Amber Blobs are gelatinous monsters. Halo and Angel belong to the separate, intelligent magical species called Wibbles. Cave Beetles and Iron Beetles naturally bear crystals. The ancient network remains unexplained.

| Original Willowbrook | Redesigned Chapter 1 |
|---|---|
| Green Slime | Green Blob |
| Amber Slime | Amber Blob |
| Shadow-Touched Squirrel | Sporeling |
| Shadow-Touched Songbird | Buzzbloom |
| Shadow-Touched Boar | Stumpcrusher |
| Green Bramble, Autumn Bramble | Same identities with approved new sprites |
| Cave Beetle, Iron Beetle | Same identities with distinct approved crystal-bearing sprites |

Brookside’s Stumpcrusher guards the Spiritstone, which grants Halo +2 maximum MP. Rocky Foothills’ Beetle Nest contains one Iron Beetle and four Cave Beetles and guards the Mightstone. The redesigned cave has no routine encounters. The bestiary records each species under its existing internal key, presents artwork after a defeat, and reveals numerical statistics after 20 defeats. See the [approved asset archive](approved-assets/monsters/chapter1/README.md) and the [redesigned bestiary descriptions and visuals](chapter1-monster-refresh-implementation.md).

The earlier roster and descriptive concepts below document the original Willowbrook edition and historical working balance proposals.

## Approved framework

Three narrative origins: naturally hostile, corrupted animals, intentional antagonists. Defeated corrupted animals are rescued, not killed; all three tiers are rescuable and award normal XP and bestiary credit. Naming: Shadow-Touched (1), Corrupted (2), Shadowbound (3). Severity increases from influence to control to near-total takeover. Shared family sprites/animations with palette swaps; no fixed variant count; generally stronger later variants with role-based exceptions. Unique boss art allowed. No spiders; bats, rabbits, mushrooms and other candidate families not selected for Chapter 1.

Flexible archetypes, internal fixed levels, generated baseline stats/XP with individual overrides. No player-level scaling; story milestones may change regional encounter tables, otherwise retain earlier enemies. Use existing numerical ratings and classification multipliers in combat document: Balanced corresponds to Standard, Bruiser to Brute, Guardian to Armored; Striker, Support and Swarm unchanged. Specialist replaces the conceptual Caster label (no magical damage distinction); Disruptor uses approved working ratings HP 6, MP 6, ATK 5, DEF 6, SPD 4. These label mappings are editorial reconciliation, not new numerical approvals. No elemental or physical/magical damage distinctions, no evasion. Single-target or all-target abilities, no identical-species group targeting. Shared ability mechanics with distinct names/animations/parameters; custom boss scripts permitted. Ordinary early enemies use random ability selection and uniform random targets; later enemies may use weighted conditional abilities and strategic targeting. Existing party target weights are available for more sophisticated AI, not mandatory for early ordinary enemies; Guardian's Call override retained. Rescale eligible ability weights; sufficient MP required. No regular enemy healing in Chapter 1.

## Chapter 1 roster

Approved identities, roles and specials; regular enemy internal levels are approved working defaults (2026-11-28), subject to playtesting, not final values. Qualitative stats are design intent. All ordinary Chapter 1 AI random. Exact HP/MP/ATK/DEF/SPD, XP, special costs/multipliers and effects are approved working defaults in the numerical sections below.

| Enemy | Level (working default) | Role | Qualitative stats | Special |
|---|---:|---|---|---|
| Green Slime | 1 | Balanced | Low HP/ATK, average SPD | None |
| Amber Slime | 3 | Guardian | Moderate durability, low ATK/SPD | None |
| Shadow-Touched Squirrel | 2 | Striker | Low HP, high SPD | None |
| Green Bramble | 2 | Disruptor | Moderate HP, low ATK/SPD, average DEF | Tangled Vines: Entangled for one action opportunity |
| Autumn Bramble | 4 | Disruptor | Moderate HP/ATK, average DEF, low SPD | Tangled Vines; Thorn Whip: enhanced single-target damage |
| Shadow-Touched Boar | 4 | Bruiser | High HP/ATK, average DEF, low SPD | Reckless Charge: 1× party-wide damage and temporary self DEF reduction |
| Cave Beetle | 3 | Guardian | Moderate HP/ATK, high DEF, low SPD | None |
| Iron Beetle | 5 | Guardian | Moderate HP/ATK, very high DEF, low SPD | Harden Shell: temporary self DEF increase and ATK reduction |
| Shadow-Touched Songbird | 3 | Striker | Low HP/ATK, high SPD | None |
| Gaunt | 5 | Major boss | 380/20/52/44/30; 600 XP | Wing Buffet; squeezes Angel to heal himself |

Slimes, brambles and beetles naturally hostile; squirrel, boar and songbird corrupted; Gaunt unwilling corruption victim with cleansing resolution; see [Chapter 1](chapter-1.md#gaunt). Iron Beetle appears deeper in Gaunt's cave. No blue slime. Later art names Bramble Branch and Woodland Bird identify the same families, not additional enemies. Later approved art overrides early palette sketches (including robin-like bird and crystalline beetle); Autumn Bramble and Iron Beetle still need runtime palette variants. Gaunt's corrupted and cleansed states are not separate regular encounters.

## Bestiary descriptions — approved Chapter 1

- **Green Slime:** Often mistaken for a harmless puddle, these little creatures are surprisingly territorial. Their favorite battle tactic is bouncing into things and hoping for the best.
- **Amber Slime:** These slimes have absorbed so much tree sap that their bodies have become unusually tough. Unfortunately, being harder to squish hasn't made them any smarter.
- **Shadow-Touched Squirrel:** Normally more interested in collecting acorns than fighting adventurers, these squirrels have become unusually aggressive. Freeing them from the shadow might be easier than convincing them to share their nuts.
- **Green Bramble:** These wandering bushes are easily mistaken for ordinary shrubbery. Adventurers who try to walk past them often find themselves tied up in unexpected problems.
- **Autumn Bramble:** Despite their beautiful autumn colors, these prickly creatures are anything but pleasant. They particularly dislike being mistaken for piles of leaves.
- **Shadow-Touched Boar:** Normally content to dig around for roots and berries, these boars have started charging at anything that moves. Unfortunately, standing perfectly still doesn't seem to help much either.
- **Cave Beetle:** These stubborn beetles spend their days crawling through dark tunnels. Their sturdy shells make them difficult to defeat, although turning around seems to be an equally difficult task for them.
- **Iron Beetle:** Their shells are so tough that miners have occasionally mistaken them for valuable ore. The beetles are considerably less enthusiastic about this discovery than the miners.
- **Shadow-Touched Songbird:** Their cheerful morning songs have been replaced by angry chirps and squawks. The rest of the forest would greatly appreciate having its usual musicians back.

Gaunt description not recovered; narrative motivation and battle script in [Chapter 1](chapter-1.md). Tone: playful, short, tactical hints, no future spoilers; serious where appropriate.

## Later variants — approved family/tier existence; mechanics provisional

Corrupted and Shadowbound Squirrel (Striker), Boar (Bruiser), Songbird (proposed Support). Corrupted Squirrel: Acorn Toss (enhanced single-target damage); Shadowbound Squirrel special TBD. Boar higher-tier specials TBD. Corrupted Songbird: Restorative Song (single ally healing); Shadowbound Songbird: Chorus of Shadows (all living enemy allies healing). Higher-tier levels, chapters, numerical values and AI details provisional.

Draft descriptions retained from accepted family proposals:
- **Corrupted Squirrel:** The spreading darkness has made these expert acorn collectors stronger and more aggressive. Their aim is remarkably good, especially considering how little time they spend practicing.
- **Shadowbound Squirrel:** Almost completely consumed by darkness, these squirrels barely remember their peaceful woodland lives. Somewhere beneath that shadow is a little creature that just wants to collect acorns again.
- **Corrupted Boar:** The darkness has made these stubborn creatures even stronger and considerably less reasonable. Trees, rocks, and adventurers are all equally unwelcome obstacles.
- **Shadowbound Boar:** Driven by darkness, these powerful boars charge through the wilderness without ever stopping to forage. Freeing one might be the only way to save both the boar and the surrounding trees.
- **Corrupted Songbird:** The darkness has given these birds a strange new song that restores the strength of nearby monsters. Unfortunately, they insist on singing it during battles.
- **Shadowbound Songbird:** Their haunting melodies echo through the wilderness, strengthening creatures under the shadow's influence. Somewhere within them, the memory of a much happier song remains.

## Bestiary and rewards — approved

Exploration menu entry; save persistent discovery and defeat counts, individual entries grouped by family. First defeat unlocks full entry: artwork, name, description, count, maximum HP/MP, abilities, tactical characteristics and XP reward. No elemental weaknesses/resistances. Further victories increment count, no grinding for unlocks. Undiscovered question-mark entries suggested, not explicitly approved. Monsters award XP only, no random drops or currency; permanent boosts from treasure chests (including possible post-boss chests) and quest completion. The shared party XP total receives the full summed encounter XP, including when participating members are KO; no XP for fleeing. General pacing guidelines retained; Chapter 1 has no quest XP and individual XP is approved below.

Current save and journal code records discovery and defeat counts. The full reference above is Approved design with implementation and final discovery/disclosure decisions pending. [Battlefield inspection](battle-interface.md#party-status-and-enemy-information) provides a general description, approximate health, active effects and observed abilities only. The older full-entry bestiary design is a separate decision to reconcile before expansion.

## Encounters — approved

Weighted predesigned groups with random quantities/composition; mixed species from beginning; maximum six enemies including summons/bosses. Overlapping adjacent habitats; stronger monsters initially uncommon, weaker ones gradually less frequent; no deliberately rare Chapter 1 encounters. Fixed enemy stats across difficulty; difficulty changes recovery/fleeing, not XP or monster stats. No preemptive attacks or ambushes at any difficulty.

Approved ordinary encounters: configurable randomized step threshold per zone; count successful movement only in encounter-enabled areas, not menus/interactions. Persist counter and threshold across screens in same zone and save/load; reset on zone change, any victory (including scripted), successful flee or party defeat. Example 12–25 steps remains illustrative. Visible scripted bosses, mini-bosses, treasure guards and story encounters require deliberate interaction unless mandatory story scripts initiate automatically; no contact-triggered ordinary enemies. The redesigned Chapter 1 preview also permits fleeing from Stumpcrusher and the Beetle Nest.

Flee is party-wide, independent of all stats. Easy 100% first attempt; Normal 75%, 90%, 100% on attempts 1, 2, 3; Hard 75% each attempt, no guarantee. Reset attempts each battle. Failure forfeits party round; enemies act. Success retains HP/MP losses except KO allies revive at 1 HP; no XP. Gaunt and scripted tutorial battles lock fleeing. The original Willowbrook edition keeps its earlier scripted restrictions.

## Provisional regional plan (not map requirements)

| Zone | Candidate enemies | Typical / max group |
|---|---|---|
| Village outskirts | Green Slime, Squirrel | 1 / 2 |
| Outer woodland | Green Slime, Squirrel, Green Bramble, Songbird | 1–2 / 2 |
| Deep woodland | Amber Slime, Autumn Bramble, Boar, Songbird | 2 / 3 |
| Outer cave | Amber Slime, Cave Beetle | 2 / 3 |
| Deep cave | Cave Beetle, Iron Beetle | 2–3 / 4 |
| Gaunt chamber | Gaunt | Boss |

All animal entries above refer to tier 1. Chapter 1 conceptual map recovered in [Chapter 1](chapter-1.md): lower/middle/upper trail, one-time tier-1 boar chest guard (ordinary boar stats), safe foothills, branching cave with deeper Iron Beetle and preboss spring; cave permanently safe after Gaunt. Earlier hornets/moles superseded by this roster. Earlier regional plan superseded by approved marginal targets below; exact group tables and step rates remain open. Global cap six is approved. Existing BR/EDR and XP pacing defaults retained. Prototype can use explicitly labeled temporary enemy values; production Chapter 1 needs concrete encounter tables and event implementation, but final tuning need not precede sandbox implementation.

## Data-driven implementation direction

Monster data: ID/name, family, palette, internal level, archetype, classification, description, optional specials/AI and stat/XP overrides. Shared mechanics; no new engine code for ordinary variants. Exact JSON schema and palette production workflow not locked; later artwork proposal favors pre-generated PNGs rather than requiring runtime recoloring.

## Chapter 1 regular enemy stats — approved working defaults (2026-11-28)

Exact implementation values override generated archetype baselines; fixed across difficulty. Boar guard uses ordinary boar stats. Final tuning deferred to simulation/playtesting.

| Enemy | Level | HP | MP | ATK | DEF | SPD |
|---|---:|---:|---:|---:|---:|---:|
| Green Slime | 1 | 30 | 0 | 13 | 13 | 9 |
| Shadow-Touched Squirrel | 2 | 29 | 0 | 19 | 13 | 16 |
| Green Bramble | 2 | 39 | 9 | 13 | 17 | 9 |
| Amber Slime | 3 | 62 | 0 | 13 | 34 | 9 |
| Shadow-Touched Songbird | 3 | 35 | 0 | 16 | 15 | 20 |
| Cave Beetle | 3 | 62 | 0 | 20 | 34 | 9 |
| Autumn Bramble | 4 | 57 | 11 | 20 | 26 | 12 |
| Shadow-Touched Boar | 4 | 82 | 6 | 33 | 23 | 10 |
| Iron Beetle | 5 | 86 | 6 | 23 | 49 | 11 |

XP approved below; regular special parameters approved below.

## Approved Chapter 1 regular specials and AI (2026-11-28)

All specials cost 3 MP. Tangled Vines: no damage, guaranteed Entangled for one action opportunity, uniform conscious non-entangled target. Thorn Whip: 1.5× single-target physical damage. Reckless Charge: 1× damage to all conscious party members, then own DEF −25%. Harden Shell: own DEF +50%, ATK −50%, no damage; nonphysical. Stat modifiers follow standard three-round nonstacking rules. Green Bramble basic/vines 70/30; Autumn Bramble basic/vines/whip 40/30/30; Boar basic/charge 70/30; Iron Beetle basic/shell 70/30; others basic only. Renormalize eligible actions, including MP and status restrictions; uniform conscious targets. Chapter 1 teaches simple strategies via enemy behavior, not coordinated AI. Values subject to playtesting.

Working playtest profile (2026-11-30, supersedes 500/30/60/50/35): Gaunt L5 HP/MP/ATK/DEF/SPD 380/20/52/44/30, 600 XP per participating hero, all difficulties. Angel is a targetable nonhostile enemy-side combatant, L3 50/12/5/20/10, zero XP, critical-hit immune (reusable property default false). Enemy-side AoE includes Angel. Wibble costs 0 MP and has no mechanical effect; dialogue reflects remaining MP proportion, from nervous to exhausted (exact text adjustable). Gaunt basic targets a uniform conscious hero; Wing Buffet is 1× physical damage to all conscious heroes, 4 Gaunt MP, no secondary effect. Forced healing restores 17.5% of Gaunt max HP (67 with the revised HP, rounded upward), consumes his turn and 3 Angel MP, no Gaunt MP or hardcoded use cap; four uses at initial MP, consecutive uses allowed, Angel's own turn unaffected. At action time: above 50% HP basic/Buffet 80/20; at or below 50% with sufficient Angel MP heal 100%; otherwise basic/Buffet 20/80. Insufficient Buffet MP defaults to basic. Victory requires Gaunt KO and Angel conscious. Angel KO interrupts pending actions and takes priority over simultaneous Gaunt KO; scripted unavoidable enraged Wing Buffet knocks out both heroes, normal defeat/checkpoint recovery and encounter reset. Not a playable second phase. No fleeing. Numerical balance pending simulation/playtesting; opening warning and exact dialogue pending.

## Chapter 1 XP and encounter pacing — approved working defaults (2026-11-28)

Regular enemy fixed XP (+50% approved 2026-11-30): Green Slime 9; Shadow-Touched Squirrel 18; Green Bramble 18; Amber Slime 27; Shadow-Touched Songbird 27; Cave Beetle 27; Autumn Bramble 36; Shadow-Touched Boar 36; Iron Beetle 45. This supersedes the 6 × internal level baseline. Guard boar matches the ordinary boar’s 36 XP and guards Halo +2 MP. Gaunt still awards 600 XP. No separate Chapter 1 quest XP.

| Region | Group size weights (1/2/3/4 enemies, %) | Target species frequencies (%) |
|---|---|---|
| Lower woodland | 70/30/0/0 | Green Slime 75, Squirrel 25 |
| Middle woodland | 30/60/10/0 | Green Slime 30, Squirrel 30, Green Bramble 25, Songbird 15 |
| Upper woodland | 10/60/30/0 | Squirrel 10, Green Bramble 15, Songbird 15, Amber Slime 20, Autumn Bramble 25, Boar 15 |
| Outer cave | 0/60/40/0 | Amber Slime 45, Cave Beetle 55 |
| Deep cave | 0/30/60/10 | Amber Slime 20, Cave Beetle 50, Iron Beetle 30 |

Animal names refer to Shadow-Touched variants. Normal targets are marginal frequencies for weighted predefined groups, not independent random draws. Chapter 1 ordinary cap four, engine cap six unchanged. Expected XP per encounter from these marginals: 14.625, 29.97, 62.37, 64.8, 90.72 respectively (arithmetic recalculated). Approximate target 30 regular battles across woodland and cave before Gaunt on Normal (supersedes 45), no mandatory grinding; exact group tables and step thresholds calibrated with map geometry and simulation. No fixed quota. Difficulty-specific adjustments not newly approved.


### Gaunt balance — 2026-11-29
Historical level-6 benchmark, superseded by the level-5 profile. User approved 17.5% max HP per forced heal (then 88 HP), superseding 20%; all other mechanics unchanged. Working default pending human playtesting. Normal fully restored level 6 with mandatory +5 HP: specials 45.5%, coordinated 62.6% wins; level 7: 99.3%, 98.3%. At 75% MP and full HP coordinated wins 11.8% and 96.9%, respectively. 1,000 trials per configuration, seeded heuristic policies, not optimal play. Level 5 victory not expected; level 6 challenging, level 7 forgiving. Early NPC should explain penalty-free defeat and suggest gaining experience; exact placement/dialogue pending. Full dungeon pacing and human playtests remain open.

### Historical Woodland launch balance — superseded 2026-11-30

Runtime tables in `src/data/encounters.json` match the approved group-size proportions and per-monster marginal frequencies exactly. Initial uniformly randomized intervals are 4–5 steps in Lower and Middle and 6–8 in Upper. A drawn threshold carries forward across maps in the woodland zone, including a safe Foothills visit; the current region selects the next group and a new threshold is sampled on the next encounter-enabled step after a reset. Upper groups spread higher-pressure enemies across parties while retaining the approved marginals.

The production-engine simulation used seeds 42000–42199, a fixed attack/heal policy, and 200 runs per route and difficulty. All 1,200 reached the cave entrance with retries. These are implementation baselines for human playtesting.

| Difficulty and route | Regular battles | Party level at cave | XP each | Runs with defeat | HP / MP at cave |
|---|---:|---:|---:|---:|---:|
| Normal direct | 33.28 | 4.00 | 711 | 31/200 | 96% / 68% |
| Normal guard branch | 35.87 | 4.11 | 770 | 45/200 | 95% / 71% |
| Easy direct | 29.92 | 3.87 | 648 | 6/200 | 97% / 99% |
| Easy guard branch | 31.75 | 3.97 | 694 | 14/200 | 95% / 99% |
| Hard direct | 40.28 | 4.27 | 841 | 81/200 | 65% / 31% |
| Hard guard branch | 44.69 | 4.34 | 913 | 126/200 | 65% / 41% |

Normal direct exits Lower at mean level 1.62 and Middle at 2.82. Mean peak HP/MP loss was 60%/87% on that route; the scripted guard was won in 195 of 200 Normal detour runs. Most Normal direct defeats occurred in Upper Woodland before the spring. Easy and Normal routes used the approach spring once. Hard used none. Human players can flee or return home voluntarily, both absent from this policy. Keep the combined ~45-battle target open until the cave is connected; the direct Normal mean leaves roughly 12 encounters for the cave under these conditions. No changes to the approved enemy or hero numerical settings.

### Revised Woodland playtest baseline — 2026-11-30

New Lower and Middle thresholds are 6/7/8 successful steps with weights 2/1/1 (mean 6.75). Upper uses a uniform 9–12 steps (mean 10.5). These are the exact 50% mean increases from the previous 4.5 and 7.0. Region-specific group weights are unchanged. See the Chapter 1 target for the remaining cave encounter budget.

Paired seeded simulation used 300 seeds from 42000 per route and difficulty, with the same instrumented simulator on the previous and revised builds. Runs retried after defeat. The attack/heal policy did not use Flee or voluntary home visits. All runs in the table reached the cave entrance. For a reproducible revised run use `node tools/simulate-trail.mjs 300 42000`; append `- specials` to test the second policy.

| Difficulty and route | Regular battles old → new | XP per hero old → new | Mean arrival level old → new | Runs with defeat old → new |
|---|---:|---:|---:|---:|
| Normal direct | 33.22 → 20.08 | 708 → 648 | 4.00 → 3.77 | 49 → 17 |
| Normal guard detour | 36.74 → 20.97 | 788 → 704 | 4.13 → 3.97 | 82 → 26 |
| Easy direct | 30.00 → 20.08 | 649 → 648 | 3.87 → 3.77 | 13 → 17 |
| Easy guard detour | 32.18 → 20.93 | 703 → 703 | 3.97 → 3.97 | 31 → 25 |
| Hard direct | 39.31 → 20.84 | 820 → 669 | 4.24 → 3.81 | 115 → 29 |
| Hard guard detour | 44.61 → 22.61 | 912 → 742 | 4.34 → 4.04 | 194 → 61 |

The revised Normal direct route averaged 7.37 Lower, 7.64 Middle and 5.07 Upper battles, including retries. Region exit XP averaged 101, 326 and 648, at levels 1.42, 2.71 and 3.77. Exit MP averaged 86%, 97% and 99%, up from 62%, 50% and 68%. The mean deepest post-battle loss fell from 60% to 45% for HP and from 87% to 30% for MP. The more conservative coordinated policy averaged 10.85% → 11.83% Specials per run on the direct route; the Specials-oriented policy averaged 12.55% → 20.97%. Absolute Special counts fell as the number of battles fell.

Before the level-5 boss revision, the following two woodland pacing builds used the same Gaunt profile. The 1,000-trial per cell coordinated benchmarks (seed 42, Normal, mandatory +5 HP, full HP) for levels 6/7 were 62.6%/98.3% at full MP, 11.8%/96.9% at 75% MP, and 0.2%/88.0% at 50% MP. The cave route is still pending, so the benchmarks use specified resources and the woodland arrival measurements stop at the cave mouth. Tune the roughly ten remaining battles on the connected cave route and verify level-6 MP at Gaunt. The revised direct woodland arrival level is slightly below target on average.

### Progressive disclosure preview

The production Bestiary shows seen and defeated counts, description after a sighting, and observed abilities. Twenty individual defeats of an ordinary enemy species reveal all of its ordinary base combat statistics and XP. This supersedes the first-defeat entry scheme and the optional three-defeat preview. Legacy counts are retained. Gaunt and the captive remain special cases pending design review. Battle inspection disclosure is unchanged. See the [December 5 pass](december-5-playtest.md).

## Sessions 9–10 playtest XP and pacing

The previous 9/18/27/36/45 XP values are superseded for this playtest by 10/20/31/41/51. The guarded boar also awards 41. Gaunt still awards 600 XP, and previously earned XP is unchanged. See the [matched-seed calibration](december-6-finale.md#matched-seed-balance).
