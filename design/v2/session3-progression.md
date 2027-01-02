# Session 3 • Arrival at Gaunt (private Christmas playtest only)

Ship **100% ordinary, 200% authored guards**, 75% encounter rate. Only the guard encounters get the bonus: 41 → 82 base for Stumpcrusher, 195 → 390 for the Nest. Scale each foe against each actor's starting level and round up once after combining participation. No bonus for the same species elsewhere, Gaunt (600 base), practice, retreat or letting go. No noncombat XP. Recompute guard policy on resume, not previously earned XP.

## Matched comparison

Normal, 128 seeds (42000–42127), actual walking, current tables and weak-foe rules. Counts where **both** reach level 5 or higher. Same ordinary 100% and encounter policy in every column.

Detour | 100% | 150% | 200% | 250%
---|---:|---:|---:|---:
Stumpcrusher only | 0 | 3 | 6 | 12
Nest only | 2 | 61 | 127 | 128
Thorough, both | 128 | 128 | 128 | 128

200% makes the harder nest worthwhile without pushing most thorough parties to 6. The early guard is one lower-value foe, not a swarm. The route adds about eight rolls but earlier levels also reduce later rewards. Even 250% rarely gets both to 5 there and makes the nest nearly deterministic. Prefer one rule, not different bonuses to force parity. Follow the geographic order (Brookside before the Foothills); reversing would require a separate backtrack with extra encounters, not a matched-order comparison.

## Selected setting

Counts by level among arrivals. XP and extra XP from below-target scaling are p05/median/p95 (same fights, not a counterfactual playthrough). Rolls include departures and Let Go; battles exclude both and guards. Retries are means per arrival. After = Lyra levels if victorious.

Route | Arrival levels Lyra / Halo | XP Lyra / Halo | Rolls / ordinary fights / retries | Boost Lyra / Halo | After
---|---|---|---|---|---
direct | L3:90 L4:37 / L3:95 L4:32 | 489/579/672 / 474/566/661 | 9.96 / 9.96 / 0.2 | 79/109/144 / 76/107/144 | L5:127
moderate | L3:4 L4:124 / L3:4 L4:124 | 620/697/759 / 612/697/759 | 15.04 / 14.99 / 0.02 | 62/84/106 / 64/84/107 | L5:112 L6:16
moderate-boar | L4:122 L5:6 / L4:122 L5:6 | 840/920/993 / 837/917/993 | 22.88 / 21.43 / 0 | 49/70/92 / 49/70/92 | L6:128
moderate-beetle | L4:1 L5:127 / L4:1 L5:127 | 1013/1080/1147 / 1016/1080/1147 | 14.95 / 14.65 / 0.3 | 115/138/179 / 115/138/181 | L6:128
flee | L3:94 L4:34 / L3:97 L4:31 | 456/556/667 / 452/555/667 | 15.04 / 15.04 / 0.09 | 61/86/112 / 61/87/113 | L5:127 L6:1
thorough | L5:107 L6:21 / L5:108 L6:20 | 1373/1449/1520 / 1373/1449/1519 | 27.91 / 25.8 / 0 | 44/63/78 / 44/62/78 | L6:128
grind | L6:24 L7:104 / L6:25 L7:103 | 2048/2131/2190 / 2048/2132/2187 | 52.91 / 51.06 / 0 | 44/62/78 / 44/62/78 | L7:128
extreme | L7:128 / L7:128 | 2383/2470/2540 / 2384/2470/2540 | 78.74 / 70.44 / 0 | 44/62/78 / 44/62/78 | L7:93 L8:35

One direct seed stalled in Deep Woodland (100 attempts), excluded; no other stalls. Optional routes collect their stone. Moderate visits workshop and hollow; thorough adds both guards and a woodland loop. Flee attempts every third ordinary fight; grind/extreme fight weak groups and add at least 24/50 rolls. Full HP/MP before each fight and retry, coordinated policy and 60-round limit isolate progression. These are route scenarios, not estimates of the player mix or real time spent healing.

## Gaunt, separately

Victories out of 128 fresh Normal starts per cell, same-level pair at full resources without stone bonuses (42000–42127). Target Gaunt, not Angel. Use the production scripted encounter and resolve the awakening. Basic attacks only; specials spends MP on attacks and heals; coordinated conserves MP and shares emergency healing. No human adaptation or retry learning.

Level | Basic | Specials | Coordinated
---|---:|---:|---:
3 | 0 | 0 | 0
4 | 0 | 0 | 0
5 | 0 | 98 | 106
6 | 10 | 128 | 128

**Risk:** Even level 4 can be a wall under these policies. Test a first attempt at 4 and 5 before considering any other tuning. Arrival XP does not imply victory. A win compresses non-grinding routes to 5–6; returning encounters may feel easier. Angel still joins at level 1, gets no retroactive guard or Gaunt credit, and retains the same capped catch-up and conscious-round rules. Full regular XP helps on wins; stronger allies can still cause departures or Let Go instead. Later escort difficulty was not modeled here.

## Reproduce

```sh
for p in 100 150 200 250; do
  GUARD_PERCENT=$p node tools/simulate-xmas.mjs 128 calibrate moderate-boar moderate-beetle thorough
done
node tools/simulate-xmas.mjs 128 calibrate
```

JSON lines include both heroes at each milestone, stall locations, encounter and retry means, catch-up, XP splits, post-victory estimates and the separate Gaunt outcomes. Historical modes remain separate.
