# Buck sparring balance and verification

## Production configuration

| Match | HP | MP | ATK | DEF | SPD | Weighted action pool |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| Typical sparring | 168 | 0 | 19 | 13 | 8 | Basic Attack 100 |
| Advanced sparring | 174 | 12 | 20 | 13 | 20 | Basic Attack 87, Power Slash 13 |
| Master’s challenge | 550 | 48 | 66 | 48 | 47 | Basic Attack 55, Power Slash 20, Sweeping Slash 9, Whirlwind 12, Blade Storm 4 |

The existing enemy selector renormalizes the eligible weights when Buck lacks the MP for an ability. It chooses a random living target for single-target attacks. Group attacks hit all living opponents. Buck uses the existing critical, damage, and Defend rules.

| Technique | Damage multiplier | Target | MP |
| --- | ---: | --- | ---: |
| Basic Attack | 1× | One enemy | 0 |
| Power Slash | 1.8× | One enemy | 4 |
| Sweeping Slash | 0.75× | All enemies | 3 |
| Whirlwind | 1.25× | All enemies | 6 |
| Blade Storm | 2× | All enemies | 12 |

Whirlwind and Blade Storm already had approved previews and documented damage parameters. Buck now resolves them in playable combat with the documented targeting and costs. Lyra’s Chapter 1 learnset remains the deployed one. Buck uses his existing sprite, battle motion, effects, audio, and the normal enemy ability announcement setting.

## Simulation method

Run `node tools/simulate-buck-sparring.mjs 1000` from the repository root. It emits one JSON row per configuration. The balance run covered 81 configurations with 1,000 seeds each. It starts the production encounter with full HP and MP and runs the production round resolver. Lower-sample candidate grids varied HP, ATK, DEF, SPD and attack weights, then candidates were confirmed with 1,000 runs. A separate 1,000-seed sample checks sensitivity to the chosen seeds.

- Introductory parties have the Heartstone (+5 Lyra HP). The upgraded profiles include the Heartstone, Mightstone and Strength Stone (+4 combined Lyra ATK), and Spiritstone (+2 Halo MP). The main master profile adds Angel at the shared party level, as in the post-purification and completed Chapter 1 party. The two-member runs isolate the contribution of Angel and upgrades.
- Basic attacks use only Attack. The offensive policy uses Power Slash and Holy Light when learned and affordable. Both introductory heroes do identical damage under those two policies because Sweeping Slash is weaker than Basic Attack against one opponent.
- Reactive healing has Halo heal the most injured eligible ally around half health. The proactive comparison heals earlier, reserves healing where it will prevent a knockout, and continues attacking otherwise.
- The tactical policy adds situational Defend with an incoming heal or near a finish, demonstrates Defend once in typical sparring, and uses eligible Radiant Blade, multi-target Healing Wave, and additional healers. Its decisions use visible combat state and speed. It never reads the enemy’s upcoming random roll.
- Medians show all runs and wins separately. The remaining columns are means per attempted match. Waves are included in Heals. Party MP and Buck MP report resource consumption. Gaunt spends MP under the story rules, and the final zero-cost awakening is resolved for the comparison.

## Typical sparring and advanced sparring

The first four rows are typical sparring. The remainder are advanced.

| Level | Strategy | Wins | Median rounds, all / wins | Heals | Defends | Waves | Combos | Party MP | Buck MP |
| ---: | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Basic attacks | 92.4% | 8 / 8 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 1 | Offensive abilities | 92.4% | 8 / 8 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 |
| 1 | Reactive healing | 99.8% | 9 / 9 | 3.26 | 0.00 | 0.00 | 0.00 | 9.79 | 0.00 |
| 1 | Healing and Defend | 100.0% | 10 / 10 | 5.42 | 1.00 | 0.00 | 0.00 | 16.27 | 0.00 |
| 1 | Basic attacks | 9.6% | 8 / 8 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 4.09 |
| 1 | Offensive abilities | 9.6% | 8 / 8 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 4.09 |
| 1 | Reactive healing | 59.7% | 9 / 9 | 2.60 | 0.00 | 0.00 | 0.00 | 7.79 | 4.58 |
| 1 | Healing and Defend | 85.6% | 10 / 10 | 5.34 | 0.07 | 0.00 | 0.00 | 16.02 | 4.86 |
| 1 | Proactive healing | 85.2% | 10 / 10 | 5.37 | 0.00 | 0.00 | 0.00 | 16.10 | 4.85 |
| 2 | Basic attacks | 100.0% | 5 / 5 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 2.65 |
| 2 | Offensive abilities | 100.0% | 5 / 5 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 2.65 |
| 2 | Reactive healing | 100.0% | 5 / 5 | 0.57 | 0.00 | 0.00 | 0.00 | 1.70 | 2.78 |
| 2 | Healing and Defend | 100.0% | 6 / 6 | 1.62 | 0.01 | 0.00 | 0.00 | 4.86 | 2.98 |
| 2 | Proactive healing | 100.0% | 6 / 6 | 1.63 | 0.00 | 0.00 | 0.00 | 4.88 | 2.98 |

