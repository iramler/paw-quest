# XMAS-05 · Chapter 1 approved progression

Superseded for regular encounter pacing and base XP only by [Session 2](PLAYTHROUGH-2.md). Historical results below describe the previous trial.

**Owner approved: 2× regular enemy base XP.** The owner accepts the existing 64-seed Normal results below, not the higher sensitivity trials. Apply the award once, before the [approved individual rules](INDIVIDUAL_PROGRESSION.md). Scripted rewards, level modifiers, combat and thresholds stay unchanged. These pre-Gaunt expectations replace the former shortest-route Level 5 requirement.

| Normal route | Expected level before Gaunt |
|---|---|
| Shortest story route | Usually 4; occasional 3 is acceptable |
| Moderate exploration without both stones | Usually 4; occasionally 5 |
| Thorough exploration with both enhancement stones | Usually 5; occasionally 6 |
| Extensive grinding | 6 |
| Extreme grinding | 7 |

A player who rushes may need more exploration or fights to defeat Gaunt. Arrival level does not predict victory.

## Activation and acceptance

The owner authorized normal private V2 activation subject to compatibility. **Activation is blocked, not calibration.** The [Phase 2/3 gate](INDIVIDUAL_PROGRESSION.md#implementation-phases-and-acceptance) requires persistent records, rosters and compatible V2 saves. Chapter 1 can save independent active members, but dismissing a temporary member discards the record and re-recruitment creates a new one. Saves and battle continuations still use the Chapter 1 version-1 envelopes. The opt-in suspension validator checks XP participation; legacy fights without round history finish on shared XP. This is not full Phase 2/3 acceptance.

Keep `/v2/?dev=1&xmas05=1` and its slots isolated. Do not copy or overwrite experimental saves. Default private V2, production and preview are unchanged. Before activation, verify compatible records, save/reload and exactly-once suspended victory awards. The owner should check mobile commands and Back, portraits and results, perceived music balance, Buck rematches, departures and Let Go on physical devices, plus a full resource-limited Normal Chapter 1 playthrough including Gaunt.

## Regular enemy base XP

| Monster | Before | Approved 2× | Sensitivity trial only |
|---|---:|---:|---:|
| Green Blob | 10 | 20 | 40 |
| Sporeling | 20 | 40 | 70 |
| Green Bramble | 20 | 40 | 70 |
| Amber Blob | 31 | 62 | 105 |
| Buzzbloom | 31 | 62 | 105 |
| Cave Beetle | 31 | 62 | 105 |
| Autumn Bramble | 41 | 82 | 130 |
| Stumpcrusher | 41 | 82 | 130 |
| Iron Beetle | 51 | 102 | 140 |

Scripted rewards remain authored even for the same species. Buck awards zero. The owner approved fresh local seeds for ordinary private V2 rematches; explicit seeds replay exactly. No targeting changes or streak controls.

## Normal route evidence

64 seeds per row (42000–42063). Each pair is Lyra / Halo. XP is the lower sample median, not party XP. L:n denotes individual level and number of arrivals. Rolls are generated random groups; won excludes guards and retries. Fled means the whole group departed in the field. No player flight. Let Go counts as seen, not defeated; field departures make no bestiary entry, pending confirmation.

| Route | Rolls | Won | Fled | Let Go | Guards | Levels before Gaunt (Lyra / Halo) | Either below 5 / above 6 |
|---|---:|---:|---:|---:|---:|---|---:|
| direct | 6.81 | 6.81 | 0 | 0 | 0 | L3:1, L4:63 / L3:2, L4:62 | 64 / 0 |
| moderate | 10.11 | 10.02 | 0 | 0.09 | 0 | L4:61, L5:3 / L4:61, L5:3 | 61 / 0 |
| thorough | 18.08 | 15.81 | 0.05 | 2.22 | 2 | L5:50, L6:14 / L5:50, L6:14 | 0 / 0 |
| grind | 25.34 | 25.08 | 0.27 | 0 | 2 | L6:64 / L6:64 | 0 / 0 |
| extreme | 51.17 | 45.13 | 6.05 | 0 | 2 | L7:64 / L7:64 | 0 / 64 |

| Route | Gathering | Deep | Rocky | Before Gaunt | After victory¹ | After levels (Lyra / Halo) |
|---|---:|---:|---:|---:|---:|---|
| direct | 40/40 | 190/188 | 520/511 | 757/749 | 1507/1499 | L5:31, L6:33 / L5:33, L6:31 |
| moderate | 40/40 | 431/426 | 646/646 | 855/852 | 1604/1602 | L5:5, L6:59 / L5:5, L6:59 |
| thorough | 40/40 | 652/652 | 1205/1205 | 1417/1417 | 2000/2000 | L6:64 / L6:64 |
| grind | 40/40 | 699/699 | 1246/1246 | 1862/1862 | 2312/2312 | L7:64 / L7:64 |
| extreme | 40/40 | 699/699 | 1246/1246 | 2506/2506 | 2806/2806 | L7:26, L8:38 / L7:26, L8:38 |

¹ Apply Gaunt's full-participation, level-scaled scripted award on an assumed victory. No Gaunt fight or win-rate estimate. Level floors: 4 = 600 XP, 5 = 1,000, 6 = 1,500, 7 = 2,100, 8 = 2,800.

| Route | Session 1 rolls / pre-boss XP each | Trial median XP | Trial levels (Lyra / Halo) | Trial both ≥5 / either ≥7 |
|---|---:|---:|---|---:|
| direct | 13.7 / 673 | 1137/1132 | L4:5, L5:59 / L4:5, L5:59 | 59 / 0 |
| moderate | 20.67 / 905 | 1201/1201 | L5:64 / L5:64 | 64 / 0 |
| thorough | 37.53 / 1936 | 1678/1675 | L5:2, L6:62 / L5:2, L6:62 | 64 / 0 |
| grind | — | 2259/2259 | L7:64 / L7:64 | 64 / 64 |
| extreme | — | 2907/2907 | L8:64 / L8:64 | 64 / 64 |

The trial improves direct readiness at the cost of a nearly guaranteed level 6 for stone hunters and a level 7 grinding route. Even a flatter 70/89/95/99/103 sensitivity table by enemy level gave 52/64 direct pairs at 5+, 62/64 thorough at 6, and 63/64 grinders above 6. Do not change another parameter without owner direction. Under doubling, the extra ~26 opportunities between grinding routes yield only ~644 more median XP per hero; early grinding also forgoes the peaceful option. Comparing levels 5–7 against a level-4 foe gives 75%, 50%, 25%, then 10% from level 8 on.

## Reproduce

Run `node tools/simulate-xmas.mjs 64 double`; replace the mode with `old direct moderate thorough` for the baseline or `trial` for the sensitivity table. Seeds are paired across modes, not matched formations after pacing or RNG changes. These routes measure variability within a policy, not the distribution of human play styles.

Normal, level 1 and 0 XP each at the woodland entrance, after Halo joins. The fixture skips dialogue prerequisites. Shortest walkable paths between waypoints, real movement credits, map transitions, encounters, battle rounds, guard groups and enhancements. Direct follows exits; moderate adds workshop and hollow; thorough adds both stone guards and a deep-woods loop. These routes take Let Go when offered. Grinding instead fights every remaining group and repeats foothill laps until ≥24 or ≥50 random opportunities, so totals can overshoot. The coordinated policy starts fights at full resources; failed fights retry the same formation with continued combat RNG, no XP or checkpoint walking (0.09 retries per direct playtest run). No Buck, cave grinding or boss combat.
