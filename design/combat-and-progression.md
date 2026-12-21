# Combat, monsters and progression

**V2 progression:** the owner-approved [individual progression specification](v2/INDIVIDUAL_PROGRESSION.md) supersedes shared XP and its associated recruitment, cap, and KO rules in the future opted-in V2 edition. This document remains the original Chapter 1/legacy reference until that specification is enabled.

Use the [battle interface specification](battle-interface.md) for commands, ordering of presentation, and accessibility. This document governs mechanics and numerical defaults.

## Approved decisions

- Side-view battles inspired by Final Fantasy 1 supersede the earlier Dragon Quest-style battle presentation. Monsters occupy the left facing right; heroes occupy the right facing left.
- Combat should allow the player to think through battle order.
- Fleeing must not be based on one specific character.
- Flee chance depends on difficulty: Easy 100%; Hard 75% on each attempt. Normal: 75%, 90%, 100% on attempts 1, 2, 3. See [monster and encounter rules](monsters-and-bestiary.md) for full behavior.
- Corrupted animals are to be saved rather than treated simply as creatures to kill.
- Use three tiers of animal corruption, with Shadow-touched as the lowest tier. The approved artwork sheets establish the names: Shadow-Touched (tier 1), Corrupted (tier 2), Shadowbound (tier 3).
- Corrupted animal names should identify their corruption state, subject to the agreed tier naming scheme.
- No spiders; use cave beetles instead.
- Squirrels, boars, woodland birds, bramble beasts/branches, cave beetles, and slimes are established enemy concepts. Random group composition is preferred over overly scripted encounters.
- Slime artwork uses a single base sprite with palette swaps. Green and amber are established colors; do not use blue.
- Cave Beetle has approved crystalline features; corrupted animal designs use progressively darker fur/plumage, violet undertones, markings and aura (see artwork).
- No regular Chapter 1 enemy heals. Songbirds are approved; higher-tier support abilities are provisional. See [complete roster and bestiary](monsters-and-bestiary.md).

## Boss-specific decisions

