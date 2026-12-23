# Unresolved decisions and verification backlog

Use the [status definitions](../ROADMAP.md#status-conventions). Approved working defaults can still require verification. GitHub Issues track implementation and testing. This register records decisions, evidence gaps and acceptance boundaries.

## Release decisions and acceptance

| Area | Status | Next evidence or decision |
|---|---|---|
| Total party knockout | Implemented | First and repeat Chapter 1 staging approved in [#83](https://github.com/iramler/paw-quest/issues/83). Check timing and accessibility on physical devices. Guiding Light remains a separate concept. [#39](https://github.com/iramler/paw-quest/issues/39) |
| Chapter ending and cave dialogue | Implemented | Reverify the approved #82 report, homecoming and bedtime, then conduct the narrative continuity audit. [#45](https://github.com/iramler/paw-quest/issues/45) |
| Individual environment and battle assets | Proposed | Mode D is approved as the environmental direction. Review the [integrated Mode D environment and backdrops](mode-d-production.md) on physical devices. Verify Halo’s hover, prop silhouettes, depth, and mobile performance. Review remaining NPC and enemy artwork and agree a release fallback. [#41](https://github.com/iramler/paw-quest/issues/41) |
| Battle animation pacing | Implemented | Production uses the approved choreography and live speed choices. Review 1× finishers, intros and accessibility on physical devices. [#42](https://github.com/iramler/paw-quest/issues/42) |
| Level-up repetition | Proposed | Test repetition and automatic advancement with a five-member fixture. Shared XP and the individual stat screens are approved Christmas release targets. Exact pacing and playtest acceptance remain open. [#44](https://github.com/iramler/paw-quest/issues/44) |
| Balance and field recovery | Implemented | Revised rewards, woodland thresholds, [cave route simulations](gaunt-cave-route.md) and arrival fixtures exist. Production is connected and [boss simulations](chapter-1-finale.md#historical-boss-evaluation-before-sessions-910) cover Level 5 and Hard arrival resources. Verify human Level 5 boss experience, recovery, and 600 XP exit progression. Test human routes and difficulty differences. [#47](https://github.com/iramler/paw-quest/issues/47) |
| Chapter 1 soundtrack and fanfares | Implemented | The [approved soundtrack](audio.md) includes the title, environment-specific battles, Gaunt’s adaptive arrangements and existing results audio. Listen for loop joins, mix and transition timing, especially at the frantic cue and purification. [#43](https://github.com/iramler/paw-quest/issues/43) |
| Physical controls and Willowbrook fixes | Implemented | Retest controller-only focus, speed, fullscreen, kitchen island and PQ-001/002/004/005/006 on the current build. Identify and reproduce the historical teacher report before triage. [#48](https://github.com/iramler/paw-quest/issues/48) |

## Interface decisions and later dependencies

| Area | Status | Decision or scope |
|---|---|---|
| Bestiary discovery and disclosure | Implemented / Proposed | Twenty individual defeats unlock an ordinary species’s complete combat stats. Boss/captive discovery, undiscovered entries, and final UI remain open. Battle inspection keeps its existing disclosure rules. |
| Status icon artwork | Proposed | Shared icon treatment and hidden remaining durations are approved. The shared presentation is a Christmas target. Choose final icon shapes and motion, and exercise Chapter 1 status mechanics. |
| Input bindings | Proposed | Validate keyboard/controller mappings and conflicts for the log, live speed, inspection and revised confirmation before Christmas acceptance, with visible focus and touch access. Existing exploration mappings remain documented. |
| Combat sound assets | Deferred | Event types, frame sync and independent volume are approved. Select recordings, mix priorities and volume limits separately. |
| Enemy attack telegraphing | Deferred | Opt-in capability for selected future powerful attacks is approved. Suitable abilities, timing and messaging remain open. Existing Gaunt is unchanged. |
| Future chapters, recruits and bosses | Deferred | Keep the existing story decisions. Open items include the Chapter 2 elder, bodyguard expedition, Gargle’s experiments and companion behavior; Tibbons's starting level, prologue duration, XP/level reconciliation, upgrade retention, save/checkpoint and release-gate behavior across perspective changes; village layout and shrine revelations; Chapter 3 family and boss scripts; approved Silkena-only opening with unresolved plot, starting level, duration, progression reconciliation, perspective switch, save/checkpoint behavior and recruitment; provisional increased Flying Wibble appearances and their cause; preferred temporary rescued Flying Wibble party, with exact count, recruitment/rescue sequence, destination, meeting with Lyra, temporary stats/specials, XP and upgrades, departure/save behavior and magic-heavy encounter balance unresolved; Chapter 4 Gargle chronology; preferred historical flashback opening with Whiskerpaw and both of Silkena's parents, unresolved playable format, temporary party roles/levels/specials, duration, progression/save behavior and transition; approved permanent Bruce/deer and dying bear guardian fusion with shared memories; exact ritual, consent circumstances and personality balance, historical researcher's motivation, identity, experiment, and exact seal-compromise mechanism (rediscovered research and DL connection approved; sequel reveal protected); final boss forms and Alice’s role. See [Story and chapters](story-and-chapters.md) and the historical register below. |

## Reconciliation boundaries

- **Superseded:** faster ordinary-combo initiative, toggleable enemy HP bars, optional controller support and the earlier PQ-003 deferral. See [Battle interface](battle-interface.md) for the approved behavior. Paw of Unity’s explicit first-action rule remains in force. The combat engine uses the slower participant’s initiative for Radiant Blade.
- **Approved:** only freeing Angel is the displayed objective. The sandbox still exposes the captive KO condition in its fixture. Production withholds it and uses the release objective. The general mid-battle unlock capability leaves the particular Radiant Blade unlock in its approved post-Gaunt purification scene. Confirm any change to that sequence separately.
- **Proposed:** captive-safe behavior if a queued target becomes invalid while Angel is the only living enemy-side target. Keep the approved KO precedence and area-target rules. Test present behavior before deciding on any additional target exception.
- **Implemented:** the production title uses Small Paws, Great Adventures. New Game or Continue crossfades to the location theme, including Willowbrook’s home interior. The first-departure Chapter 1 card continues the location theme. Listen to these transitions on hardware.
- **Superseded:** 45 ordinary pre-Gaunt battles, older ordinary XP, Normal MP growth-only recovery, level-6 Power Slash and Healing Wave, and the level-6 Normal Gaunt reference. The [chapter](chapter-1.md), [combat](combat-and-progression.md) and [encounter](monsters-and-bestiary.md) specifications hold current defaults.

## Evidence limits

This consolidation used the latest implementation request, accessible workshop summaries, approved files and repository history. Full workshop transcripts and earlier letter-only option text were not available for every discussion. Missing material includes any more recent approval of exact cave and ending dialogue, exact total-party defeat staging, final input bindings, the original NPC teacher reproduction, and personal acceptance recordings for recent fixes. The Mode C/D mockup archive, battle-music candidate masters and Gaunt/Angel production art were outside the mounted project files. These gaps do not establish lack of approval or existence outside the reviewed sources.

The [pre-consolidation register](https://github.com/iramler/paw-quest/blob/7195a0c4980ade29b4988117fc76c08bc4ca109f/design/unresolved-decisions.md) retains earlier decisions, implementation notes and historical measurements. Use the linked current design specifications for earlier matters already resolved.

### December 4 playtest defaults to review

Review Walk and Run pace, Abilities terminology, new prop dialogue, enemy timing, expanded text layouts and alternate palette readability on actual devices. The Bestiary’s progressive disclosure preview leaves the established first-defeat policy active. Decide which details to gate, what experience counts and whether grouping is by species or family. The well is approved as Willowbrook’s landmark. Future well-to-well travel rules and unlocks remain separate. See [refinements](playtest-refinements.md).

## December 5 decisions pending

Confirm actual 8BitDo Y/RB layout, narrow-landscape readability, 1× feedback timing, title autoplay and cue mix. Evaluate progression in Upper Woodland, cave entry and Hard boss readiness. A Songbird supporting the guarded boar and a weaker Halo basic attack remain counterfactuals for review. A Buck practice encounter needs ending, repeatability and recovery rules. Dedicated introduction music remains open. [The soundtrack approval](audio.md) superseded the earlier battle and boss track deferral. Later seasonal scenery, a water source for the spring and remaining NPC artwork are tracked separately. The [December 5 traceability table](december-5-playtest.md#feedback-traceability) distinguishes observations, decisions and deferred work.

### December 6 follow-up

The exact Level 6 physical chamber stall requires the original save and interaction sequence if it recurs. Confirm narrower paths, cue and music audibility, the Manual default, repeated Dynamic introductions and Hard route depletion on hardware. Review deeper combat tuning after physical evidence. Buck's practice fight, an additional woodland guardian, Chapter 2, voice acting, separate ATK and MAG, equipment, consumables, avoidable or roaming enemies, New Abilities Only, and new battle or introduction music remain outside this pass. See [Session 8](december-6-playtest.md).

## Sessions 9–10 follow-up

- **Implemented:** Retest the required remorse conversation, the scripted Radiant Blade sequence on physical audio and accessibility settings, playable Angel’s return, bedside ending and continued three-member play. Exact awakening staging and existing provisional Gaunt and Angel art need review.
- **Proposed:** Decide which future minibosses should follow boss HP rules and whether inspection can ever show approximate current health when a bar is hidden. Production hides both on the same difficulty settings pending approval.
- **Implemented:** Physical Chapter 1 pacing and Hard arrivals remain open in [#47](https://github.com/iramler/paw-quest/issues/47). Matched-seed Hard direct-route boss wins fell even though the party lost fewer regular fights. See the [balance report](december-6-finale.md).
- **Deferred at Sessions 9–10:** Dedicated battle music was still awaiting track selection at the time. The [later soundtrack approval](audio.md) supersedes that deferral. Illustrated dialogue portraits remain separate in [#77](https://github.com/iramler/paw-quest/issues/77).

## December 7 follow-up

- **Implemented:** Halo-linked first and repeat defeat scenes replace the earlier Chapter 1 presentation proposal in #39. Test the timing, readability and audio transition on physical devices. Halo’s exact role remains unresolved.
- **Deferred:** Angel’s first departure and residence near the well occur on a return in Chapter 2. The exact trigger and any cottage appearance remain open.
- **Proposed:** Review jumping fish separately, along with Flying Wibble silhouettes, elemental classes, independent portraits and any selected bedtime recording. Approved graphics remain unchanged.
- **Continuity audit:** The exact Whiskerpaw report assumes Angel spent all of its magic. A strong party can still trigger frenzy early while Angel has MP. The approved wording and mechanics are retained. See the [narrative milestone](december-7-narrative.md).


## Chapter 1 narrative and playtime follow-up

- **Retained:** NC-05 treats Velma’s callback as an established relationship. NC-06 keeps the first dragon and Wibble No loops until the player answers Yes. Repeated ordinary conversations keep their existing behavior.
- **Deferred:** NC-09 pacing awaits external human playtesting. The timing model has no release-duration target. Verify the estimates, readability and physical-device behavior using real playtime.
- **Implemented, acceptance pending:** Angel’s HP and MP carry over proportionally. In matched seeded returns, Hard victories reached Willowbrook, but the returning party had substantially less MP and one more run with an Angel KO. Use a depleted Hard return to assess the experience in play. [Results and limits](chapter-1-narrative-playtime.md#angel-return-balance)
- **Open:** [FC-01–03](story-and-chapters.md#chapter-1-continuity-for-future-planning) inform later planning. Preserve the mysteries identified by the audit.


## Chapter 1 NPC artwork follow-up

The [NPC production inventory](chapter-1-npc-art.md) records all approved designs and verified browser assignments. Owner visual review and physical-device testing remain open. Compare the Trail Keeper’s green vest and the painted glasses in Velma’s interaction. Buck’s practice fight and illustrated dialogue portraits remain separate proposals.


### Chapter 1 touch controls and captive presentation

[#90](https://github.com/iramler/paw-quest/issues/90) is implemented and awaits physical Android Chrome and iOS Safari playtesting of sustained presses, two-finger input, native selection, safe areas and touch restoration after controller use. Tap-to-move is deferred until after the Christmas release. Captive pose rules are approved and implemented. Review readability of Hurt and conscious exhaustion at physical phone scale. See the [verification report](chapter-1-touch-and-captive-polish.md).


## Franchise mythology — December 23, 2026

See [mythology](mythology.md#open-design-questions) for current unresolved mythology questions. The siblings' mortal origins, distinct ongoing ascension paths, DL's earlier ascension and superior power, LL's complete deliberate sacrifice, active Flying Wibble seal connection, magical emergence, and historical research connection are established directions, not open alternatives. Other guardian succession methods, Spruce's fusion circumstances, anchor recognition, Holy Wibbles, detailed seal mechanics, the historical researcher's motives, Gargle's specific trajectory, and the end-game/sequel presentation remain open. Gaunt is not a guardian. Chapter 2 incidental environmental dialogue is approved in principle; wording is open. See [narrative guidelines](narrative-guidelines.md) for approved audience/tone.