The standard candidate meets the level-one targets. Advanced level-one wins take a median of ten rounds with the tactical policy. The main sample yielded 9.6% with Basic Attack, 59.7% with reactive healing, and 85.6% with tactical play. Seeds 1,001–2,000 gave 11.1%, 62.3%, and 85.6%, respectively. Those boundary rates vary modestly across samples. Proactive healing accounts for most of the gain. Adding selective defense to the same healing policy increased wins from 85.2% to 85.6% in the main sample. Defend is valuable when it keeps a wounded ally alive until a heal, but defending repeatedly sacrifices damage and lengthens exposure.

The advanced tier becomes much more forgiving at level two. The shared growth curve increases both HP and attack damage substantially at that level. In this simulation, the level-two party won all 1,000 ordinary-attack trials. The fixed tuning favors the requested level-one fight and keeps the match predictable at later levels.

## Master’s challenge

| Level | Strategy | Wins | Median rounds, all / wins | Heals | Defends | Waves | Combos | Party MP | Buck MP |
| ---: | --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 4 | Basic attacks | 0.0% | 4 / — | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 8.69 |
| 4 | Offensive abilities | 0.0% | 4 / — | 0.00 | 0.00 | 0.00 | 0.00 | 5.96 | 8.69 |
| 4 | Reactive healing | 0.0% | 4 / — | 0.48 | 0.00 | 0.00 | 0.00 | 5.86 | 8.93 |
| 4 | Healing and Defend | 0.0% | 4 / — | 1.68 | 0.40 | 0.00 | 1.31 | 12.91 | 10.88 |
| 5 | Basic attacks | 0.0% | 5 / — | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 9.84 |
| 5 | Offensive abilities | 0.0% | 5 / — | 0.00 | 0.00 | 0.00 | 0.00 | 18.71 | 9.84 |
| 5 | Reactive healing | 0.3% | 5 / 7 | 0.55 | 0.00 | 0.00 | 0.00 | 19.43 | 10.28 |
| 5 | Healing and Defend | 0.2% | 6 / 7 | 2.56 | 0.53 | 0.22 | 1.67 | 21.99 | 14.13 |
| 6 | Basic attacks | 0.0% | 5 / — | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 11.48 |
| 6 | Offensive abilities | 13.2% | 5 / 6 | 0.00 | 0.00 | 0.00 | 0.00 | 23.51 | 11.08 |
| 6 | Reactive healing | 16.5% | 5 / 6 | 0.81 | 0.00 | 0.00 | 0.00 | 24.90 | 11.85 |
| 6 | Healing and Defend | 23.9% | 7 / 8 | 3.30 | 0.27 | 0.40 | 2.42 | 31.86 | 16.74 |
| 7 | Basic attacks | 0.9% | 6 / 8 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 13.01 |
| 7 | Offensive abilities | 52.7% | 5 / 5 | 0.00 | 0.00 | 0.00 | 0.00 | 25.36 | 10.47 |
| 7 | Reactive healing | 53.7% | 5 / 5 | 0.92 | 0.00 | 0.00 | 0.00 | 26.94 | 11.15 |
| 7 | Healing and Defend | 68.4% | 6 / 6 | 3.02 | 0.08 | 0.36 | 2.49 | 33.88 | 15.36 |
| 8 | Basic attacks | 21.0% | 7 / 7 | 0.00 | 0.00 | 0.00 | 0.00 | 0.00 | 14.25 |
| 8 | Offensive abilities | 86.8% | 4 / 4 | 0.00 | 0.00 | 0.00 | 0.00 | 24.85 | 8.68 |
| 8 | Reactive healing | 86.5% | 4 / 4 | 0.95 | 0.00 | 0.00 | 0.00 | 26.48 | 9.57 |
| 8 | Healing and Defend | 94.4% | 5 / 5 | 2.17 | 0.08 | 0.32 | 2.68 | 31.19 | 12.11 |

