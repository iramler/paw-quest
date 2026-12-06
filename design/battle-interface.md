# Battle interface functional specification

**Status: Approved.** This is the functional target. The tactical rules live in [Combat and progression](combat-and-progression.md), and encounter-specific behavior lives in [Chapter 1](chapter-1.md). Art, audio assets, timings and input mappings still subject to review are tracked in the [open register](unresolved-decisions.md). The entire approved functional specification is a Chapter 1 Christmas release target. The [roadmap](../ROADMAP.md) distinguishes release-critical route work from lower-priority interface targets. Future-only encounters and assets remain governed by their own content approvals.

## Production baseline

| Area | Status | Current evidence |
|---|---|---|
| Combat resolution | Implemented | The seeded party engine provides action and impact snapshots to the shared production and sandbox choreography. The renderer and command view support five heroes and six enemies through sandbox fixtures. |
| Command flow | Implemented | Production includes contextual Wait, direct targeting, confirmation, independent revisions and Radiant Blade reservations. The fixed Special list restores the most recent confirmed choice per hero when available in the save. |
| Battle log and speed | Implemented | The round-grouped log is accessible between rounds and after battle through the Journal. Battle speed persists at 1×, 1.5×, 2× and 3× and is selected in Settings. |
| Progression | Implemented | The shared XP display, level announcements, individual stat and ability details, and summary use authoritative battle rewards. |
| Scripted encounters | Implemented | [Production Gaunt](chapter-1-finale.md) runs through the new interface and retains the captive reveal, failure priority, recovery and post-victory unlock through exploration scripting. |

In production use **L** or controller **Y / Triangle** for the log and **I** or controller **X / Square** for inspection. The toolbar also exposes both actions. **Menu / Options** opens battle settings, **A / Cross** selects, and **B / Circle** backs out. Use arrows or the D-pad to move focus. The separate [playable sandbox](battle-visual-comparison.md) keeps its existing appearance, animation and audio controls. See the [integration checks](production-battle-integration.md) for implementation and pending acceptance.

## Battlefield layout

Use a classic side view with enemies on the left and heroes on the right. Support up to five party members and six enemies. Use compact, staggered, size-aware formations for small, standard, large, boss and colossal enemies. Define a ground zone for each background and map it through its viewport fit and crop. Align shadows and depth order to ground-contact points. Flying sprites have a separate visual elevation. Rows are cosmetic and have no mechanical effect. Keep the center clear for attack and spell animations, and avoid obscuring either side. Surviving enemies retain their positions when others fall. Label identical enemies A, B, C and so on.

## Command selection and round confirmation

Center a floating contextual command menu in the battlefield. Display the active character’s name and highlight that character and the corresponding status panel. The primary commands are **Attack**, **Special**, **Defend** and **Flee**. Submenus replace the primary menu. Hide the menu during target selection and resolution. Show unavailable commands as disabled and explain why. While a conscious hero is Entangled, Wait replaces Defend in the same slot. Wait has no target, cost, defense bonus, evasion or recovery, and uses the normal action opportunity and status expiration. Existing restrictions on Specials and Flee apply.

Require explicit confirmation before resolving each round. Show every participating character’s queued action and intended targets. Individual revisions preserve other selections. Reject invalid confirmation with an actionable explanation and keep the queue available for correction. A repeated activation cannot resolve the same round twice. Support backward navigation and direct character selection. Skip characters who cannot act when appropriate and show combinations as linked actions. Keep upcoming action order uncertain. A turn-order timeline is out of scope.

Auto Attack is an explicit shortcut at the start of a round. Eligible heroes use basic attacks against the first living enemy, with standard retargeting and initiative. Entangled heroes wait. It returns control after one round and is unavailable during Gaunt’s scripted encounter.

## Target selection

Select targets directly on the battlefield. Show a golden bobbing downward arrow and illuminated ring, with multiple indicators for multi-target abilities. Start on a valid target. Allow ally selection through the party panels. Support keyboard, controller, pointer and touch. Cancel returns the player to the appropriate command menu.

## Party status and enemy information

Keep persistent party panels along the bottom, scaling from one to five members. Five panels use the safe available width. Smaller parties stay centered and panel widths stay bounded. Show portraits, names, exact current and maximum HP and MP, proportional bars, active status icons and the queued action name. Show detailed target information in round confirmation.