- Gaunt: provide a recovery spring immediately before the fight on Easy/Normal; on Hard it is dried up and unavailable. Single-phase boss; basic single-target attack, Wing Buffet targets entire party, special involves squeezing Angel and healing himself. See [Chapter 1](chapter-1.md#gaunt) for approved purification/unlock sequence and approved AI, healing, stats, XP and scripted defeat rules.
- Chapter 3: the chapter's true boss is defeated, reforms, then is defeated by a scripted combo involving Silkena and Tibbons. Tibbons attempts to save the others and nearly fails, prompting Silkena to combo.
- Chapter 4: corrupted Spruce is the mid-chapter boss and joins after defeat; the party defeats Gargle, contributing to his jealousy and full corruption.

## Combat rules — approved v1.0

Traditional turn-based combat; select all party actions before resolution. Primary commands are Attack (single target, free), Special (MP), Defend (free) and Flee (party-wide). Combination selection follows the [battle interface rules](battle-interface.md#combination-attacks). No equipment, weapon upgrades or conventional combat consumables; permanent stat-boost items remain an exception (see game-and-characters). No elemental affinities or separate physical/magic defenses. HP, MP, ATK, DEF, SPD are the five stats. Specials unlock automatically and remain available.

Damage = max(1, round((effective ATK - 0.5 × effective DEF) × ability multiplier × R × C)), with R in [0.90, 1.10], C = 2 on a critical hit (5% chance), otherwise 1. No misses or evasion. All percentage-based healing and recovery (including revival, combos, enemy healing and HP/MP recovery) rounds upward, capped at maximum. Healing is deterministic, percentage of recipient maximum HP, capped at max HP, independent of ATK; ordinary healing excludes KO allies. Revival succeeds 100%. Healing specials usable during exploration.

Buffs/debuffs last three rounds including casting round; same-stat effects do not stack, stronger takes precedence, reapplication refreshes duration, effects expire at combat end. Tibbons can buff himself. Bosses susceptible to stat debuffs; immune to Silken Cocoon. SPD affects initiative only.

Defend stances activate at round start before actions; Paw of Unity retains first action priority. All other actions including Spruce specials and enemies use effective SPD at round start; ties random, SPD changes affect next round, other effects immediate. Regular combos use the slowest participant’s effective SPD and consume both turns. This Approved rule supersedes faster-participant initiative, which remains in the current engine. Recheck eligibility immediately before execution. Failed combinations consume actions without consuming MP. KO cancels pending actions; defeated enemy targets automatically retarget living enemies. Early ordinary enemies target uniformly at random; later weighted targeting may use these existing defaults. Target weights Lyra 3, Halo 1, Tibbons 2, Silkena 2, Spruce 4; normalize over conscious present members. Guardian's Call overrides single-target enemy attacks, not AoE.

## Character specials — approved baseline

For visual treatment and availability in the animation preview, see [Battle animations](battle-animations.md).

Damage multipliers refer to standard damage against each target. Multi-hit attacks use 1× per hit. Party healing targets conscious allies unless explicitly revival. MP costs are per use.

### Lyra
| Level | Special | Effect | MP |
|---:|---|---|---:|
|1|Sweeping Slash|All enemies 0.75×|3|
|3|Heal|One ally 40% HP|3|
|5|Power Slash|One enemy 1.8×|4|
|10|Whirlwind|All enemies 1.25×|6|
|14|Greater Heal|One ally 80% HP|6|
|20|Healing Wave|Party 30% HP|10|
|25|Blade Storm|All enemies 2×|12|

### Halo
| Level | Special | Effect | MP |
|---:|---|---|---:|
|1|Heal|One ally 40% HP|3|
|3|Holy Light|One enemy 2×|3|
|5|Healing Wave|Party 30% HP|6|
|9|Greater Heal|One ally 80% HP|5|
|12|Revive|One KO ally 50% HP|8|
|16|Radiant Burst|All enemies 1.75×|7|
|19|Greater Revive|One KO ally 100% HP|12|
|22|Greater Healing Wave|Party 60% HP|10|
|26|Miracle|Full party HP including revival, not MP|18|

### Tibbons
| Level | Special | Effect | MP |
|---:|---|---|---:|
|1|Quick Strike|One enemy 1.5×|2|
|4|Double Strike|One enemy 2 hits|4|
|7|Encourage|One ally +100% ATK|3|
|11|Triple Strike|One enemy 3 hits|6|
|15|Rally|Party +50% ATK|6|
|20|Rapid Assault|One enemy 4 hits|9|
|25|Relentless Fury|One enemy 5 hits|12|

### Silkena
| Level | Special | Effect | MP |
|---:|---|---|---:|
|1|Silk Burst|All enemies 1×|3|
|4|Silken Cocoon|One enemy immobilized 3 rounds; breaks on damage; bosses immune|3|
|7|Sticky Web|All enemies −25% ATK, −50% SPD|4|
|11|Silk Storm|All enemies 1.5×|6|
|15|Tangled Web|All enemies −50% ATK, −75% SPD|6|
|19|Shatter|All enemies −50% DEF|6|
|25|Web of Destruction|All enemies 2.5× then −50% ATK, −50% DEF, −75% SPD|18|

Stat debuffs succeed 100%, including bosses.

### Spruce
| Level | Special | Effect | MP |
|---:|---|---|---:|
|1|Heavy Blow|One enemy 1.75×|2|
|4|Fortify|One ally +100% DEF|3|
|7|Ground Slam|All enemies 1.25×|4|
|11|Guardian's Call|Self redirects enemy single-target attacks; +50% DEF|4|
|15|Protect|Party +50% DEF|6|
|20|Crushing Blow|One enemy 3×|7|
|25|Unbreakable|Party 75% incoming damage reduction|12|

## Combos — approved

- Radiant Blade (Lyra + Halo): one enemy, 2× Lyra standard damage + 1× Halo standard damage; party heals 10% max HP. 3 MP each. Unlocked by scripted purification after Gaunt's defeat in Chapter 1.
- Silken Ambush (Tibbons + Silkena): all enemies, per enemy 2× Tibbons standard damage + 1× Silkena standard damage; −25% ATK and −50% SPD for three rounds. 2 MP each. Chapter 3 scripted unlock at the conclusion: normal boss victory, reformation, Tibbons's near-failed rescue, and Silkena's combo intervention defeating the boss without a second player-controlled battle.
- Both regular combos require conscious participants and sufficient MP, consume both turns, no cooldown or usage cap. Spruce has no regular combo.
- Paw of Unity: all five conscious, 0 MP, once per battle, available starting round 5, consumes all five turns, always first. Late-game story unlock. Execution order: Silkena applies −50% ATK, −50% DEF, −75% SPD to all enemies; Tibbons grants party +100% ATK then deals 5× single-target damage; Lyra deals 5× to all enemies; Halo fully heals party HP; Spruce grants party 75% damage reduction. Effects last three rounds, normal nonstacking rules. Intended to virtually secure final victory, not negated by a surprise counter or additional villain.

## Progression — approved working coefficients

See [character ratings](game-and-characters.md). For rating r and level L, stat = round(start + (L−1) × growth).

| Stat | Start | Growth |
|---|---|---|
| HP | 10+5r | 2r |
| MP | 5+2r | 0.25r |
| ATK | 5+2r | r |
| DEF | 5+2r | r |
| SPD | 5+r | 0.5r |

Spruce has 1.5× maximum HP. Global level cap and Chapter 1 cap both configurable, initially 30; effective cap is the lower of global and chapter cap. XP stops at cap, excess discarded; never reduce existing levels retroactively. XP to next level = 100L; cumulative XP = 50L(L−1). The party shares one total XP value and one level. It earns the full encounter award once, including when some members are KO, and recruits join at the party’s level. The present engine tracks equivalent per-hero XP, and the approved single-bar presentation is pending. Bosses award XP; quests may award XP in later chapters but not Chapter 1; no XP for fleeing or unsuccessful encounters. Level-up recovery and revival depend on difficulty (see approved rules below). Avoid mandatory grinding on normal; harder modes may require more.


## Chapter 1 progression targets — approved working defaults (2026-11-28)

Normal is the primary balance reference. The working targets are Willowbrook departure 1, Lower Woodland 1–2, Middle Woodland 2–3, optional guard 3, Upper Woodland 3–4, Rocky Foothills and cave entrance 4, deeper cave 4–5, Gaunt 5–6, and chapter completion 6–7. Balance Gaunt around level 5 Lyra and Halo with the mandatory +5 HP and neither optional upgrade. Power Slash and Healing Wave unlock at level 5. Level 5 should be reachable through ordinary exploration. Level 4 is a challenge attempt, level 6 more forgiving, and level 7+ relatively easy. These supersede the level-6 reference, former milestone targets, and level-6 unlocks.

Permanent upgrades use fixed additive bonuses after intrinsic growth modifiers; see [approved upgrade magnitudes and application rules](game-and-characters.md#permanent-upgrade-magnitudes--approved-working-defaults-2026-11-28).

## Encounter design — approved baseline

Ordinary encounters use randomized successful-step thresholds by zone; visible scripted encounters (bosses, mini-bosses, guards, story) require deliberate interaction unless automatically initiated by mandatory story scripts. The redesigned Chapter 1 preview allows fleeing from Stumpcrusher and the Beetle Nest using the usual difficulty rates. Gaunt and any scripted tutorial battles lock fleeing. The original Willowbrook scripted restrictions still apply. Random group composition, fixed regional levels and no player scaling retained. See monsters-and-bestiary.md.

| Archetype | HP | MP | ATK | DEF | SPD |
|---|---:|---:|---:|---:|---:|
|Standard|6|4|6|6|6|
|Brute|9|2|9|5|3|
|Armored|8|2|5|10|3|
|Striker|4|4|8|4|10|
|Specialist (formerly Caster)|4|9|8|3|6|
|Support|5|10|3|5|8|
|Swarm|3|2|4|3|7|
|Disruptor|6|6|5|6|4|

Balanced/Standard, Bruiser/Brute and Guardian/Armored are equivalent labels for existing templates; Disruptor template approved 2026-11-28 as a playtest-adjustable working default. Support template does not establish a Chapter 1 support monster. Generate baseline stats from assigned level and archetype using progression formulas, then apply configurable multipliers:

| Stat | Ordinary | Elite | Mini-boss | Major boss |
|---|---:|---:|---:|---:|
|HP|0.75|2|5|10|
|MP|0.50|1|2|3|
|ATK|0.65|0.85|1.10|1.25|
|DEF|0.75|0.90|1|1.10|
|SPD|0.80|0.90|1|1|

Ordinary 0–2 specials (Chapter 1 roster explicitly includes basic-attack-only enemies), 1–3 rounds; elite 2–3 specials, 3–5 rounds; mini-boss 4–7 rounds; major boss 3–5 specials, 6–10 rounds. Maximum six enemies including bosses and summons. General group-size guidelines opening 1–2, early 2–3, middle 3–4, late 3–5; specific Chapter 1 regional distributions and ordinary cap of four supersede these guidelines locally. AI weighted random, conditional (e.g. healing below 30% as illustrative), or scripted by round/HP. No instant death, permanent status effects, MP drains or enrage timers; selected future powerful attacks may use optional preparation phases with time to respond. Ordinary attacks and the existing Gaunt battle retain their current behavior. Fleeing unavailable for all scripted encounters; difficulty rules above govern ordinary encounters; no XP and retain HP/MP losses except KO allies revive at 1 HP on successful flee.

## Internal balancing — approved approach, unvalidated calibration

BR = O × T, O = max(1, ATK − 0.5 DEF_ref), T = HP / max(1, ATK_ref − 0.5 DEF). EDR = sum enemy BR / sum party BR. Reference opponent at same level; exact reference profile unspecified. Initial bands: trivial 0–0.15, easy 0.15–0.30, standard 0.30–0.50, challenging 0.50–0.75, mini-boss 0.75–1.00, major boss 1.00–1.50. Internal only. BR omits healing, buffs, speed, MP, AoE and action economy.

Use actual engine for Monte Carlo simulation (1,000 trials suggested), compare basic attacks, reasonable specials and coordinated strategies. Track win rate, rounds, KO, HP/MP consumption. Initial targets ordinary 99%+ wins and 1–3 median rounds; major boss 90–95%+ wins and 6–10 rounds. All coefficients and targets are playtest-adjustable, not validated.

XP pacing guidelines: ordinary 10–15%, difficult 20–30%, mini-boss 40–60%, major boss 75–100%, major quest 25–50% of next-level XP; fixed rewards, not dynamic scaling.

## Monster rewards and battle openings

Monsters award XP only; no random drops or currency. Permanent stat boosts are chest/quest rewards. No preemptive attacks or ambushes. See [monster design](monsters-and-bestiary.md) for exact roster, bestiary, encounter and flee rules.

## Remaining details

See [unresolved decisions](unresolved-decisions.md). Blanket approval authorizes sensible implementation defaults, but does not establish combo interruption behavior, critical roll granularity, damage reduction ordering, exact BR reference profile or captive-safe automatic retarget behavior. Chapter 1 regular enemy and Gaunt/Angel stats are approved working defaults; see the numerical sections in monsters-and-bestiary.md and below.

## Entangled — approved shared status (2026-11-28)

Physical restraint blocks basic attacks and physical specials, permits innate powers (including Holy Light), healing and nonphysical support. No separate damage types or defenses. Applies to party and enemies, nonstacking, duration ability-defined, clears on KO/battle end. Tangled Vines lasts one action opportunity: if pending physical action is blocked it fails without MP cost; otherwise applies to next opportunity if target already acted. Already-entangled targets ineligible for Vines. Chapter 1 physical: Defend, basic attacks, Sweeping Slash, Power Slash, Tangled Vines, Thorn Whip, Reckless Charge; nonphysical: Heal, Holy Light, Healing Wave, Harden Shell. Radiant Blade blocked if Lyra restrained (working implementation default). Flee unaffected. Silkena web interactions and boss vulnerability deferred to relevant chapter; existing specials unchanged. A conscious Entangled hero always has Wait available. A KO or fully incapacitated hero skips the opportunity automatically under the applicable status rules.

## Gaunt encounter-specific combat rules — approved

Working playtest profile (2026-11-30, supersedes 500/30/60/50/35): Gaunt L5 HP/MP/ATK/DEF/SPD 380/20/52/44/30, 600 XP per participating hero, all difficulties. Angel is a targetable nonhostile enemy-side combatant, L3 50/12/5/20/10, zero XP, critical-hit immune (reusable property default false). Enemy-side AoE includes Angel. Wibble costs 0 MP and has no mechanical effect; dialogue reflects remaining MP proportion, from nervous to exhausted (exact text adjustable). Gaunt basic targets a uniform conscious hero; Wing Buffet is 1× physical damage to all conscious heroes, 4 Gaunt MP, no secondary effect. Forced healing restores 17.5% of Gaunt max HP (67 with the revised HP, rounded upward), consumes his turn and 3 Angel MP, no Gaunt MP or hardcoded use cap; four uses at initial MP, consecutive uses allowed, Angel's own turn unaffected. At action time: above 50% HP basic/Buffet 80/20; at or below 50% with sufficient Angel MP heal 100%; otherwise basic/Buffet 20/80. Insufficient Buffet MP defaults to basic. Victory requires Gaunt KO and Angel conscious. Angel KO interrupts pending actions and takes priority over simultaneous Gaunt KO; scripted unavoidable enraged Wing Buffet knocks out both heroes, normal defeat/checkpoint recovery and encounter reset. Not a playable second phase. No fleeing. Numerical balance pending simulation/playtesting; opening warning and exact dialogue pending.

Chapter 1 fixed enemy XP and regional group-size/species targets: see monsters-and-bestiary.md. Normal target approximately 30 regular battles across woodland and cave before Gaunt (supersedes 45). No separate quest XP. General XP pacing bands are guidelines, not constraints overriding approved Chapter 1 values.

## Defend command — approved 2026-11-29
All playable characters may Defend from level 1, at zero MP, without a target. Consumes the action opportunity at round start before speed-based actions, doubles effective DEF multiplicatively with temporary modifiers for the current round only, permits critical hits, can be repeated, and is blocked while Entangled. An already-entangled hero attempting Defend receives no stance and loses the next speed-ordered action opportunity; restraint applied after a successful stance persists to the next opportunity without canceling existing protection. No generic enemy Defend. Supersedes earlier no-Defend decision. Automated and browser verification pending.

## Contextual Wait — approved 2026-12-02

Wait replaces Defend for a conscious Entangled hero. It consumes the normal speed-ordered action opportunity, costs zero MP and requires no target. It grants no bonus or recovery. It does not cleanse Entangle. Tangled Vines still expires at the end of its one action opportunity. The shared engine accepts Wait explicitly, and the shared battlefield exposes it in production and the sandbox. Field-compatible restorative Specials are documented in [Exploration and saving](exploration-and-saving.md#field-specials).

## Future shared status effects — 2026-11-29
User identified Mute (blocks spells), Paralyze (blocks all actions), and possible Sleep (like Paralyze, but ends when hit). Mute and Paralyze are future design directions; Sleep is provisional. No Chapter 1 implementation or enemy assignment authorized. Durations, application chances, immunities, removal rules, stacking, interaction with party-wide fleeing and combos, and exact spell classification remain unresolved. For Sleep, clarify whether any hit or only damaging hits wake the target. Extend action metadata to distinguish spells from other nonphysical actions when needed; do not infer that all nonphysical abilities are spells. Existing Entangled rules unchanged.

### Historical level-up recovery — 2026-11-29 (Normal MP rule superseded 2026-11-30)
Approved: Easy fully restores HP/MP; Normal fully restores HP and adds only the increase in maximum MP; Hard adds only the increases in maximum HP/MP. Apply total growth across multiple levels, capped at new maxima. KO heroes leveling up revive under the same rules (Hard minimum 1 HP); KO heroes not leveling up revive at 1 HP after victory. Permanent upgrades unchanged; explicit story recovery remains independent. Supersedes universal full restoration. Manual Gaunt baseline: L6 +5 HP defeat round 14 (122 boss HP); L7 +5 HP victory round 14; L6 no upgrade victory round 16 and level 7. All four Angel heals used each time; Angel unharmed. No boss balance changes. Simulation and browser verification pending.

### Radiant Blade MP cost revision
Approved working default: 3 MP per participant (supersedes 2 each). Rationale: cost sharing with Halo's larger MP pool while limiting repeated use and preserving independent actions. Damage, healing, unlock and action consumption unchanged. Post-purification encounter-chain balance remains to be tested; Gaunt unchanged.


### Gaunt balance — 2026-11-29
Historical level-6 benchmark, superseded by the level-5 profile. User approved 17.5% max HP per forced heal (then 88 HP), superseding 20%; all other mechanics unchanged. Working default pending human playtesting. Normal fully restored level 6 with mandatory +5 HP: specials 45.5%, coordinated 62.6% wins; level 7: 99.3%, 98.3%. At 75% MP and full HP coordinated wins 11.8% and 96.9%, respectively. 1,000 trials per configuration, seeded heuristic policies, not optimal play. Level 5 victory not expected; level 6 challenging, level 7 forgiving. Early NPC should explain penalty-free defeat and suggest gaining experience; exact placement/dialogue pending. Full dungeon pacing and human playtests remain open.

### Current Chapter 1 playtest recovery — 2026-11-30

Easy restores full HP and MP on level-up. Normal restores full HP and adds the ceiling of 50% of the new maximum MP for each level gained, capped at that level’s maximum. This replaces Normal’s MP-growth-only rule. Hard restores only the increases in the maximum HP and MP. KO heroes leveling up revive under these rules, with at least 1 HP on Hard. After victory, KO heroes who did not level up revive with 1 HP. Spring, home and defeat recovery retain their existing rules. XP earned before the revision is preserved.

### Level-5 Gaunt balance benchmarks

Run `node tools/simulate-gaunt-revision.mjs 1000 42` for paired seeds with the previous and revised profiles. The simulation uses the production engine and equips only mandatory +5 HP for the reference cases. These are tactical heuristics, with results awaiting human playtesting.

| Reference and starting resources | Coordinated wins | Specials-heavy wins | Mean rounds on a coordinated win | Party MP spent per coordinated attempt |
|---|---:|---:|---:|---:|
| Previous L6, full HP/MP | 62.6% | 45.5% | 14.7 | 59.8 |
| Revised L5, full HP/MP | 85.9% | 84.0% | 13.4 | 52.5 |
| Previous L6, full HP / 75% MP | 11.8% | 3.2% | 14.9 | 45.4 |
| Revised L5, full HP / 75% MP | 40.9% | 13.6% | 14.3 | 41.7 |
| Revised L5, 75% HP / 75% MP | 13.3% | 3.3% | 14.0 | 42.0 |

At full HP/MP the revised coordinated policy won 0% at level 4, 99.9% at level 6, and 100% at levels 7–8. Both policies target Gaunt exclusively, so Angel survived every run; the separate captive-KO tests verify the scripted loss. With revised L5 full HP and 75% MP, the optional +2 ATK raised coordinated wins to 60.4%, +2 MP to 54.6%, and both to 71.6%. At full resources the corresponding rates were 90.6%, 87.3%, and 90.8%.

A spring applied to 50% HP / 25% MP gave the same results as full HP / 75% MP using the exact rounded recovery. Starting the spring much more depleted (25% HP / 10% MP) gave a 3.7% L5 coordinated win rate. These are projected starts until the cave is connected. The main risks are low MP on arrival and the steep level-4 floor, which warrants human tactical testing.
