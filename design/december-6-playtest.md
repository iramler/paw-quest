# Chapter 1 December 6 playtest refinements

[Issue #73](https://github.com/iramler/paw-quest/issues/73) records a physical run through Gaunt’s Chamber at party level 6. This record distinguishes the changes available to test from what the original report establishes.

## Gaunt investigation and migration

On December 6, the live GitHub Pages copies of `src/ui/willowbrook.js`, `src/data/gaunt-cave.js` and `src/engine/chapter-finale.js` matched merged main commit `a1a8941` byte for byte. The live JS response advertised a 600-second maximum cache age. Those checks cannot establish which versions were in the original browser tab. A representative level-6 version 1 fixture started the old scripted fight in Chromium. The old prompt was attached to the preview sign’s tile, separate from Gaunt’s art. That was a discoverability issue. The exact reported state remains unreproduced without the player’s save and interaction sequence.

Gaunt now occupies the narrow approach to Angel. Face him from the west and choose **Step forward**. A legacy save arriving behind him can face the captive and use the same choice with the same state transitions. **Not yet** still allows retreat. Once started, the encounter clears its transient trigger and saves a replayable attempt. Cleansed Gaunt moves to the side and the rescue and combo unlock survive reloads.

Version 1 cave/foothill saves keep their map, party, progress, encounter interval, spring flags and checkpoint. On a tile that became blocked or became a doorway, load uses the nearest walkable non-door tile in the same map, with row/column order breaking ties. Valid tiles stay put. Existing checkpoints are still legal. The existing `cave_treasure` ownership flag follows the chest into Quartz Hollow (14 × 16 tiles, about 34% of Splitstone). Existing claims stay claimed. Missing preference values default to Dynamic and Manual independently of the save format.

## Approved presentation

- The Rocky Foothills trail reaches the east edge through a recessed cliff corridor. Cavern openings meet their edges and return inside reciprocal passages. Quartz Hollow’s north fork is narrower than the through route. The cliff facets, single-view enemies and shared beetle image are provisional artwork.
- Enemy ability cards identify the enemy and ability before the animation, cues or combat values change. Manual waits for fresh confirmation. Extended lasts about 2 seconds at any speed. Quick uses a provisional 650 ms divided by the selected speed. Wibble, basic attacks and routine status ticks continue as usual.
- All nine regular enemies support Dynamic, and Settings can select Classic. Reduced Motion and failed placement use the immediate transition. The selected enemy is always drawn from the resolved encounter group without additional gameplay random draws.
- The spring uses the existing synthesised Miracle impact recipe in the SFX channel (Celestial Choir and water). It plays if HP or MP actually increases. Full-party activation still sets the checkpoint and records a Normal spring use. Forward and return music use the existing synchronized cave selector, with Medium Corruption in Gaunt’s Chamber until purification.

## Matched-seed balance

Lower and Middle Woodland still use their previous weighted 6–8 steps. Upper shifts from uniform 9–12 to 10–13. Outer and Deep Cave shift from 9–11 to 10–12. Quartz Hollow shares the outer table and the current cave interval. Iron Beetle ATK rises from **23 to 25**. Cave Beetle remains at 20 ATK. XP, DEF growth, enemy AI, group weights and boss stats are held constant.

At level 5, Lyra has 47 DEF, so a Cave Beetle’s 20 ATK minus half her DEF is negative before variance. This explains the 1 HP floor on Lyra. Halo has 35 DEF, taking 2–5 in the 1,000-hit sample (including criticals). Against level-5 Lyra, Iron Beetle moves from 100% 1 HP hits to 45.8% (1–3 possible). Against level-5 Halo it averages 7.96 HP, up from 5.84. At level 6 Lyra still takes 1 from both basic attacks. Rebalancing defense would change earlier encounters and Gaunt. The larger candidate (27 Cave Beetle / 34 Iron Beetle plus longer thresholds everywhere) raised Normal direct runs with a defeat from 5 to 59 and was dropped.

Use `node tools/simulate-december-6.mjs 120` on this checkout and on baseline `a1a8941` with the same simulation/telemetry scripts (copy `simulate-trail.mjs` and `simulate-december-6.mjs` into the baseline worktree, leaving all gameplay data and engines untouched). For each of nine scenarios, seeds start at 42000. The simulation uses the coordinated exploration policy, actual recoveries and checkpoint retraces, and the tactical boss policy. Treasure routes visit the corresponding chest location in each version. Woodland routes take the southern scenic loop and fight the boar. Damage counts impact feedback, including overkill values where applicable. MP records listed costs on hero actions. Boss victories are for one fight per successful arrival.

| Difficulty and route | Regular fights | Runs with route defeat | Level 5 / 6 at Gaunt, revised | Boss wins | Cave damage / MP spent | 1 HP hits | MP abilities |
|---|---:|---:|---:|---:|---:|---:|---:|
| normal direct | 26.14 → 25.16 | 5 → 5 | 104 / 1 | 93 → 86 | 213.84 → 234.43 / 52.51 → 49.43 | 46.59% → 44.46% | 16.91% → 16.95% |
| normal woodland | 35.62 → 34.52 | 3 → 3 | 102 / 18 | 103 → 100 | 104.71 → 107.89 / 39.36 → 38.62 | 64.44% → 60.43% | 13.68% → 14.81% |
| normal treasure | 28.49 → 29.57 | 5 → 5 | 113 / 7 | 97 → 101 | 216.98 → 229.93 / 56.98 → 57.52 | 51.82% → 52.08% | 15.71% → 14.88% |
| easy direct | 26.14 → 25.16 | 5 → 5 | 104 / 1 | 101 → 90 | 207.88 → 226.15 / 58.48 → 52.7 | 46.91% → 44.85% | 18.95% → 18.37% |
| easy woodland | 35.62 → 34.52 | 3 → 3 | 102 / 18 | 110 → 108 | 105.06 → 108.17 / 42.29 → 41.53 | 64.13% → 59.82% | 14.56% → 15.79% |
| easy treasure | 28.49 → 29.57 | 5 → 5 | 113 / 7 | 106 → 106 | 213.38 → 227.31 / 64.98 → 64.69 | 51.67% → 51.77% | 17.79% → 16.55% |
| hard direct | 28.02 → 31.93 | 15 → 39 | 72 / 27 | 10 → 35 | 247.32 → 269.96 / 31.56 → 33.2 | 48.26% → 48.38% | 9.48% → 9.38% |
| hard woodland | 35.62 → 34.7 | 3 → 4 | 101 / 19 | 8 → 2 | 116.95 → 120.91 / 24.69 → 24.77 | 65.56% → 61.23% | 8.5% → 9.4% |
| hard treasure | 29.76 → 30.89 | 12 → 12 | 105 / 12 | 9 → 8 | 248.85 → 260.49 / 31.48 → 31.99 | 54.91% → 54.57% | 8.45% → 8.15% |

On Normal, direct winners finish at L6/L7 in 85/1 runs (formerly 92/1). Woodland-detour winners are 82/18 (formerly 51/52), and Quartz Hollow winners are 94/7 (formerly 92/5). On Easy, the corresponding revised counts are 89/1, 90/18 and 99/7. On Hard, the revised direct, woodland and treasure routes produce L7/L8 counts of 35/0, 2/0 and 6/2.

The Normal direct reduction is about **4%**, short of the initial 10–15% target. Larger reductions left many direct parties at level 4 and increased checkpoint retraces. Most direct arrivals at the cave entrance remain level 3 (116/120) and most reach level 5 at Gaunt (104/120). The larger optional cave adds about one fight on its out-and-back trip. Hard direct simulation defeats increased from 15 to 39, and the higher simulated boss win count reflects retraining after defeats. This is a balance concern for physical review, particularly before changing the numbers further.

## Session 8 traceability

| Feedback | Disposition | Result |
|---|---|---|
| PT-113 | Implemented | Goat now hears a worried wibble. |
| PT-114 | Implemented | The Foothills entrance is part of the east cliff. |
| PT-115 | Implemented | Trail continues into the cliff and across the boundary. |
| PT-116 | Implemented | Cavern connectors are walkable passages with reciprocal exits. |
| PT-117 | Implemented | Narrow north fork leads to Quartz Hollow and the original Strength Stone. |
| PT-118 | Implemented | General route standard recorded, woodland boundary transitions retained. |
| PT-119 | Implemented with review | Quantified the minimum-damage floor at levels 4–6. Slightly raised Iron Beetle ATK. |
| PT-120 | Implemented with review | Later encounter windows and one deeper-enemy stat changed. Physical difficulty and MP usage remain open. |
| PT-121 | Implemented with review | Normal target remains level 5 at Gaunt. Matched benchmarks and remaining Hard trade-off above. |
| PT-122 | Existing behavior verified | Party HP bars remain at formation positions and update at impact or restoration. |
| PT-123 | Implemented | Level-up portrait sits to the left of stat increases. |
| PT-124 | Existing behavior retained | 1× and 1.5× retain the existing speeds. Announcement timing has its own setting. |
| PT-125 | Implemented | Prominent Hardened Shell, Thorn Whip, Reckless Charge and other enemy ability announcements. |
| PT-126 | Implemented | Manual, Extended and Quick persist. New Abilities Only is deferred. |
| PT-127 | Implemented | Miracle impact uses the existing audio engine once on an actual spring restore. |
| PT-128 | Verified in software | Original and Medium Corruption assets and room selection. Physical listening remains open. |
| PT-129 | Implemented | Gaunt blocks access to Angel until the confrontation. |
| PT-130 | Implemented | A legacy arrival on Angel’s side can start the same encounter. |
| PT-131 | Unresolved original report | Main and deployed files already contained the encounter. Existing Level 6 fixtures can enter it. Original save unavailable. |
| #72 follow-up | Implemented | Dynamic production default, persistent Classic and nine species profiles. |

## Verify and playtest

Run `npm test`, then serve with `npm run dev`. For Chromium, run `python tools/check-december-6.py`, `python tools/check-encounter-intros.py` and `python tools/check-production-battles.py` with `CHROMIUM` pointing to the executable. `PAW_QUEST_TREASURE=1 PAW_QUEST_CLASSIC=1 PAW_QUEST_SEED=42001` selects the optional route. Start from the original physical save when available and record location, facing, prompt, and active quest before entering the chamber. In landscape on hardware, compare all announcement settings and inspect HP changes, the left portrait, cave fork readability and spring cue. Record boss-ready level, remaining MP and any forced retraining, particularly on Hard.

The 168-test suite passed. Chromium completed the direct Dynamic run (seed 42000, 39 fights including return travel) and the optional Quartz Hollow Classic run (seed 42001, 46 fights including return travel) through saved completion. Staged checks covered a level-6 v1 arrival through Quiet Spring, Angel’s side, the already-claimed chest on a relocated save, cave music requests in both directions, one-shot spring audio scheduling, all nine Dynamic approaches, held inputs, fullscreen, and landscape layouts at 568 × 320 and 667 × 375 with simulated controller and touch. The captured level-up panel shows the portrait left of HP, MP, ATK, DEF and SPD. Browser tests establish sound scheduling and asset selection. Physical-device usability and audible mixing remain open.

[Runtime cavern layouts and finale](screenshots/december-6/cavern-layout.webp) · [Runtime battle and encounter frames](screenshots/december-6/battle-readability.webp)
