# Paw Quest development roadmap

The release goal is a complete, playable Chapter 1 for the Christmas playtest. The [live game](https://iramler.github.io/paw-quest/willowbrook/) runs from Lyra waking in Willowbrook through the Woodland Trail, Gaunt’s Cave and the [Chapter 1 finale](design/chapter-1-finale.md). The [combat sandbox](https://iramler.github.io/paw-quest/sandbox/) and [visual comparison](https://iramler.github.io/paw-quest/willowbrook-visual/) are separate test surfaces.

[Design index](design/README.md) · [Open decisions](design/unresolved-decisions.md) · [Development workflow](DEVELOPMENT.md) · [GitHub Issues](https://github.com/iramler/paw-quest/issues)

## Status conventions

| Status | Meaning |
|---|---|
| Proposed | Under discussion. Approval is pending. |
| Approved | Design accepted. Implementation pending. |
| Implemented | Code or assets exist. Acceptance testing remains incomplete. |
| Verified | Implementation tested and accepted for the stated build and scope. |
| Deferred | Intentionally postponed. |
| Superseded | Replaced by a later design decision. |

Automated tests establish specific regressions and mechanics. Record acceptance separately for gameplay feel, artwork, audio and actual device use. Working defaults may be approved for implementation while playtesting remains open.

## December 5 physical playtest pass

The [implementation and feedback matrix](design/december-5-playtest.md) covers #63–70. Focus the next physical run on Y and RB, cancelable tutorial reminders, woodland pacing and recovery, audible battle cues, and the whole-route acceptance pass in [#47](https://github.com/iramler/paw-quest/issues/47). Final NPC and monster art remains under #41.

## December 6 finale refinement

The [Sessions 9–10 review](design/december-6-finale.md) covers Gaunt’s scripted battle and Radiant Blade awakening, Angel’s temporary playable role, the Party and battle control changes, and reduced encounter rates. Physical verification remains open, including Hard arrivals and the Willowbrook homecoming.

## December 7 narrative completion

The [latest playtest pass](design/december-7-narrative.md) adds the approved Gaunt report, homecoming and confirmed bedtime. Angel remains playable through completion. Reverify migrated saves, both Halo-linked recovery scenes and the shoreline on physical devices.

## Narrative audit follow-up and active playtime

The [Chapter 1 implementation report](design/chapter-1-narrative-playtime.md) tracks the approved audit resolutions, Angel’s carryover and the playtime feature in [#85](https://github.com/iramler/paw-quest/issues/85). External dialogue pacing review and a depleted Hard return remain open.

## Current Chapter 1 baseline

| Component | Status | Evidence or remaining check |
|---|---|---|
| Willowbrook opening and departure | Implemented | Approved Scenes 01–05, resident interactions and branching, Halo recruitment, Heartstone, Whiskerpaw’s tutorial and Buck’s separate farewell. Earlier Willowbrook functionality was provisionally accepted. Current fixes and device coverage are in [#48](https://github.com/iramler/paw-quest/issues/48). |
| Woodland and Rocky Foothills | Implemented | Connected maps, randomized encounters, guarded chest, spring/checkpoint, persistent party state and safe foothills. Human pacing across the full route remains open. |
| Combat and progression | Implemented | Lyra/Halo, nine regular enemies, resolution, recovery and impact snapshots. Ordinary and scripted encounters use the shared battlefield, commands, choreography and results interface. Field recovery through Abilities is available in exploration. The [production finale](design/chapter-1-finale.md) connects Gaunt, rescue, purification, the return and completion. |
| Saves and controls | Implemented | Save slots, portable JSON, autosave, keyboard, pointer, touch and standard gamepad. Fullscreen was tested in browser emulation. A reference completion save supports regression testing. Physical-device acceptance remains open. |
| [Landscape touch controls and captive Angel](design/chapter-1-touch-and-captive-polish.md) | Implemented | [#90](https://github.com/iramler/paw-quest/issues/90) covers high-priority browser gesture suppression and the 16:9 handheld layout. Phone verification remains open. Angel’s captive poses are implemented and ready for visual review. |
| December 4 playtest refinements | Implemented | [Usability and accessibility review](design/playtest-refinements.md) covers the central well, exploration feedback, combat readability, presets and save management. Physical acceptance remains open. |
| Artwork | Implemented | Approved Lyra and Halo assets are in use, alongside [approved sheets for Mom, Dad, Hazel and the Rabbit Lookout](design/artwork-and-interface.md#approved-npc-sprite-integration). The remaining named residents, Gaunt and Angel now have [individual production assets](design/chapter-1-npc-art.md). Ordinary monster artwork and physical art acceptance remain open. The [production Mode D environment pass](design/mode-d-production.md) covers the existing Chapter 1 route. Physical art acceptance remains open. The [battle comparison](design/battle-visual-comparison.md) implements provisional Mode C and D backdrops. Mode D is approved for future production environment work. Individual backdrops and replacement artwork remain open. |
| Audio | Implemented | The [approved Chapter 1 soundtrack](design/audio.md) includes the main theme, forest and cave battles, Gaunt’s two phases, exploration and results. Purification restores ordinary cave music. Physical listening remains open. |
| Historical foundation checks | Verified | User accepted the initial desktop smoke test in PR #1 and one-on-one combat smoke test in PR #3. See [Development](DEVELOPMENT.md) for scope. |

## Chapter 1 Christmas release

P0 items are release-critical for a complete, playable chapter. P1 covers core implementation and acceptance. P2 covers lower-priority release targets. The full [approved battle interface](design/battle-interface.md) is targeted for Christmas. Prioritize the playable route first and reassess scope if development progress warrants it.

| Work | Status | Sequence and dependency |
|---|---|---|
| [Connect Gaunt’s Cave](https://github.com/iramler/paw-quest/issues/38) | Implemented | P0. [Route, pacing and arrival fixtures](design/gaunt-cave-route.md) are available in production. |
| [Set defeat narrative](https://github.com/iramler/paw-quest/issues/39) and [connect the boss, rescue and ending](https://github.com/iramler/paw-quest/issues/45) | Proposed / Implemented | The playable finale is connected. Approve exact defeat and narrative staging separately and verify the full release route. |
| [Improve 1× playback and live speed controls](https://github.com/iramler/paw-quest/issues/42) | Implemented | P1. Shared [choreography and impact clocks](design/battle-animations.md) run in production and the independent sandbox. Verify 1× pacing and effects during physical play. |
| [Core command and confirmation flow](https://github.com/iramler/paw-quest/issues/40) and [combination commands](https://github.com/iramler/paw-quest/issues/46) | Implemented | P1. Main chapter uses the shared UI, revised action queue, last Special focus and transactional Radiant Blade. Try gamepad and touch, longer ability lists and combo cancellations during acceptance. |
| [Field healing](design/exploration-and-saving.md#field-specials) | Implemented | P1. Use learned restorative Specials from the exploration menu. Verify MP trade-offs and accessibility on the complete physical playtest. |
| [Shared XP and individual level-up screens](https://github.com/iramler/paw-quest/issues/44) | Implemented | P2. The shared XP bar, level-up celebration and individual screens are available in production. Observe readability and repetition in play, including the five-member fixture. |
| [Expandable battle log, enemy and status inspection, and persistent status presentation](https://github.com/iramler/paw-quest/issues/49) | Implemented | P2. Production has round history, pause/resume, observed-ability disclosure and live Chapter 1 status effects. Physical input and final icon artwork remain open. |
| [Finish essential art in the approved Mode D direction](https://github.com/iramler/paw-quest/issues/41) | Implemented / Proposed | P1. Production environments and battle backdrops are integrated for review. Remaining character and monster art, acceptance, and release fallback are open. |
| [Verify exploration and approved battle audio](https://github.com/iramler/paw-quest/issues/43) | Implemented | P1. [Approved battle audio](design/battle-audio.md) is integrated in production and retained in the sandbox. Listen on physical devices for the effect mix, loop joins, and the title, battle, frantic and purification transitions. |
| [Device and Willowbrook regression checks](https://github.com/iramler/paw-quest/issues/48) | Implemented | P1. Start now for Willowbrook and repeat on the release build. |
| [Whole-route acceptance and balance](https://github.com/iramler/paw-quest/issues/47) | Approved | P0. Begin once the map and ending connect. Verify Normal progression, resource arrival, checkpoint, Easy/Hard behavior, release save and Pages deployment. |

The Normal boss target remains level 5 with only the mandatory Heartstone. The December 5 working profile averages about 26 direct regular battles across woodland and cave, with optional exploration adding training opportunities. Direct cave entry most often occurs at level 3 in the current simulations. See [Chapter 1](design/chapter-1.md) for simulation assumptions and remaining checks.

## Post-Chapter 1 development

- **Deferred:** Later-chapter recruits, ability content, and character-specific choreography. The Chapter 1 interface still targets the approved five-member capacity, long-list support and category tabs where warranted.
- **Deferred:** Later chapters, later recruits, detailed bestiary UI and final discovery rules, a broad combat sound library and opt-in telegraphs for suitable future enemies. Keep the chapter completion save and release gate portable.

## Optional enhancements

- **Proposed:** Broader NPC and portrait polish, with the production Mode D environments and Halo’s updated hover awaiting physical verification.
- **Deferred:** Character motifs and large libraries of custom action effects. The [approved interface](design/battle-interface.md) supports future expansion.

A full environment redraw and bespoke assets for every future character or action could delay the release. Sequence the approved Chapter 1 interface work after the playable route and reassess release scope using actual progress. Historical implementation notes remain in the [pre-consolidation roadmap](https://github.com/iramler/paw-quest/blob/7195a0c4980ade29b4988117fc76c08bc4ca109f/ROADMAP.md).

## Backlog maintenance

Use GitHub Issues for work requiring action and [the decision register](design/unresolved-decisions.md) for questions and approval boundaries. Consolidation found no standalone issues before creating the linked backlog. The older [PR #13](https://github.com/iramler/paw-quest/pull/13) remains open. Its combat feedback and simulation work has a merged successor in [PR #14](https://github.com/iramler/paw-quest/pull/14). Review its disposition separately if it still has work worth retaining.

## Save-anywhere and battle suspension follow-up — 2026-12-08

Approved core design direction for family and potential commercial editions. Existing exploration saves/slots/export are implemented; verify rather than duplicate. Next: explicit single-use battle suspension with deterministic restoration. Desired follow-up: automatic interruption recovery. Suggested P1 priority, Christmas inclusion conditional on safe implementation and regression testing; not a new P0 release blocker. See [specification and acceptance criteria](design/exploration-and-saving.md#battle-suspension-and-interruption-recovery--2026-12-08).

