# Chapter 1 encounter audit · January 1, 2027

The private progression profile uses `/v2/?dev=1&xmas05=1`. Its saves remain separate. See [generated populations](ENCOUNTERS.md), [individual rules](INDIVIDUAL_PROGRESSION.md) and [Session 2](PLAYTHROUGH-2.md).

## Baseline and distance

V2 at 2b55988 already includes Christmas 01–04, individual progression, weaker enemies leaving, Let Go, Playthrough 1 travel and finale corrections, Session 2A rewards, bestiary and shrine work, and 2B battle timing. The previous interruption was resolved. Session 2 supersedes the 2× trial. The original enemy and encounter JSON blobs match 22b7106, before 846a7d7 introduced the half-rate trial. Original regular rewards of 10, 20, 31, 41 and 51 become 8.50, 17, 26.35, 34.85 and 43.35 once. The per-enemy level factor still reaches 200% at four or more levels behind. Participation and the final ceiling follow the individual rules. No change to scripted rewards.

Seed 42000, 20,000 eligible moves per terrain per map, level 1. Counts measure field rolls independently of combat. Both sides of purification yielded identical V2 counts. The starting V2 and revised rates are equal. The comparison below uses the original pre-purification pace.

| Areas | Main trail original → V2 | Side path original → V2 |
|---|---:|---:|
| Entrance, Brookside, Gathering | 1111 → 816 | 2229 → 1638 |
| Deep, Foothills | 320 → 240 | 1271 → 952 |

Integer rounding explains the small deviations from 75%. Elapsed time and input speed add no credit. A successful eligible tile earns credit in quarters. Existing thresholds persist. Changes of zone clear the counter. Scripted travel can defer one pending group. Weak departures and releases reduce battles or XP independently of roll frequency.

## Normal routes

Run `node tools/simulate-xmas.mjs 128 session2 direct moderate thorough grind flee`. Seeds 42000–42127 per route. Start after recruitment with both heroes at level 1. Follow walkable routes using actual movement, travel, combat and XP logic. Moderate includes workshop and hollow detours. Thorough adds both guards, stones and exploration. Grinding adds at least 24 field rolls. Flee uses the moderate path and tries once every third regular battle (mean 3.66 escapes). Restore HP and MP before each attempt, use coordinated commands, retry the same group up to 100 times. No Gaunt fight is simulated.

Results below condition on arrival. Counts use level × frequency, with Lyra then Halo. Ranges give the 5th, 50th and 95th sample percentiles.

| Route | Arrived | Random groups | Deep entry | Foothills entry | Gaunt entry | Gaunt XP | Median bonus XP |
|---|---:|---|---|---|---|---|---|
| direct | 117 | 9–10–11 | 1×3, 2×114 / 1×5, 2×112 | 2×32, 3×85 / 2×37, 3×80 | 3×114, 4×3 / 3×114, 4×3 | 432–505–583 / 422–499–583 | 98 / 99 |
| moderate | 128 | 14–15–16 | 2×82, 3×46 / 2×83, 3×45 | 3×128 / 3×128 | 3×40, 4×88 / 3×45, 4×83 | 546–620–677 / 531–618–677 | 84 / 83 |
| thorough | 128 | 27–28–29 | 3×124, 4×4 / 3×124, 4×4 | 4×115, 5×13 / 4×116, 5×12 | 5×128 / 5×128 | 1134–1209–1264 / 1134–1209–1264 | 74 / 77 |
| grind | 128 | 52–53–54 | 3×124, 4×4 / 3×124, 4×4 | 4×116, 5×12 / 4×117, 5×11 | 6×128 / 6×128 | 1801–1894–1986 / 1801–1894–1986 | 74 / 77 |
| flee | 128 | 14–15–16 | 2×122, 3×6 / 2×123, 3×5 | 2×31, 3×97 / 2×31, 3×97 | 3×124, 4×4 / 3×124, 4×4 | 403–485–584 / 387–478–584 | 80 / 79 |

At Gathering Grounds both are level 1 on all arrivals. Bonus XP compares each actual victory with that same victory without below-target multipliers. It retains penalties and participation and does not replay later fights at different levels. The two heroes differed in arrival XP on 37 direct, 19 moderate, 12 thorough, 12 grinding and 24 fleeing runs.

Eleven direct runs stalled in Deep Woodland before the changed population. This is a limitation of a fixed strategy and route, not a player failure estimate. Direct arrivals usually miss level 4 (600 XP) and about one third of moderate arrivals miss it too. Review early Deep Woodland group difficulty and compare modest early XP changes offline before changing live rewards. Do not tune to deliberate training or assume an automatic Gaunt victory.

## Legacy findings

1. **Fixed defects.** Both late maps previously selected the same beetle-free table. The only ordinary beetle groups belonged to retired cave maps. The nest flag only controls the guard. All nine regular species now occur outdoors. The simulation's old 24-roll total could be met before training began. Training now counts additional rolls.
2. **Removed.** Replaced the old map-to-tier lookup with map-keyed populations. Dropped the duplicate interval fallback and stale progression warning. To extend the system, register the map and population, or explicitly list a safe map in the validation test. Regenerate the reference.
3. **Preserved.** Classic terrain names still serve classic travel, spring checkpoints, developer fixtures and shared formation templates. Old cave tables validate suspended battles. Preserve previous nest groups, cave relocation, deferred scene aliases, old quest flags and separate save namespaces. No asset or release deletion.
4. **Deferred.** Classic encounter previews in the shared UI, older route tools, historical tuning reports and parallel classic navigation paths warrant separate review before retirement. No evidence justified deleting story flags or future boundaries. Recheck fractional movement credit when introducing new controls.
