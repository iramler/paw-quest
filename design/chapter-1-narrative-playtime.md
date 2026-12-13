# Chapter 1 narrative refinement and playtime verification

This pass applies the approved resolutions of the [Chapter 1 continuity audit](chapter-1-narrative-continuity-audit.md) and implements [persistent playtime, issue #85](https://github.com/iramler/paw-quest/issues/85).

| Finding | Resolution |
|---|---|
| NC-01 | Lyra’s mandatory report describes Gaunt forcing Angel to heal and Angel becoming unable to help. The report fits the fast win where captive MP can remain. |
| NC-02 | The bush notification describes following. The party notification and its jingle come at Whiskerpaw’s, after Halo becomes playable with the Heartstone. |
| NC-03 | Gaunt describes a terrible dream in his apology. His explanation of how it felt and why he wanted strength stays intact. |
| NC-04 | Both parents have optional conversations for meeting Halo and for the period between the rescue and the Elder report. Hazel acknowledges meeting Halo. The formal homecoming still follows the report. |
| NC-05 | Retained. Velma’s callback reflects an established relationship in all relevant states. |
| NC-06 | Retained. The first No loops require Yes. Repeated-conversation cancellation stays as before. |
| NC-07 | Halo’s narration uses gender-neutral wording. The ordinary slime names and internal IDs remain valid. |
| NC-08 | The outbound Journal objective names Gaunt’s cave. |
| NC-09 | Deferred until external human playtesting. |
| NC-10 | The Trail Keeper responds to the completed report through post-chapter exploration. The Rabbit Lookout responds to the guarded-boar victory immediately, before or after looting. |
| NC-11 | Angel joins with the captive’s proportions of remaining HP and MP. See the return analysis below. |
| NC-12 | The final bedtime and golden-light pages advance directly into fades. The UI presents the completion card or moves to the recovered checkpoint without an instruction page. |
| NC-13 | The design outline identifies the southwest bush. The landing page says Chapter 1 is fully playable and under refinement, with no public release date. |

FC-01 through FC-03 are recorded under [later-chapter planning](story-and-chapters.md#chapter-1-continuity-for-future-planning). The mysteries around the shadow, Whiskerpaw, Wibble recovery and Radiant Blade remain open.

## Approved dialogue

The [canonical script](dialogue/chapter-1.md) preserves the spoken lines and italicized narrative actions in their approved order.

**Lyra’s report**

> I don't think so. There was a strange shadow surrounding him.
>
> He was trying to force Angel to heal him. When Angel couldn't heal him anymore, he became even angrier!

**Halo’s discovery and recruitment**

> Halo bounces happily and flutters its wings.
>
> Halo is coming with you!
>
> Halo has joined your party!
>
> Halo puffs up proudly.

The first and last are narration. The follower and party notices occur at separate locations. The party jingle accompanies the playable notice. Other permanent upgrades use the existing Miracle impact as a provisional magic cue. The approved soundtrack, results tracks and sound effects library are unchanged.

**Gaunt’s apology**

> What happened? Everything feels like a terrible dream. I'm sorry I frightened you. You're free to go.

**Parents after finding Halo**

> Mom — Oh! Who's your little friend?
>
> Lyra — This is Halo! I found Halo hiding in a bush.
>
> *Halo gives a cheerful wibble.*
>
> Mom — Well, aren't you adorable!
>
> Dad — Nice to meet you, Hilo!
>
> Lyra — Halo, Dad.
>
> Dad — That's what I said.

**Parents before reporting Angel’s rescue**

> Mom — Welcome home, sweetheart! Oh, you've made another friend!
>
> Lyra — I have so much to tell you! But I need to speak with Elder Whiskerpaw first.
>
> Mom — Of course, sweetheart. We'll be here when you're ready.
>
> Dad — And so will the waffles!

**Hazel before defeating Gaunt**

> Hazel — Oh, I'm so glad you found out what was making that noise!
>
> *Halo gives a happy little wibble.*
>
> Hazel — What a sweet little creature. I'm glad you found each other.

**Outbound Journal**

> Find Gaunt in his cave beyond the woodland trail.

**Woodland follow-ups**

> Trail Keeper — It's reassuring to know Elder Whiskerpaw is looking into what's happening.
>
> Trail Keeper — Until we know more, be careful out there.
>
> Rabbit — You managed to get past that boar? You're braver than I am!
>
> *The rabbit looks toward the clearing.*
>
> Rabbit — I wonder what made it so grumpy in the first place.

The last bedtime page remains *Before long, all three are fast asleep.* Defeat retains the approved golden-light narration. The 400 ms fade begins after the player advances the final page. Reduced Motion commits the same transition immediately. Bright Effects still controls the golden glow.

## Angel return balance

`node tools/simulate-angel-return.mjs 240 42000` starts 240 direct routes per difficulty. For each boss victory, the same boss result, map, route seed and companion progression are used for two returns. The comparison resets Angel to full resources in one arm to reproduce the earlier recruitment behavior. The other uses the new production resource transfer. The model uses coordinated combat, a single-target Gaunt policy, field care below 55% HP and the cave spring when it is usable and the party is depleted. It counts only successful heal casts. Resources here are aggregate party amounts where indicated.

| Difficulty | Paired wins over Gaunt | Returned on foot, full → carryover | Party defeat runs, full → carryover | Angel KO runs, full → carryover | Mean minimum party HP / MP, full → carryover | Mean field / combat heals, full → carryover |
|---|---:|---:|---:|---:|---|---|
| Easy | 155 | 155 → 155 | 0 → 0 | 1 → 1 | 249.24 / 53.25 → 249.24 / 53.25 | 0.01 / 1.57 → 0.01 / 1.57 |
| Normal | 153 | 153 → 153 | 0 → 0 | 1 → 1 | 248.67 / 39.08 → 247.29 / 21.57 | 0.01 / 1.67 → 0.01 / 1.11 |
| Hard | 31 | 31 → 31 | 0 → 0 | 0 → 1 | 225.29 / 27.58 → 223.77 / 8.87 | 0.29 / 0.97 → 0.29 / 0.55 |

Angel joined with 0 MP for all wins under this policy, compared with mean maxima of 19.01 on Easy and Normal and 20 on Hard. Average healing MP spent was 4.76 → 4.76 on Easy, 5.04 → 3.37 on Normal, and 3.77 → 2.52 on Hard. The lower cast totals measure spells actually used with less MP available. Easy used the spring in every carryover return compared with no baseline returns. Normal had already spent it and Hard could not use it. On Hard Angel arrived with a mean of 1.55 MP versus 19.52 in the full-resource comparison. Use a depleted Hard return in physical testing. The small Hard win subset and the policy that avoided damaging the captive limit inference about marginal wins and low-HP arrivals. Targeted tests cover partial HP, minimum HP, zero MP and different playable maxima. Boss battle difficulty is outside the change.

## Playtime and estimated duration

The Version 1 ledger uses monotonic elapsed milliseconds and per-chapter completion snapshots. Title screens, hidden pages, suspended pages and long frame gaps are excluded. Visible conversations, combat, result screens and in-game menus count. The Party counter updates while open. An active export includes the current clock reading, while saved slots export exactly as written. Loading or importing replaces the active ledger with the chosen snapshot. Time after the last save has the same persistence boundary as other gameplay. A legacy save starts at zero and has no historical completion time. Previously recruited Angels keep their stored HP and MP. Reloading before the completed rescue restores the existing pre-fight save. The new fractions are written with Angel’s resources when the rescue commits.

`node tools/estimate-chapter-time.mjs 24 42000` uses the production-engine route and animation timelines. In the successful Normal samples, the direct route median was 815 movement inputs, 33 fights, 110 rounds and 232 dialogue pages. The Quartz Hollow route medians were 866 inputs, 37 fights, 119 rounds and 236 pages. The ordinary animation timeline totals were about 543 and 585 seconds before applying playback speed. Inputs include small facing corrections. Walk/run use 215/140 ms per step. Failed routes are excluded from those engine medians. Recovery and hesitation are modeled separately.

| Profile | Completed route samples | Reading speed and battle speed | Modeled midpoint | Plausible range |
|---|---:|---|---:|---:|
| Direct | 12 of 24 | 175 words/min, 1.5× | 38 min | 31–46 min |
| Exploratory | 19 of 24 | 145 words/min, 1× | 71 min | 57–92 min |
| Slower first-time | 19 of 24 | 105 words/min, 1× | 119 min | 92–161 min |

The profiles allow 4/7/13 seconds for round decisions, 0.55/0.80/1.30 seconds to advance each page beyond reading time, and 4/8/15 minutes in menus. The exploratory and slower profiles add 5/8 battles, 180/400 extra steps and 45/85 extra pages for optional exploration and interactions. The recovery allowances are 1, 3 and 12 minutes. The endpoints combine lower/upper route quantiles with shorter/longer modeled human delays. These are scenarios rather than statistical confidence intervals. Easy recovery can reduce interruptions and Hard can add checkpoint travel and boss attempts. The estimates are calibrated to successful Normal routes and do not give precision on difficulty-specific durations. Accelerated browser runs are functional checks. No target duration was set.

## Verification and remaining acceptance

- All 194 tests passed under `npm test`. The fixed-seed combat baseline (1,000 trials, seed 42) matches main byte for byte. The suite includes exact-script checks, optional dialogue states, the separate recruitment states, resource transfer and persistence, recovery and bedtime boundaries, and deterministic playtime.
- Seeded Chromium runs on 42002 and 42001 reached a persisted Chapter 1 completion after 33 and 37 encounters. The second route collected the Strength Stone. The checks covered Gaunt, Radiant Blade and purification playback, Angel’s return, the Elder report and formal homecoming in order, and chapter completion.
- Staged Chromium checks cover legacy saves, landscape touch and simulated controller input, Extra Large type, reduced motion, normal transitions, held Enter at bedtime and export/import, separate recruitment audio, and active time after chapter completion. Record actual physical-device and listening acceptance separately.
- Next physical check: return to Willowbrook on Hard with a depleted Angel, visit either parent before and after the Elder report, and compare the Party timer with the saved completion time. Try the recruitment jingle, defeat fade and bedtime music on the target device. External players should evaluate tutorial and finale reading pace before any script length changes.

## Illustrated completion and saved exploration

In redesigned Chapter 1, finishing the existing bedtime narrative writes the in-world bedroom state with `finale: "complete"` and the Chapter 1 elapsed-time entry before showing the illustration. The normal-motion fade follows the final dialogue. Reduced Motion skips the fade and reveal animation. Continued exploration and later loads resume the bedroom and preserve the party, rewards, chapter flags and difficulty. The playtime clock pauses while the illustration or its save and return screens are open.

The title offers **View Ending** if a valid redesigned autosave or manual slot indicates completion. A valid completed JSON import also enables viewing for the current session. Imported progress can be saved into an ordinary slot for later sessions. Retrospective viewing displays the artwork and message with a return action and leaves save data and playtime unchanged. Tibbons appears in the illustration as a Chapter 2 teaser.

If the completion autosave fails, the game offers a retry, an export of the playable completed state, or continued exploration. It displays the live celebration after a successful write. Older completed saves still load directly into exploration and qualify for title replay even when they predate the playtime ledger. Save validation, JSON format and edition namespaces are unchanged.

[Implementation, artwork sources and verification](chapter1-release-completion-implementation.md)
