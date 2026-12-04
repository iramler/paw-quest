# Gaunt’s Cave exploration route

**Status: Implemented on the integration branch.** The route links the Rocky Foothills through a single-floor cave to the preview boundary inside Gaunt’s chamber. Completion of the encounter and chapter remains [#45](https://github.com/iramler/paw-quest/issues/45).

```mermaid
flowchart TD
  F["Rocky Foothills · safe"] <--> O["Cave entrance and outer passages"]
  O <--> C["Splitstone Cavern"]
  C <--> T["Optional chest · Lyra +2 ATK"]
  C <--> D["Deep Cavern"]
  D <--> S["Quiet Spring · safe"]
  S <--> G["Gaunt’s chamber · safe preview"]
```

## Maps and encounters

Coordinates are zero-based tile indices. Each connector works both ways. Room entry puts Lyra and Halo one tile inside the room. The outer and central maps use the outer encounter table. The deep map has its own table. No wall, corruption effect, or safe-map step can trigger a fight. The two dungeon regions share one `gaunts_cave` visit. Transitions and safe maps preserve the current interval, and exiting to the woodland zone resets it. Once an interval is rolled it persists until it resolves, with encounters sampled from the region occupied when it triggers. Future purification can set the existing saved `radiantUnlocked` flag to suppress cave encounters and restore the standard theme. The route never awards that flag.

| From | Forward door | Entry on next map | Reverse door |
|---|---|---|---|
| Rocky Foothills | (27,9) | Outer (1,10) | Outer (0,10) |
| Outer Cave | (28,6) | Splitstone (1,11) | Splitstone (0,11) |
| Splitstone Cavern | (30,9) | Deep (1,9) | Deep (0,9) |
| Deep Cavern | (33,16) | Quiet Spring (1,8) | Quiet Spring (0,8) |
| Quiet Spring | (15,6) | Chamber (1,8) | Chamber (0,8) |

Splitstone’s treasure is on the north branch at (21,4), reachable from the west at (20,4). The deep passage bends south toward the spring. The spring occupies (7,7) and activation checks in at (7,8). The chamber reserves open ground for Gaunt (12,6), Angel (15,8), Lyra (9,8) and Halo (8,8). A sign at (13,7) identifies the preview boundary. Remove its `gaunt_boundary` data and interaction when the actual encounter is ready. Backtracking remains free.

The initial 6–8 outer and 7–9 deep intervals produced about 13.7 cave fights and roughly 34 total fights on a direct Normal run. Most parties arrived at Level 6. **Working default:** uniform 9/10/11 successful steps in both regions. Each table preserves the approved marginal distributions. A is Amber Slime, B Cave Beetle, I Iron Beetle. Percentages are group weights.

| Region | Group combinations and probabilities | Expected XP per fight |
|---|---|---:|
| Outer and Splitstone | AA 10%, AB 40%, BB 10%, ABB 32%, AAB 8% | 64.80 |
| Deep | AB 12%, BB 12%, BI 6%, ABI 30%, BBI 6%, BII 16%, ABB 7%, BBB 1%, ABBI 7%, BBBI 3% | 90.72 |

## Saving, rewards and presentation

- The optional **Strength Stone** name is provisional. The existing enhancement animation and permanent stat calculation give Lyra +2 ATK. Reward ownership is recorded as `cave_treasure` on the existing treasure list. It is applied on the award page, saved when the sequence finishes, and persists on defeat. The chest has no guard or progression requirement.
- The separate `cave_spring` uses the same recovery path as the woodland spring. Easy restores all resources with unlimited uses. Normal adds half the maximum per resource, rounded up and capped, and records one use per visit even when the party is full. Hard cannot use the spring or set a checkpoint there. A successful use sets the checkpoint; a defeat resets the visit and interval and restores the party under the existing rules.
- The version 1 format retains position, resources, party progression, treasure flags, recovery checkpoint, spring use and encounter state. Existing Willowbrook and Woodland saves remain valid. A Foothills save at the old approach tile (26,9) can step into the cave or interact while facing the mouth. The cave is open to all levels after the existing woodland story gate.
- *Secrets of the Deep* carries across ordinary cave maps and regular battles. The chamber selects its existing medium-corruption mix. Its return passage restores standard cave music, and exiting the cave restores the forest track. Purification and its live transition remain future integration work.
- Cave exploration uses the existing rock floor, crag, moss, chest and spring art on a generated collision mask, with progressively darker purple shading and wisps. The existing provisional Mode D cave battle backdrop and beetle sprite are reused, with a muted treatment for Iron Beetle. Final cave tiles, walls and landmarks, the final battle backdrop, distinctive beetle art, and boss and captive artwork remain [#41](https://github.com/iramler/paw-quest/issues/41) work. Corruption is visual only.

## Reproducible routes and boss arrival fixtures

Run `node tools/simulate-cave.mjs 300 42000` from the repository root. The default coordinated policy uses the production combat engine and spends MP on Power Slash, selected area attacks and reactive healing. It uses the woodland and cave springs when available and retries from the checkpoint after defeat. No route uses the boss, manual saves, or voluntary home recovery. The direct run follows the shortest routes between doorways and springs. The cave treasure route detours to (20,4) and opens the chest. The exploration route walks from the deep entrance to (22,8), back to (5,9), then continues to the spring. The combined route also challenges the optional woodland boar. The Level 4 challenge route successfully flees or retries fleeing from ordinary cave encounters once the party reaches Level 4. Encounter counts include defeats, escapes and retraced paths, and exclude the scripted boar. Quantiles below are empirical and include only runs that reached the indicated endpoint.

For boss development, run `node tools/cave-arrival-fixtures.mjs /tmp/paw-quest-arrivals`. It generates and validates 24 version 1 save files at `gaunt_room` (4,8). These combine levels 4, 5 and 6, the Heartstone plus each optional reward combination, and full or partial resources (75% HP and 50% MP, rounded up). All fixtures reflect a used Normal spring, retain a cave counter and include the matching optional treasure flags. Import through the usual Load menu. The files are developer fixtures, and the game exposes no shortcuts. Compare these controlled starts with the route-generated distribution rather than treating each controlled combination as a typical arrival.

## Seeded results

All seven profiles reached the chamber in all 300 runs using seeds 42000–42299. Ranges below are p10 / median / p90. Counts in parentheses beside encounter distributions are means. XP is cumulative per party member.

| Route | All regular fights | Cave fights | Entry levels | Entry XP | Chamber levels | Chamber XP | Runs with any / cave defeat |
|---|---:|---:|---|---:|---|---:|---:|
| Normal direct | 29/29/30 (30.05) | 10/10/10 (9.97) | L3 70, L4 230 | 567/648/720 | L5 260, L6 40 | 1296/1404/1521 | 17 / 0 |
| Normal cave chest | 31/32/33 (32.37) | 12/12/13 (12.29) | L3 70, L4 230 | 567/648/720 | L5 76, L6 224 | 1440/1548/1692 | 17 / 0 |
| Normal deep backtrack | 33/33/34 (34.06) | 14/14/14 (13.98) | L3 70, L4 230 | 567/648/720 | L5 1, L6 296, L7 3 | 1647/1764/1917 | 17 / 0 |
| Normal both treasures | 31/33/34 (33.34) | 12/12/13 (12.37) | L3 8, L4 292 | 630/693/783 | L5 33, L6 267 | 1494/1602/1746 | 26 / 0 |
| Normal L4 challenge | 29/29/30 (30.05) | 10/10/10 (9.97) | L3 70, L4 230 | 567/648/720 | L4 300 | 612/648/720 | 17 / 0 |
| Easy direct | 29/29/30 (30.05) | 10/10/10 (9.97) | L3 70, L4 230 | 567/648/720 | L5 260, L6 40 | 1296/1404/1521 | 17 / 0 |
| Hard direct | 29/30/44 (31.92) | 10/10/10 (10.24) | L3 67, L4 222, L5 11 | 567/648/747 | L5 236, L6 56, L7 8 | 1314/1413/1638 | 42 / 13 |

These HP and MP summaries are absolute values. Maximums vary by level and upgrades, with the full distributions included in the simulator output. The Hard spring is unavailable.

| Route | Lyra before spring HP / MP | Halo before spring HP / MP | Lyra at chamber HP / MP | Halo at chamber HP / MP |
|---|---|---|---|---|
| Normal direct | 91/98/120 · 0/1/8 | 54/69/99 · 32/35/38 | 106/106/120 · 13/14/22 | 88/88/100 · 35/35/38 |
| Normal cave chest | 94/119/120 · 0/3/16 | 63/99/100 · 35/38/38 | 106/120/120 · 14/17/28 | 88/100/100 · 35/38/38 |
| Normal deep backtrack | 112/116/120 · 0/2/3 | 85/94/99 · 38/38/38 | 120/120/120 · 14/16/17 | 100/100/100 · 38/38/38 |
| Normal both treasures | 98/119/120 · 0/3/16 | 79/99/100 · 37/40/40 | 106/120/120 · 14/17/28 | 88/100/100 · 37/40/40 |
| Normal L4 challenge | 81/88/91 · 24/24/24 | 43/64/75 · 33/33/33 | 92/92/92 · 24/24/24 | 76/76/76 · 33/33/33 |
| Easy direct | 92/98/120 · 2/2/20 | 56/70/99 · 32/35/38 | 106/106/120 · 26/26/28 | 88/88/100 · 35/35/38 |
| Hard direct | 32/63/100 · 0/2/2 | 1/17/78 · 2/2/20 | 32/63/100 · 0/2/2 | 1/17/78 · 2/2/20 |

The direct Normal route averaged 30.05 regular fights. Most parties reached the chamber at Level 5, but the chest detour often moved them into Level 6. The Level 4 challenge route reached the room at Level 4 on every seed because it began escaping regular fights after reaching that level. Lyra’s median 14 MP at the chamber and Hard’s low resources are useful first boss-integration cases. Measure human path length, use of Specials and retreat decisions in [#47](https://github.com/iramler/paw-quest/issues/47). These runs establish neither boss balance nor art acceptance.

## Verification and follow-up

The regression suite checks reversible cave transitions, reachable staging and interactions, successful-step encounters, suspended counters, the approved groups, the optional one-time reward, recovery and defeat, version 1 saves and music selection. Chromium tested desktop and emulated landscape touch with valid staged saves and real game controls. Keyboard, pointer, touch and a simulated standard controller exercised the cave route. Checks included a real cave battle, chest acquisition, Normal recovery preserved on reload, Hard spring behavior and chamber crossfade selection. No browser errors or failed asset requests were observed. Physical input and audible mixing remain for acceptance.

Ready for [#45](https://github.com/iramler/paw-quest/issues/45) to wire the confrontation and reserved actors into the chamber, align defeat staging with [#39](https://github.com/iramler/paw-quest/issues/39), commit purification only after the approved sequence and verify the return to Willowbrook. [#43](https://github.com/iramler/paw-quest/issues/43) owns physical listening, including the live purification transition.
