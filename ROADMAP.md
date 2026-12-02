# Paw Quest RPG development roadmap

The release goal is a complete, playable Chapter 1, **The First Ember**, for the Christmas playtest. The [live game](https://iramler.github.io/paw-quest/willowbrook/) currently runs from Lyra waking in Willowbrook to the entrance of Gaunt’s Cave. The [combat sandbox](https://iramler.github.io/paw-quest/sandbox/) and [visual comparison](https://iramler.github.io/paw-quest/willowbrook-visual/) are separate test surfaces.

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

## Current Chapter 1 baseline

| Component | Status | Evidence or remaining check |
|---|---|---|
| Willowbrook opening and departure | Implemented | Approved Scenes 01–05, resident interactions and branching, Halo recruitment, Heartstone, Whiskerpaw’s tutorial and Buck’s separate farewell. Earlier Willowbrook functionality was provisionally accepted. Current fixes and device coverage are in [#48](https://github.com/iramler/paw-quest/issues/48). |
| Woodland and Rocky Foothills | Implemented | Connected maps, randomized encounters, guarded chest, spring/checkpoint, persistent party state and safe foothills. Human pacing across the full route remains open. |
| Combat and progression | Implemented | Lyra/Halo, nine regular enemies, resolution, recovery and impact snapshots. Gaunt, Angel and Radiant Blade can be exercised in the combat sandbox. Production cave integration remains pending. |
| Saves and controls | Implemented | Save slots, portable JSON, autosave, keyboard, pointer, touch and standard gamepad. Fullscreen was tested in browser emulation. Physical device and completion-save tests remain open. |
| Artwork | Implemented | Approved Lyra and Halo assets are in use. The production environment and provisional NPC/monster art remain in use. Mode C is an experiment and Mode D is a mockup. Neither is a production style decision. |
| Audio | Implemented | Approved exploration assets and playback settings are in place. Cave and corruption use production audio logic exercised in fixtures. Listening and connected cave coverage remain open. |
| Historical foundation checks | Verified | User accepted the initial desktop smoke test in PR #1 and one-on-one combat smoke test in PR #3. See [Development](DEVELOPMENT.md) for scope. |

## Chapter 1 Christmas release

Priorities below organize the release work. P0 blocks the complete chapter. P1 covers core implementation and acceptance. Christmas release candidates require a scope decision before they count as release gates.

| Work | Status | Sequence and dependency |
|---|---|---|
| [Connect Gaunt’s Cave](https://github.com/iramler/paw-quest/issues/38) | Approved | P0. Build the structure, encounters, +2 ATK reward and pre-boss checkpoint first. |
| [Set defeat narrative](https://github.com/iramler/paw-quest/issues/39) and [connect the boss, rescue and ending](https://github.com/iramler/paw-quest/issues/45) | Proposed / Approved | Set usable defeat staging and confirm exact remaining dialogue. Integrate existing boss mechanics, purification, escort, ending and save once the cave is connected. |
| [Improve 1× playback and live speed controls](https://github.com/iramler/paw-quest/issues/42) | Approved | P1. Can proceed alongside map integration. Protect sequential impact playback. |
| [Core command and confirmation flow](https://github.com/iramler/paw-quest/issues/40), [combination commands](https://github.com/iramler/paw-quest/issues/46) and [shared XP presentation](https://github.com/iramler/paw-quest/issues/44) | Approved | Candidate slice. Prioritize readable two-hero battles and a complete Radiant Blade path. Use scalable contracts and fixtures. Budget the full panel, long-list and progression presentation separately. |
| [Resolve the art direction and finish essential art](https://github.com/iramler/paw-quest/issues/41) | Proposed | P1. Prioritize cave, Angel and Gaunt readability, then the most visible provisional cast and enemies. Confirm style and acceptable fallback before bulk work. |
| [Verify exploration audio and review battle cue candidates](https://github.com/iramler/paw-quest/issues/43) | Implemented | P1. Listening and interruption tests are required. Current exploration recordings can continue through combat pending battle asset approval. |
| [Device and Willowbrook regression checks](https://github.com/iramler/paw-quest/issues/48) | Implemented | P1. Start now for Willowbrook and repeat on the release build. |
| [Whole-route acceptance and balance](https://github.com/iramler/paw-quest/issues/47) | Approved | P0. Begin once the map and ending connect. Verify Normal progression, resource arrival, checkpoint, Easy/Hard behavior, release save and Pages deployment. |

The primary Normal reference remains about 30 regular battles across woodland and cave combined, level 4 entering the cave, and level 5 as the target for Gaunt with only the mandatory Heartstone. See [Chapter 1](design/chapter-1.md) for simulation assumptions and remaining checks.

## Post-Chapter 1 development

- **Approved:** [Full encounter log, free inspection and reusable status presentation](https://github.com/iramler/paw-quest/issues/49). The approved interaction is specified now and scheduled after Chapter 1 as a planning recommendation.
- **Deferred:** Production content and choreography for a full five-member party, long Special lists and category tabs. Design shared formation, selection, queued-action and save interfaces with this capacity from the start.
- **Deferred:** Later chapters, later recruits, detailed bestiary UI and final discovery rules, a broad combat sound library and opt-in telegraphs for suitable future enemies. Keep the chapter completion save and release gate portable.

## Optional enhancements

- **Proposed:** A full illustrated environment remaster, a higher Halo hover position and broader NPC/portrait polish. Decide after comparing the sandbox and reviewing the asset budget.
- **Proposed:** Rich per-character level-up screens and full celebration choreography in the Christmas build. Test repetition with a larger party before committing to the full sequence.
- **Deferred:** Character motifs and large libraries of custom action effects. The [approved interface](design/battle-interface.md) supports future expansion.

A full environment redraw, complete five-party combat presentation and bespoke animation/audio for every action could each delay the release. These are scope decisions. Finish and playtest the connected chapter before adding those production commitments. Historical implementation notes remain in the [pre-consolidation roadmap](https://github.com/iramler/paw-quest/blob/7195a0c4980ade29b4988117fc76c08bc4ca109f/ROADMAP.md).

## Backlog maintenance

Use GitHub Issues for work requiring action and [the decision register](design/unresolved-decisions.md) for questions and approval boundaries. Consolidation found no standalone issues before creating the linked backlog. The older [PR #13](https://github.com/iramler/paw-quest/pull/13) remains open. Its combat feedback and simulation work has a merged successor in [PR #14](https://github.com/iramler/paw-quest/pull/14). Review its disposition separately if it still has work worth retaining.
