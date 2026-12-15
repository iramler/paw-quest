# Chapter 1 Christmas release remediation report

December 15, 2026 · [Draft PR #124](https://github.com/iramler/paw-quest/pull/124) · [Issue #122](https://github.com/iramler/paw-quest/issues/122) · [Persistent tracker](christmas-release-remediation.md)

The review branch is based on `5ef45c1aac2a69bfc84bb6c00f055405c4bfc2d5`. The current public Chapter 1 release remains on its existing main-branch build. The draft is ready for the creator’s review and Playthrough 5.

## Changes and commits

| Commit | Changes | Main files |
| --- | --- | --- |
| `a658600` | Recorded the baseline, Playthroughs 3 and 4 handoff, and phase acceptance criteria. | `design/christmas-release-remediation.md` |
| `6f3e2d9` | Corrected both Heroic Adventure music loops, used Rising Paws for permanent upgrades, and widened the working Gaunt’s Cave portal. | `src/data/music.js`, `src/ui/browser-audio.js`, `src/ui/willowbrook.js`, `src/data/woodland-phase3-layouts.js` |
| `3a27240` | Tuned travel pacing, four regular enemy attack ratings, and the optional Beetle Nest formation. | `src/engine/woodland.js`, `src/data/game-editions.js`, `src/data/woodland-phase3-layouts.js`, `tools/simulate-chapter1-remediation.mjs` |
| `12a207b` | Added Break Free to Battle Ability Announcements, moved ordinary battle playback messages above party portraits, and made saves slot-first. | `src/ui/battle-animation.js`, `src/ui/production-battle.js`, `src/ui/encounter-settings.js`, `src/ui/willowbrook.js` |
| `13bced4` | Added berry guidance, the rock climb, the first-crossing stone hops, earlier Ranger movement, and Henry’s shared map pickup. | `src/engine/woodland-phase1.js`, `src/ui/woodland-staging.js`, `src/ui/willowbrook-staging.js`, `src/data/ranger-encampment-dialogue.js` |
| `c824575` | Updated shrine, confrontation, Forced Healing, Radiant Blade results, optional Gaunt exchange, ending, and bestiary. Preserved original suspended Beetle Nest formations. | `src/data/chapter-finale.js`, `src/ui/battle-results-view.js`, `src/ui/story-choreography.js`, `src/data/bestiary.js`, `src/engine/battle-continuation.js` |
| Verification checkpoint | Added evidence, refined the compact battle announcement after reviewing the phone layout, and adjusted Henry’s acknowledgement to fit the existing family dialogue. | `design/christmas-release-evidence/`, `src/ui/battle-visual.css`, `src/data/ranger-encampment-dialogue.js` |

## Audio and balance evidence

Both regular battle MP3s match the approved masters byte for byte. Their approximately 72.73 seconds span 40 bars at 132 BPM. The previous whole-file restart was out of phrase. Each arrangement now retains its introduction and repeats a matching 16-bar, 29.09-second phrase using the existing Web Audio playback path.

| Track | Loop start | Loop end | Correlation across matched join |
| --- | ---: | ---: | ---: |
| Heroic Adventure — Beneath the Canopy | 25.444 s | 54.535 s | 0.998 |
| Heroic Adventure — Secrets of the Deep | 25.444 s | 54.535 s | 0.999 |

Chromium ran three consecutive complete loop periods per arrangement at real playback speed. The analyzer detected a continuous signal on both sides of all six joins with one live source per arrangement. In the actual game, fresh-state and purified-state regular encounters used the forest loop. Stumpcrusher and Beetle Nest used the same battle arrangement. Fleeing restored the exploration track at a positive retained cursor. Gaunt switched from the main to the frantic recording and returned to cave music. Buck’s friendly spar kept Willowbrook music. Heartstone, Spiritstone, and Mightstone each started one Rising Paws cue on acquisition.

The encounter multipliers are .74 before purification and .18 afterward, down from .84 and .50. Level 5 and 6 still require 1,000 and 1,500 cumulative XP. The simulations used seeds 42000–42099, live encounter rolls, and actual XP rewards. Travel estimates assume completed encounters. The direct route skips optional battles and follows shortest available paths. The thorough route includes the Workshop, Brookside/Stumpcrusher, and Hidden Hollow. Preparation adds a Deep Woodland circuit and Beetle Nest.

| Route | Baseline mean XP | Final mean XP | Final arrival levels |
| --- | ---: | ---: | --- |
| Direct | 781 | 671 | 91 level 4, nine level 3 |
| Thorough | 1,460 | 1,276 | 100 level 5 |
| Preparation | 2,196 | 1,918 | 98 level 6, two level 7 |

The final thorough route averaged 30.49 regular encounters. On the fixed return route, the mean after purification fell from 6.41 to 1.62 regular fights, a 75% reduction. Scripted encounters remain triggerable.

Amber Blob, Autumn Bramble, Cave Beetle, and Iron Beetle gained 14, five, five, and three Attack respectively. With the test rolls held fixed at level 5, Amber Blob’s critical against Lyra changed from 1 to 6, Thorn Whip against Halo from 4 to 11, and Stumpcrusher against Lyra stayed at 10. Stumpcrusher’s level 2 runs produced the same outcomes, averaging 3.80 rounds and 58% remaining HP. Beetle Nest stayed at five enemies and gained a second Iron Beetle. The level 5 Sweeping Slash and healing policy averaged 5.51 rounds with 80% HP left, versus 4.18 and 90% before. All 100 runs won in each comparison. The final level 6 mean was 3.96 rounds with 89% HP left. Gaunt and the three Buck tiers retain their existing combat statistics.

## Verification

| Method | Verified |
| --- | --- |
| Complete automated suite | 353 baseline and 354 final tests passed. The final suite covers both first-crossing directions, saved deferred encounters, Henry’s shared map and one-time awards, Chapter 1’s previous Beetle Nest suspension, unique bestiary disclosure, and Radiant Blade at the level cap. |
| Seeded simulations and entrance inventory | The release simulation covered the three approach routes, two return routes, and three encounter-level comparisons. The broader seeded combat suite completed 12,000 trials across 60 scenarios without timeouts. The map inventory exercised 45 external door tiles and 16 cave-area crossings with collision and ranger-gate checks. |
| Desktop Chromium | Verified fresh opening and autosave, an older Northern Crossroads save, old JSON import, slot navigation, export, overwrite cancellation, deletion confirmation, upgrade cues, regular and scripted encounters, Gaunt’s intro and boss transition, the Radiant Blade card following victory in a fight with no level-up, Angel recruitment, Gaunt’s first-only reflection, the purified crystal, and the ending flight. |
| Landscape Chromium and emulated controller | A 740×390 touch profile covered the cave approach, first stepping-stone hop, rock climb, Henry’s map, and save actions. A standard emulated controller selected save actions and acknowledged Break Free. Reviewing the phone capture led to placing the ability notice clear of the fighters. |
| Audible verification | The browser rendered real-time audio and exposed loop timing, playback dispatch, and nonzero analyzer samples. Physical listening to the transitions, loop joins, and fanfare mix remains open. |

### Screenshots

- [Desktop save actions](christmas-release-evidence/desktop-save-actions.webp) and [landscape save actions](christmas-release-evidence/phone-save-actions.webp)
- [Landscape Break Free](christmas-release-evidence/phone-break-free.webp)
- [Stepping-stone hop](christmas-release-evidence/phone-stepping-stone-hop.webp) and [Sun-warmed Rock climb](christmas-release-evidence/phone-sun-warmed-rock.webp)
- [Purified crystal](christmas-release-evidence/purified-ancient-shrine.webp) and [Halo moving closer to Angel](christmas-release-evidence/halo-protects-angel.webp)
- [Radiant Blade award without a level-up](christmas-release-evidence/radiant-blade-no-level-reward.webp) and [paired ending flight](christmas-release-evidence/paired-ending-flight.webp)

## Review decisions and limitations

The arriving level reflects how much optional ground the player covers. The fastest simulated route sometimes reaches the cave at level 3. The thorough route is the calibrated playthrough, and the fastest route is a useful boundary case for Playthrough 5.

The bestiary treats Gaunt and the one-time Stumpcrusher guard as unique victories. The same Stumpcrusher species also occurs in regular groups, where the ordinary milestone applies. Beetle Nest consists of recurring beetle species, so its encounter victory does not bypass their ordinary milestones.

Browser save verification used repository fixtures and an actual new game. The creator’s Playthrough 3 save and physical phone/controller are still available for final review. Physical listening is the remaining audio approval. The prior full-route planning script’s default legacy and redesigned runs were already blocked before Gaunt on main, so this report uses targeted browser verification and the reproducible release simulation.

## Playthrough 5 checklist

1. On the review build, start fresh on Normal and explore naturally. Visit Brookside or one of the optional clearings, then check level and experience at the cave mouth. Try another deliberate circuit only if aiming for level 6.
2. On speakers or headphones, let an ordinary battle stay open for three complete loops, then finish or flee. Listen for the phrase join and restored exploration music. Check Beetle Nest and Gaunt, then confirm that Buck’s practice retains the village track.
3. Collect Heartstone, Spiritstone, and Mightstone. Confirm one celebration each, and compare recruitment volume with the upgrade and normal level-up cues.
4. Cross the stepping stones from the less familiar bank, revisit from the other side, and inspect the rock. Try the cave mouth from the main path and the side. At the encampment, check the first few seconds of NPC movement and Henry’s dialogue with and without a map.
5. On the intended phone or controller, choose a save slot with an existing save and one that is empty. Check available actions and cancel an overwrite. In a Bramble battle, try Break Free with manual announcements, then with announcements off.
6. Watch the shrine, Gaunt’s commands, Angel’s rescue, and the victory → XP → Radiant Blade → level-up order. Revisit Gaunt twice and check the first-time reaction, bestiary, return encounter frequency, and the Wibbles’ ending flight.
7. Approve the balance, audio, and presentation in PR #124 before merging the public release.
