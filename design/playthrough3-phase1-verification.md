# Chapter 1 Playthrough 3 Phase 1 verification

The branch started from main at `813bae552907824186443a9066f4b9ecab9ee78d` (merged PR #113). The playthrough remains paused at Northern Crossroads. The browser checks used Chromium and the real `/chapter1/` entry point with disposable save fixtures, including a save staged at the playtester’s checkpoint. The fixtures represent the checkpoint and progression. The playtester’s actual save file was unavailable.

## Save compatibility

| State | Behavior and coverage |
| --- | --- |
| Exported saves, three manual slots and autosaves | Version 1 and the existing edition namespaces remain in use. The test suite covers portable saves, slot isolation, and representative saves before recruitment through chapter completion. Chromium restored checkpoint fixtures through Continue. |
| Sign bases and Robert | A Chapter 1 save on a formerly walkable sign or Robert’s new tile loads at an adjacent walkable, same-elevation position. The adjacent route and dialogue are preserved. |
| Fallen tree | The existing inspection flag, Stumpcrusher victory, or purification opens the route. All three use the moved trunk’s collision. Older saves on the newly solid footprint move one tile south. Existing saves on old bypass coordinates retain the prior relocation rules, and invalid follower positions are restored safely by the existing parser. |
| Stepping stones | A mid-crossing save remembers its entry bank where available. Older saves on the stones remain walkable. The landing dialogue is recorded in the existing woodland flags and each completed game shows it at most once. A naturally scheduled encounter waits for the first landing exchange and survives reload. |
| Party and permanent rewards | Recruitment still uses the established progression. The Spiritstone uses the original award checks and treasure flag, with an autosave at award time. Battle XP, stats and ability eligibility are applied by the existing engine before results. Skipping the presentation leaves the earned progression intact. |
| Bestiary, settings and suspension | Defeat counts and discovery thresholds persist. Accessibility Restore Defaults changes only controls in its group. Existing automated tests cover private battle suspension, checkpoint recovery, defeat and restoring the original RNG stream. |

## Regression checks

| Area | Automated | Chromium |
| --- | --- | --- |
| Entry points and save loading | Chapter 1 and Willowbrook edition, namespaces, version 1 imports and resume paths | New Chapter 1 game, original Willowbrook boot, multiple existing progression states, and Northern Crossroads sign |
| Settings and navigation | Existing settings and gamepad input coverage | Reset via keyboard, immediate update, unrelated value preservation, and reload |
| Village and maps | Both cottage doors, all seven desk approaches, 11 sign bases and their authored interaction positions, Robert and older-position migrations | Both playable cottage doors, desk from behind, Brookside Trail and Northern Crossroads signs, and Robert’s approach |
| Berry and Grayson | Actual healing, maximum HP, KO preservation, consumed bush state and dialogue order | Berry heal and already-picked response, plus Grayson’s acknowledgment and portrait change |
| Recruitment and Spiritstone | Existing recruitment and reward conditions, once-only flags and save/load | Rising Paws started at both reward pages. Recruitment played once, reached its end, and returned to Willowbrook music. Spiritstone appeared immediately in the autosave. |
| Woodland scenes | Tree flight endpoints, reduced-motion completion, physical collision, tree flag, both crossing directions and deferred encounter | Dialogue hidden during oak and tree movement, automatic return to dialogue, push and reload, both stepping-stone approaches, and emulated touch crossing |
| Battle timing and progression | Damage and contact audio align, battle speeds, per-ability page ordering and legacy result behavior | Victory with and without a level and abilities, separate Lyra and Halo ability pages, and skip followed by save reload |
| Bestiary and Battle Log | Original disclosure rules, existing input tests | Undiscovered entries omit threshold counts. Keyboard and simulated gamepad scroll the log. Gamepad focus can reach Back and return to Journal. |
| Critical hits and Buck | Seeded resolver checks and practice simulations | Findings and proposed stats in [the combat audit](playthrough3-combat-audit.md) |

The full suite ran with `npm test` and passed all 313 tests. The focused combat simulation is reproducible with `node tools/audit-playthrough3-combat.mjs`.

## Presentation timing

The standard battle playback clock already runs at 0.72 of nominal choreography time. Faster choices scale the same timeline at their selected rates.

| Basic attack | Advance | Impact | Return travel | Total at 1× setting |
| --- | ---: | ---: | ---: | ---: |
| Lyra, original | 420 ms | 1,000 ms | 410 ms | 2.43 s |
| Lyra, Chapter 1 phase | 650 ms | 1,230 ms | 520 ms | 2.90 s |
| Halo, both | 1,050 ms | 1,050 ms | 670 ms | 2.64 s |

Advance, impact and return travel are nominal times on the choreography timeline. Lyra’s revised total is 1.39 s at 1.5×, 1.05 s at 2× and 0.70 s at 3×. Each engine impact stays aligned with its visual feedback and combat audio. The original edition retains its existing choreography.

The oak ascent and descent use 2.7 s and 2.05 s. The fallen-tree flight, return and push use 3.2 s, 2.45 s and 3.4 s. The dialogue box clears during these actions, with room for attention before travel and for the pose to settle afterward. The push moves three tiles west and one south to park the log beside the route. This lets Lyra physically move with it while keeping a usable north–south passage. The stepping-stone line starts after landing. Reduced motion preserves the same game state without the staged movement or hop.

The general pacing review covered the Halo discovery, opening/mentor gestures, Brookside reflection, area transitions and cave/recovery beats. The selected oak and tree actions received changes. Short incidental gestures and the existing multi-step split between movement and dialogue retained their timings.

## Evidence and manual follow-up

- [Accessibility settings](playthrough3-phase1-evidence/accessibility-defaults.jpg)
- [Whiskerpaw’s aligned cottage approach](playthrough3-phase1-evidence/cottage-alignment.jpg)
- [Ancient Oak flight](playthrough3-phase1-evidence/oak-flight.jpg)
- [Lyra pushing the trunk](playthrough3-phase1-evidence/tree-push.jpg) and [cleared route](playthrough3-phase1-evidence/tree-cleared.jpg)
- [Stepping-stone hop](playthrough3-phase1-evidence/crossing.jpg) and [Robert’s trail placement](playthrough3-phase1-evidence/camp.jpg)
- [Spiritstone award](playthrough3-phase1-evidence/spiritstone.jpg)
- [Lyra learns Heal](playthrough3-phase1-evidence/learn-lyra.jpg) and [Halo learns Holy Light](playthrough3-phase1-evidence/learn-halo.jpg)

Manual verification still covers the rest of the third playthrough, the creator’s own save, controller and touchscreen hardware, listening to the full fanfare and music transitions on a real device, and subjective animation timing at each battle speed. The Chromium controller and touch checks used simulated input. Buck’s candidate stats require approval. The original full transcript and playtest screenshots were unavailable for direct inspection. The [testing log](playthrough3-testing-log.md) uses the recovered numbered summaries and records deferred work.