Always show enemy names and active status icons. Show enemy HP bars on Easy, regular enemy bars on Normal, and no enemy bars on Hard. Party bars remain visible in all modes. Exact enemy HP and MP remain hidden. Bars are green above 50%, amber above 25% through 50%, and red at or below 25%. Bosses can use larger bars. Inspection is free and shows a general description, active effects and previously observed abilities. Pending a decision on inspection and minibosses, production shows approximate health only when that enemy’s bar is available. The guarded boar uses the regular rule; both Gaunt and the captive use the boss rule. Hidden stats, unobserved abilities and remaining status durations stay hidden. More detailed permanent records belong to a future [bestiary](monsters-and-bestiary.md#bestiary-and-rewards--approved).

## Special menu

Use a fixed-size, scrollable list with consistent ability ordering, descriptions and MP costs. Show learned abilities only, including unavailable ones with reasons. Keep the focused item visible as the controller navigates. Support category tabs when lists warrant them and design for 15–20 abilities per character.

Remember each character’s last confirmed Special across rounds, encounters and saved games. Restore its category and focus even when that Special is unavailable. Require fresh confirmation and target selection. Targets and primary commands are never recalled automatically. Favorites are out of scope.

## Combination attacks

Either eligible participant may initiate a combination. Check active party membership, consciousness, MP, statuses and combination-specific conditions. Unavailable combinations stay visible with all unmet requirements explained. Reserve every participant’s action and skip subsequent command selection for them. If a participant already has a queued action, warn before replacing it. Canceling the warning or target selection keeps the existing actions. Commit the replacement only after target confirmation. Revision or cancellation releases the participants for individual selection.

Ordinary combinations execute at the speed of the slowest participant, using effective SPD. Recheck eligibility immediately before execution. If the combination fails then, all participants lose their action and spend no MP. A successful combination deducts its required MP from each participant. Radiant Blade costs **3 MP per participant** and retains its approved effects. [Combat and progression](combat-and-progression.md) records Paw of Unity’s separate first-action rule.

## Narration and encounter log

Show contextual action narration near the top center. An upper-right book icon opens the full encounter history grouped by round. It starts closed. Production allows opening it between rounds and on the results screen. The sandbox still supports pausing its current playback frame for development review. Make scrolling and navigation work with keyboard, mouse, controller and touch. Check proposed bindings for conflicts before standardizing them.

## Action feedback and pacing

The [battle animation specification](battle-animations.md) defines approved move choreography, synchronized results and the separate preview.

Synchronize sprite reactions, resource bars, floating text, status changes and defeat with action impact. Support simultaneous feedback for multi-target abilities. Defeated enemies fade or visibly disappear. Knocked-out heroes remain visible in an appropriate pose.

| Event | Feedback |
|---|---|
| Normal damage | White floating value |
| Critical damage | Larger gold floating value |
| Healing | Green value prefixed with a plus sign |
| MP change | Blue value with an MP designation |
| Miss, status application/removal, defense | Distinct readable text and appropriate visual cues |

Use gently rising and fading text. Keep flashing and shaking restrained.

Provide **1×, 1.5×, 2× and 3×** in exploration Settings and between-round battle Settings across keyboard, mouse, controller and touch. The default is 1×. Persist the setting across encounters and saved games. Speed scales combat animation and action delays. Narrative dialogue, music, sound-effect playback and idle animation retain their own timing.

**Historical playtest concern:** the original 1× was too fast. The slower 1× received positive physical feedback on December 6 and is retained. At 1×, show complete movement, casting, impacts, reactions and feedback. Faster modes let players move through routine battles more quickly. Support ability-specific choreography and repeated visual cycles when useful. For instance, Lyra may swing twice during one basic attack with one mechanical damage calculation. Use motion and readable impact timing in place of long static waits. Exact timings remain subject to playtesting.

## Introductions

Transition from exploration, let the combatants enter or settle into formation, show a brief encounter announcement, then show commands. Target about two seconds at 1× for ordinary introductions, with battle speed scaling permitted. Scripted narrative introductions use unaccelerated timing.

## Victory, level-up and return

Play party victory animations and a victory fanfare. The party shares one level and one XP total. Animate earned XP into one shared bar and carry excess XP into the next level, subject to the existing cap. Celebrate level-up with golden particles, an announced new level and one distinctive major fanfare per party level.

Show previous stats, new stats and increases side by side, with the portrait next to the stat list. Announce new abilities by name and description. Allow immediate advancement and skipping to a summary. Advance ordinary character screens after a readable interval, holding on newly learned abilities. Evaluate repetition with a full party. Use the [approved difficulty-specific recovery rules](combat-and-progression.md). Fanfare production and approval are tracked in [Audio](audio.md).

After victory and progression, return to the previous exploration location for ordinary victories. Resume its music from the previous playback position when a music override was in use. Allow any scripted follow-up before restoring player control.

## Defeat and scripted battles

A total party knockout invokes a reusable scripted defeat hook and returns the party to the designated checkpoint under the existing recovery rules. The exact defeat narrative is open. A generic Retry Battle menu is out of scope.

Support conditional dialogue, scripted behavior, hidden victory and defeat conditions, mid-battle unlocks and mechanical changes. Communicate objectives through storytelling. Persistent objective banners and early disclosure of hidden conditions are out of scope. In Gaunt’s encounter the story objective is **free Angel**.

During mid-battle dialogue, keep the battlefield and party panels visible. Manual dialogue and enemy announcements accept deliberate fresh input. Ordinary menu, log, Settings and inspection inputs are locked throughout round playback. Dialogue temporarily replaces commands and action narration, uses the established portrait and italicized narrative system, and pauses combat until the same battle state can resume.

## Status effects, idle motion and telegraphing

Use the same status language for allies and enemies, with anatomy-appropriate animation. Show all applicable icons and provide mechanical descriptions on inspection. Remaining durations stay hidden. Specific icon artwork and choreography are provisional.

| Effect | Visual direction |
|---|---|
| Defend | Persistent defensive stance |
| Sleep | Sleeping posture and floating Z symbols |
| Entangle | Vines or webbing |
| Mute | Magical seal |
| Paralyze | Intermittent electrical effects |
| KO | Collapsed or motionless pose |
| Stat increases/decreases | Subtle, distinguishable magical effects |

Keep subtle, staggered idle cycles during commands, targeting, round confirmation and appropriate narrative pauses. Provisional character treatments include Lyra breathing and blinking with possible cape or tail movement, Halo gently floating, Tibbons restless movement, Silkena subtle movement and possible harp adjustment, and Spruce heavy breathing with possible foliage movement.

Future selected powerful enemy attacks can include an optional preparation phase that allows a strategic response before execution. Ordinary attacks do not use this by default. The existing Gaunt encounter retains its current mechanics.

## Interface themes

Navy and gold is the default production interface theme. Parchment is an optional theme in game settings. Persist the choice and apply it immediately with the same layout, interactions and selection cues. Environmental art selection is independent. The sandbox stores its preference separately. Production stores the theme in the existing settings record with navy and gold as the fallback.

## Sound and accessibility

Support distinct navigation, confirmation, attack, impact, critical hit, magic, healing, defense, miss, status, defeat and combination sounds. Synchronize event cues to animation frames, limit overlap, preserve natural playback speed and pitch, and retain independent music and effects volume. Repetitive vocal grunts and spoken attack names are out of scope. The [battle audio specification](battle-audio.md) records the approved sound palette, results recordings and shared settings.

Essential information must also have a non-color, non-audio and non-motion presentation. Use health-bar fill, distinguishable status icon shapes, reasons for disabled commands, visible selection and focus and text for important outcomes. Reduced-motion settings retain core character animations. Preserve keyboard, mouse, controller and touchscreen input.

### December 4 target and playback refinements

Production presents all eligible recipients with ground indicators and one Confirm button for all-enemy and all-ally abilities. The subsequent round review is unchanged. Single-target selection retains its individual hit areas. Acting combatants have a solid ground ring and playback label. Recipients use a dashed marker and narration. Affordances and larger text settings are described in [Playtest refinements](playtest-refinements.md).

## December 5 production presentation

The December 5 implementation initially used on-screen speed choices. [Sessions 9–10](december-6-finale.md) supersede their placement and timing of access. The 1× action clock is slower, with approved choreography and sound assets retained. On-field party HP bars supplement status panels. Knockout and status information follow snapshots. Results use a shared XP screen with explicit continuation and portrait-bearing level-up details. Journal retains the latest log for the session. See [physical playtest and verification](december-5-playtest.md).

## Enemy ability announcements

The acting enemy and named ability appear before the action’s launch, MP change or impact. Manual waits for fresh confirmation. Extended uses a provisional two-second reading window at any battle speed. Quick scales a 650 ms base window by speed. Settings persist independently of speed. Enemy offensive, healing, support, status and boss abilities share this presentation. Basic attacks, routine status ticks and Wibble go directly into playback.
