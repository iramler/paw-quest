# Chapter 1 finale implementation

The production route runs from Willowbrook and the Woodland Trail, through [Gaunt’s Cave](gaunt-cave-route.md), to purification, Angel’s return, the Elder report, homecoming and bedtime. [Issue #45](https://github.com/iramler/paw-quest/issues/45) tracks the milestone. The approval boundaries and reviewable script are recorded in [Chapter 1 dialogue](dialogue/chapter-1.md#approved-post-gaunt-scripts).

For the latest calibration, regression results and approved Sessions 9–10 refinements, see the [finale refinement report](december-6-finale.md).

## Playtest and progression

Run `npm test` and `npm run dev` on the finale branch, then open `http://127.0.0.1:8080/willowbrook/`. A version 1 save from PR #56 can continue into the confrontation. Gaunt guards the narrow passage at (12,8). Face him from the approach and choose **Step forward**. A save already beyond Gaunt can use the same encounter by facing the captive at (16,8). **Not yet** returns movement control so the party can retreat. The battle is scripted and cannot be fled.

Gaunt and the captive share the existing combat engine, action snapshots, autosave and checkpoint rules with the rest of the game. The production battle uses the label **Captive Wibble** and sets **Free the captive Wibble** as the objective. Vital mechanical clues appear as actions, including a weakening Wibble as the captive runs low on MP. No new dedicated boss recording is used. The existing corrupted exploration theme continues through battle. The original theme returns after the committed purification, with the existing synced crossfade.

Gaunt’s defeat, narrative purification, +600 XP per hero, reduced encounter pacing, playable Angel recruitment and Radiant Blade become durable together. Playable Angel starts with the captive’s remaining HP and MP fractions applied to Angel’s playable maxima at the shared post-victory level. Round to the nearest integer, with a minimum of 1 HP and zero MP allowed. The in-memory purification dialogue carries the fractions. Before the sequence ends, only the pre-fight attempt state has been saved. Reloading mid-fight or mid-purification restarts at a clean, replayable attempt with the pre-fight resources. Defeat saves the recovered checkpoint before the short scene. Retry starts from full enemy resources, retaining party progression and obtained treasures. The first full confrontation is replaced by a short recap after committing an attempt. Hard keeps its established home checkpoint on defeat.

After purification, the chamber loses its stronger visual corruption. Regular encounters continue at a lower rate in both the cave and woodland. Angel follows and fights through completion and stays playable after it. The report and bedtime do not remove Angel. The village map has no separate resident Angel in Chapter 1. The future woodland spur remains blocked.

Whiskerpaw’s report and the parents’ homecoming save separate milestones. The player confirms bedtime from Lyra’s bed. The closing scene autosaves completion before opening the **Chapter 1 Complete** card. Dismissal returns control beside the bed. Loading completed progress resumes at its saved location. Manual save and export remain available. Chapter 2 and its Specials remain pending.

## Save and presentation contracts

Version 1 retains its envelope. Optional `gauntAttempted` records the committed introduction for retry wording. Optional `finale` progresses through `escort`, `report`, `homecoming`, `bedtime` and `complete`. The existing `radiantUnlocked` persists from the same atomic purification commit and drives reduced encounter pacing, the music selector and combat combo access. Missing new fields in pre-boss saves mean the corresponding scene is still pending. A legacy development save already carrying the purification flag migrates to the return without a duplicate reward. Old completed saves retain completion and recover Angel into the playable party at the saved shared level. The load path validates stage and restores follower order from role and valid saved positions. No story cue, combat object or completion card is serialized.

The ordinary **Abilities** submenu exposes Radiant Blade after purification. Either hero can initiate it. A queued action requires replacement confirmation before targeting, and backing out retains it. The existing resolver checks both heroes at selection and execution, runs at the slower participating SPD and spends 3 MP each on success. It uses the approved damage and party healing. The production encounter uses the [shared battle interface and playback](production-battle-integration.md). For acceptance of the command flow and choreography see [#46](https://github.com/iramler/paw-quest/issues/46) and [#42](https://github.com/iramler/paw-quest/issues/42).

The exploration and battle sprites reuse the provisional sandbox assets with a lighter treatment for cleansed Gaunt. The awakening revives downed playable participants to 1 HP before the mandatory command. The captive’s KO check resolves first. Temporary light effects stage the transfer and strike. Replace the corrupted and cleansed exploration sprites, final battle sprites, the captive/released/resident assets, and the purification effect under [#41](https://github.com/iramler/paw-quest/issues/41). The cottage, final resident placement, and precise removal of visual corruption beyond the chamber remain open. No new artwork or audio recording was produced.

## Historical boss evaluation before Sessions 9–10

Run `node tools/simulate-gaunt-route.mjs 300 42000` to reproduce the report. It uses the production reducer and all 24 earlier controlled fixtures. The coordinated policy uses Power Slash and reactive healing, including Healing Wave when useful. The conservation policy saves some MP for Gaunt’s lower HP, uses single-target attacks and healing, and checks both heroes before party healing. These policies avoid targeting the captive. A separate negative control intentionally targets the captive. The route-derived trials retain each row’s joint HP, MP, XP, level and boosts. Each uses the Normal, Easy or Hard direct cave arrival and both boss policies, with a separately derived seed. The depleted quarter is chosen by each arrival’s mean fraction across both heroes’ HP and MP.

Victory resources are the actual post-battle values including level-up recovery. Rounds, failure HP, captive HP/MP and post-victory resources report p10/median/p90 in the JSON. The two main policies produced zero captive failures across the controlled and route-derived groups. The negative control isolates captive failure and confirms it is distinct from ordinary defeat.

| Scenario | Coordinated wins | Conservation wins | Median rounds, coordinated | Median Gaunt HP on failure | Median captive HP / MP | Mean forced heals |
|---|---:|---:|---:|---:|---:|---:|
| L4 full, Heartstone | 0/300 | 0/300 | 5 | 281 | 50 / 12 | 0.13 |
| L5 full, Heartstone | 265/300 | 263/300 | 13 | 44 | 50 / 0 | 4.00 |
| L5 partial, Heartstone | 9/300 | 9/300 | 13 | 91 | 50 / 0 | 3.81 |
| L6 full, Heartstone | 300/300 | 300/300 | 8 | — | 50 / 0 | 3.90 |
| L6 partial, Heartstone | 292/300 | 298/300 | 11 | 12 | 50 / 0 | 4.00 |
| Normal direct, all levels | 234/300 | 241/300 | 15 | 34 | 50 / 0 | 3.98 |
| Normal direct, L5 | 194/260 | 201/260 | 15 | 34 | 50 / 0 | 3.98 |
| Normal direct, depleted quarter | 62/75 | 58/75 | 15 | 32 | 50 / 0 | 4.00 |
| Easy direct, L5 | 225/260 | 219/260 | 13 | 41 | 50 / 0 | 4.00 |
| Hard direct, all levels | 32/300 | 35/300 | 4 | 277 | 50 / 12 | 0.76 |
| Hard direct, L5 | 0/236 | 0/236 | 3 | 288 | 50 / 12 | 0.07 |
| Hard direct, depleted quarter | 0/75 | 0/75 | 3 | 308 | 50 / 12 | 0.00 |

| Normal Level 5 fixture | Full wins, coordinated / conserve | Partial wins, coordinated / conserve |
|---|---:|---:|
| Heartstone | 265/300 · 263/300 | 9/300 · 9/300 |
| Woodland +2 MP | 265/300 · 264/300 | 9/300 · 9/300 |
| Cave +2 ATK | 265/300 · 270/300 | 21/300 · 25/300 |
| Both | 265/300 · 270/300 | 21/300 · 25/300 |

With actual Normal Level 5 arrivals, the coordinated policy won 194/260 and lost the other 66 to ordinary defeat. Median HP/MP before battle was 106/14 for Lyra and 88/35 for Halo. Median victory HP/MP was 120/15 and 100/21 after the Level 6 recovery. Among the comparable Hard starts, medians were 59/2 and 10/2, and neither policy won any of 236 attempts. The unsafe control lost the captive in 300/300 runs, with median round 1 and 357 Gaunt HP remaining.

These results support human testing of Normal’s direct arrival as the primary reference. Hard’s resource floor is the main balance concern. Test tactical retreat, recovery via the existing checkpoint system, and route planning on Hard before proposing a change. Level 4 is a feasible exploration arrival, but neither tested policy won it even at full resources. The isolated low-resource fixture is much harsher than most actual Normal arrivals. Chapter caps, damage, AI, experience, resources and encounter pacing were left at their approved settings.

## Historical verification and reference save

The local Chromium walkthrough exercised keyboard and pointer on desktop, landscape touch emulation and a simulated standard gamepad. It loaded an old cave-arrival save, walked to the confrontation, tested retreat, lost by captive KO, woke at the spring, walked back and won. It then reloaded while purification was pending, replayed the victory and finished purification. It used Radiant Blade in the next staged woodland battle, transferred the escort into Willowbrook, and completed and reloaded the chapter. The walkthrough used staged saves to position the party at selected route points, and accelerated battles to drive repeated runs. Separate automated coverage walks the full return route and verifies regular cave combat is disabled and followers survive reload and defeat. Physical device input, subjective art and audible mixing remain open.

The [reference Chapter 1 completion save](../tests/fixtures/chapter-1-complete.json) comes from the verified browser run. It loads in Whiskerpaw’s cottage after the completion card. It has the mandatory +5 HP boost, leaves both optional upgrades uncollected, and preserves the Level 7 party, rescued resident, purification and Radiant Blade. It is a migration fixture rather than a typical balance reference.
