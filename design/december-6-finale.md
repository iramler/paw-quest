# Sessions 9–10 · Gaunt finale and Angel’s return

Historical PR #78 report. The [December 7 narrative revision](december-7-narrative.md) supersedes the post-report ending, Angel’s Chapter 1 residency and the earlier species terminology.

Status **Implemented**. Physical regression and audiovisual acceptance remain open in [#47](https://github.com/iramler/paw-quest/issues/47). The level-6 encounter succeeded during the prior physical test. This branch implements the later approvals in [#75](https://github.com/iramler/paw-quest/issues/75) and [#76](https://github.com/iramler/paw-quest/issues/76). Independent dialogue portraits remain [#77](https://github.com/iramler/paw-quest/issues/77).

| Feedback | Implementation |
|---|---|
| PT-132–133 | Halo stops short of Gaunt. Gaunt’s slot is in front of the captive’s, with stable formation positions. |
| PT-134–137 | Party shows shared XP and all active cards, then core stats, learned ability descriptions, MP costs and upgrades. Controller shoulder buttons cycle character details. Abilities remains the field-healing entry. |
| PT-138–144 | The first forced heal and frenzy have manual battle dialogue. Forced healing still begins at 50% HP and costs the captive 3 MP per use. Captive exhaustion triggers a same-turn Wing Buffet. An otherwise lethal hit holds Gaunt at 1 HP until that attack can play. If Gaunt lacks 4 MP for the guaranteed attack, only that scripted attack is free. Captive KO still takes priority. Level-up stats show increases beside values and preserve the portrait. |
| PT-145–150 | Physical defeat opens the awakening scene. Deliberately choose Combo → Radiant Blade. The first strike spends no MP, plays at its own speed, uses two spaced light pulses and announces the permanent unlock. Reduced Motion simplifies and shortens the scene. Bright Effects disables the screen-wide pulses. Later casts cost 3 MP per participant. Lyra names Angel with the approved wording, Halo celebrates nonverbally, and Gaunt’s optional remorse conversation is repeatable. |
| PT-151–153 | Regular battles continue through the cave and woodland after purification and completion. Chapter 1’s existing level cap and post-completion growth remain in effect. |
| PT-154–157 | Goat, multiplication argument, chipmunk and Trail Keeper updated. The chipmunk’s exact Normal explanation uses health and magical strength. Easy describes unlimited full recovery and Hard describes a dried-up spring. The goat and beavers use their two-companion lines on the return, when Angel is present. |
| PT-158–160 | Playback locks ordinary battle menus. Scripted dialogue and Manual announcements require fresh advancement. Auto Attack resolves one round, uses the usual targeting and retargeting, and is unavailable in Gaunt’s scripted encounter. Battle speed is only in Settings, with 1× as default. |
| PT-161–162 | Angel joins as playable after the rescue and becomes a resident after the report. Halo, Angel and other angel slimes use names or gender-neutral pronouns. |

## Playable companions and saves

Temporary companion definitions supply their own skill lists and can use ordinary core ratings or level-dependent scaling from another character’s level-derived stats. Angel takes **50% of Halo’s unboosted core stats at the shared level**, rounds each stat to the nearest whole number with ties rounded upward, and starts with full HP/MP. Halo’s optional +2 MP is personal and never copied. Angel can Attack, Heal, Defend and use the normal Wait substitute while Entangled. Angel receives shared progression and uses ordinary field healing, KO, leveling and recovery. Lyra and Halo remain the only Radiant Blade participants. No new permanent boost is assigned to Angel. Adding another companion requires a character definition, corresponding artwork and story calls to the shared recruit and dismiss functions.

Version 1 keeps the existing save envelope. The post-rescue travel states are `escort` and `report`. Legacy two-member versions of those states, including the old `resident` stage before Whiskerpaw’s report, receive Angel once at their saved shared level. Completed saves retain only Lyra and Halo and keep Angel’s village residency. The pre-fight autosave is the recovery point for an interruption during the battle, awakening, results or rescue. The XP, permanent unlock and recruitment are saved together at the end of the rescue. Reloading a completed rescue does not replay the award. The Elder report removes Angel and autosaves completion before opening the chapter card.

## Matched-seed balance

Run `node tools/simulate-december-6.mjs 120` from this branch and the PR #74 baseline. The harness uses successful movement, region groups, springs, deterministic fights and the same coordinated route policy. A separate tactical policy fights Gaunt using the actual joint party resources at arrival. Counts include regular battles on retried route sections. “First win” is the simulated win on the first Gaunt attempt. Woodland detour is the southern exploration loop. Quartz Hollow includes the Strength Stone branch.

| Difficulty / route | Mean regular battles, before → after | Runs with regular defeat, before → after | L5 arrivals, before → after | First Gaunt wins, before → after |
|---|---:|---:|---:|---:|
| Normal direct | 25.16 → 21.35 | 5 → 7 | 104 → 90 | 86 → 78 |
| Normal woodland detour | 34.52 → 29.31 | 3 → 3 | 102 → 112 | 100 → 96 |
| Normal Quartz Hollow | 29.57 → 24.80 | 5 → 7 | 113 → 113 | 101 → 100 |
| Easy direct | 25.16 → 21.35 | 5 → 7 | 104 → 90 | 90 → 81 |
| Hard direct | 31.93 → 23.99 | 39 → 23 | 72 → 82 | 35 → 12 |

Normal direct fell **15.1%**, and all 120 parties arrived. The revised Normal direct arrival split is 29 at level 4, 90 at level 5 and one at level 6. Of the 78 first-attempt winners, 77 finished the boss at level 6 and one at level 7. An initial density-only run at a similar pace left 94 of 120 Normal direct parties at level 4 and won 22 first attempts. That progression loss justified a **13% regular-enemy XP adjustment rounded to whole XP**. This changes 9/18/27/36/45 to 10/20/31/41/51, including 41 for the guarded boar. Existing earned XP, Gaunt’s 600 XP, group composition, level curve, stat growth, caps, damage and recovery are preserved. The new interval is the selected base window divided by 0.84 before purifying Gaunt and doubled afterward. The stored threshold of an in-progress legacy interval is honored.

Run `node tools/simulate-finale-return.mjs /path/to/checkout 120` on both versions to isolate encounter density from results and retries. With the old cadence the direct return averaged 15.04 woodland encounters, and the cave had zero by design. The same return now averages 7.13 woodland and 4.20 cave encounters. Compared with the same reverse route at the baseline pre-Gaunt cadence, that is about 52.5% fewer woodland battles and 53.8% fewer cave battles. Post-completion uses the same pace.

The independent controlled boss fixtures (`node tools/simulate-gaunt-route.mjs 300 42000`) kept the mandatory Heartstone and omitted both optional upgrades. On Normal with the coordinated policy, full Level 5 won 254/300 versus 265/300 previously, median 13 rounds in both. Depleted Level 5 won 4/300 versus 9/300. Full Level 6 won 300/300 in both, median eight rounds. Level 4 still won 0/300 under that policy. Across 60 focused sandbox boss scenarios and 1,000 trials each, `npm run --silent simulate -- 1000 42 starting-resources` was unchanged. The largest balance concern is low-resource starts, especially Hard, whose direct-route first-attempt wins dropped to 12/120 despite fewer approach defeats. No additional difficulty or boss tuning was applied.

## Verification

- **Automated:** 175 tests passed. Targeted cases cover battle dialogue pause and mandatory choice, captive-KO priority, zero-cost awakening and ordinary combo costs, legacy saves, field Heal, difficulty visibility, Auto Attack, return and progression after completion.
- **Browser:** Two continuous production keyboard/pointer runs started from New Game, used no staged saves, completed Gaunt, used ordinary Radiant Blade and reached saved Chapter 1 completion. Seed 42002 direct resolved 33 fights including the return; seed 42001 via Quartz Hollow resolved 37. Both used accelerated browser clocks and followed deterministic policies. Neither run had an uncaught browser error or failed gameplay asset request. Staged checks covered legacy captive failure and recovery, reduced motion, landscape touch, simulated controller input, playback locking, all speed choices, fullscreen, Extra Large Party cards at 568 × 320 and shoulder navigation into Angel’s details. No physical-device or listening acceptance is claimed.
- **Runtime captures:** [Party overview](screenshots/gaunt-playable-finale/party-overview.webp), [Angel details](screenshots/gaunt-playable-finale/angel-party-details.webp), [three-character battle](screenshots/gaunt-playable-finale/angel-in-combat.webp), [Gaunt dialogue](screenshots/gaunt-playable-finale/gaunt-scripted-dialogue.webp), [Radiant Blade awakening](screenshots/gaunt-playable-finale/radiant-blade-awakening.webp), [chapter completion](screenshots/gaunt-playable-finale/chapter-complete.webp).

## Physical regression checklist

1. From an existing Gaunt arrival or a new save, verify Halo stops short and Gaunt blocks the captive. Confirm that tapping through the first heal and frantic dialogue feels natural, including with a held confirm button.
2. Choose the first Radiant Blade and assess the buildup, timing, two pulses, and audibility. Repeat with Reduced Motion and with Bright Effects off. Try a later paid cast during the return.
3. Heal as Angel in the field, cycle the three Party cards on a controller, take both a cave and woodland encounter, and reload before reporting. Confirm Angel leaves only after the Elder report and remains a resident afterward.
4. Check ordinary and boss HP visibility on each difficulty, Auto Attack and return-route battle frequency. Test Hard approach resources and reread the chapter ending on a physical screen.

Miniboss classification and whether inspection can eventually bypass hidden current HP are open. For now the guarded boar follows the regular rule, Gaunt and the captive use the boss visibility rule, and inspection respects the bar’s visibility. Angel and Gaunt use provisional existing art, and no dedicated encounter music or new portraits were selected. The exact awakening script and choreography remain subject to user playtest.