The level-one through level-three tactical samples also recorded zero wins. The separate runs at levels four through eight returned 0%, 0.5%, 24.5%, 67.3%, and 94.5%. The principal upgraded escort party is within the requested bands. Basic attacks won 0% at level six and 0.9% at level seven. At level eight, above the expected completion range, basic attacks won 21.0%.

### Comparison with Gaunt

The Gaunt comparator runs the Chapter 1 story encounter, keeps the captive alive, and completes the required awakening. Gaunt is compared against the upgraded duo that can actually fight him. The same duo and the post-purification trio then fight Master Buck.

| Party level | Gaunt, upgraded duo | Master Buck, upgraded duo | Master Buck, upgraded escort | Master Buck, Heartstone-only duo |
| ---: | ---: | ---: | ---: | ---: |
| 5 | 98.7% | 0.1% | 0.2% | 0.0% |
| 6 | 100.0% | 10.0% | 23.9% | 7.5% |
| 7 | 100.0% | 58.6% | 68.4% | 52.8% |
| 8 | 100.0% | 93.5% | 94.4% | 91.2% |

At level five, Gaunt was beatable in 98.7% of tactical trials compared with 0.1% for Master Buck with the same duo, or 0.2% even with Angel. At level six, the difference was 100% versus 10.0% with the same duo or 23.9% with Angel. Levels and optional upgrades materially affect the challenge, especially when the third party member is absent.

### Easy and Hard

Both were evaluated using the same seeds. The matched tactical practice rows had identical battle results and resource consumption. Easy and Hard already vary flee, spring recovery and level-up resource behavior. Sparring starts with temporary full HP and MP, blocks fleeing, and grants zero XP, so those difficulty differences do not alter the practice trials. The existing battle UI still applies its difficulty-based enemy HP visibility. End Practice is available independently of difficulty.

## Mechanics and saves

Defend takes effect before the speed-ordered turn phase. The test suite checks both damage reduction and a faster Buck hit that would otherwise knock out Lyra before Halo could heal her. No shared resolver rule needed changing.

Sparring restores the exact pre-battle field HP and MP on victory, defeat, or End Practice. Practice leaves encounter RNG, bestiary, progression, inventory and checkpoints alone. The woodland gate still opens through the original introductory farewell after either sparring tier or declining. Repeat visits bypass that farewell once the gate is open.

Master’s challenge requires purification and works after completing Chapter 1. It has no level gate or Journal objective. Its first victory stores one optional `buckMastered` flag in the existing version 1 format and attempts an immediate autosave. Buck acknowledges it on later visits and allows another match. Pre-PR-114 portable saves of Northern Crossroads and completed Chapter 1 are exercised by the regression suite. No save migration or restart is required.

## Verification evidence

The full Node suite passed **319 tests**. Regression tests cover both intro options, decline, repeated visits, master unlock, all hit targeting and MP costs, Defend versus speed, unchanged field resources and RNG, and winning recognition in saves. Chromium exercised the real Chapter 1 interface with portable fixtures.

| Chromium scenario | Verified |
| --- | --- |
| Standard | Keyboard selection, Sweeping Slash, targeted Halo Heal, End Practice, and the original farewell clearing the gate |
| Advanced | D-pad and confirm emulated through the browser gamepad API, Power Slash through existing ability announcements, and HP/MP and RNG equality after stopping |
| Master | Landscape touch-emulated choice after purification, Blade Storm in combat, safe defeat, a high-level browser victory, immediate autosave, recognition after reload, and repeat challenge |
| Compatibility and previews | Northern Crossroads resume, original Willowbrook boot, and all three developer previews without writing the regular Chapter 1 autosave |

Developer previews are under **Playtest tools** at `/chapter1/?dev=1`. Set Party level and the fixture difficulty, then select the desired **Preview Buck** button. The preview returns to Playtest tools and preserves the prior exploration state.

- [Introductory sparring options](buck-sparring-evidence/intro-sparring.jpg)
- [Buck’s Power Slash](buck-sparring-evidence/buck-power-slash.jpg)
- [Master’s challenge in landscape touch](buck-sparring-evidence/master-touch-choice.jpg)
- [Buck’s Blade Storm](buck-sparring-evidence/buck-blade-storm.jpg)
- [Master’s victory and autosave](buck-sparring-evidence/buck-master-victory.jpg)

Physical controller and touchscreen feel, the user’s actual playthrough save, and subjective battle pacing remain for playtesting. The in-browser master win used a high-level fixture so the persistence path could be checked reliably. The calibrated win rates come from the production simulation at the listed levels.
