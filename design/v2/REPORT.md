# Paw Quest V2 implementation and test report

December 20, 2026 · [Play private V2](https://paw-quest-v2-dev.tealalto64.chatgpt.site) · [Draft PR #130](https://github.com/iramler/paw-quest/pull/130) · [Device checklist](TESTING.md) · [Architecture and roadmap](ARCHITECTURE.md)

**Ready for creator testing.** The development edition loads Chapter 1, adapts the viewport and interfaces, and routes taps through the existing movement loop. Physical-device and full-story acceptance remain open. Keep the draft separate from the Christmas release.

## Recovery and release boundaries

| Item | Verified state |
| --- | --- |
| Base | main at 1e473230be8bdca1e02f2957c2b8ffcf23ad6a76 at start and recovery |
| Branch | implementation/v2-responsive-navigation |
| [Tested runtime](https://github.com/iramler/paw-quest/commit/f6db67daa13c38caf79618872fda641c92ad2f75) | f6db67daa13c38caf79618872fda641c92ad2f75, tree 11b4cc0bac58e1889902f51837c25d7b01be3561 |
| Hosting | Private V2 Site version 1, source 1ebb33f6694faf77b6397edc0065e8c5d8f77191 |
| Sandbox | [PR #129](https://github.com/iramler/paw-quest/pull/129) remains open in draft at 43563a602b1ac900e3254da34625a4ad758a6c5c |
| Pages | [Build succeeded and deployment was skipped](https://github.com/iramler/paw-quest/actions/runs/50567565133). No workflow, release pin, Christmas site, public preview, or sandbox site changed. |

At recovery the six GitHub commits contained the entire runtime. Local commit IDs differ because the GitHub commits were created with separate metadata. All 23 changed files were compared by Git blob SHA. The previously uncommitted file was the architecture guide. The published archive was compared against the staged output. The hosting manifest was the only additional file. The [revision marker](https://paw-quest-v2-dev.tealalto64.chatgpt.site/revision.json) records the tested tree. Follow-up evidence, tests and documentation do not enter the game package.

## Implementation

| Milestone | Delivered | Remaining acceptance |
| --- | --- | --- |
| 1 · Foundation | Separate V2 shell and settings, manual saves, autosave, filename prefix and IndexedDB record keys. Shared Chapter 1 schema and validation. Dedicated fixture namespace. | Exercise an explicit export/import round trip and suspended battle on hardware. |
| 2 · Responsive gameplay | Native field framing, safe areas, pixel-density cap, live resize, portrait controls, stacked battle commands, dialogue scroll, party and records layout, ending styles and fullscreen rotation. | Full story, large text, dense formations, all secondary screens and normal-speed cinematics on hardware. |
| 3 · Navigation | Tap or click to walk, second tap to run, replacement, destination ring, legal approaches, one replan, manual override and cancellation. Movement, encounter and story rules remain in Chapter 1. | Check sprite hit areas, edge doors, real controllers and long routes across devices. |

The changes are concentrated in v2/ and the shared willowbrook.js, willowbrook-art.js, battle-interface-view.js, fullscreen.js and pathfinding.js. The original artwork, audio, maps, story, balance and progression data are unchanged. The retained structure places abilities inside Party. No new inventory, chapter selector or quality settings were introduced. See [the file comparison](https://github.com/iramler/paw-quest/pull/130/files) and [progress log](PROGRESS.md).

## Automated evidence

| Run | Result | Scope |
| --- | ---: | --- |
| [Node on the runtime commit](https://github.com/iramler/paw-quest/actions/runs/50567565084) | 369/369 | Existing 357 cases plus 12 V2 routes, interactions, transforms and scripted-event cases |
| Local Node after recovery | 373/373 | Same suite plus four adapter and storage tests in tests/v2-gestures.test.js |
| [Chromium](https://github.com/iramler/paw-quest/actions/runs/50567565176/job/156031863080) | 10/10 | Six desktop and four mobile |
| [Firefox](https://github.com/iramler/paw-quest/actions/runs/50567565176/job/156031863095) | 6/6 | Desktop |
| [WebKit](https://github.com/iramler/paw-quest/actions/runs/50567565176/job/156031862895) | 10/10 | Six desktop and four mobile |

The 26 browser executions include 15 V2 cases and 11 original-game regressions. The local browser binary was unavailable. GitHub Actions supplied the three engines. Earlier runs superseded by pushes were excluded. The final runtime matrix completed successfully.

- V2 desktop checks cover new game, autosave, manual save and reload with a preexisting Christmas sentinel, replacing a route with an NPC, double-click running, keyboard and simulated controller cancellation, drag rejection, menu interruption, and the cave spring script followed by a viewport change.
- Mobile checks use 390×844 and 844×390. They rotate through the opening dialogue, home, Party and target selection, trigger a seeded encounter with a tap, verify the combat message clears the toolbar, select Attack and an enemy, approach Dad, run to the doorway during rotation, and verify the village autosave.
- Engine fixtures cover Hazel, a sign, berries, fallen tree, Stumpcrusher targeting, Spiritstone, Hidden Hollow, the cave spring, doorway, fallback, sliced A* consistency and camera transforms. The supplemental adapter tests inject gestures, occupancy changes and lifecycle events. They exercise virtual input logic without physical devices.
- Original-game tests also exercise keyboard progression, IndexedDB battle suspension and resume, audio start, storage denial, touch movement and a map boundary. These original-game cases do not establish all those behaviors separately in V2.
- The staged build was also exercised directly in Chrome through the opening, autosave reload, Dad conversation and village transition. The hosted URL returned the expected ChatGPT login gate. The private hosted game was not played through an authenticated account in this session.

Run npm ci, npm test, npx playwright install --with-deps chromium firefox webkit, then npm run test:browser from the branch. See [the browser run](https://github.com/iramler/paw-quest/actions/runs/50567565176) for temporary diagnostics.

## Mobile screenshots from the final runtime

| Scene | Chromium | WebKit |
| --- | --- | --- |
| Home, portrait | [390×844](screens/home-390.jpg) | [390×844](screens/webkit/home-390.jpg) |
| Home, landscape | [844×390](screens/home-844.jpg) | [844×390](screens/webkit/home-844.jpg) |
| Opening | [Dialogue](screens/dialogue.jpg) | [First frame](screens/webkit/dialogue.jpg) |
| Party | [Abilities](screens/party.jpg) | [Abilities](screens/webkit/party.jpg) |
| Combat, portrait | [Commands](screens/battle-portrait.jpg) | [Commands](screens/webkit/battle-portrait.jpg) |
| Combat, landscape | [Targeting](screens/battle-landscape.jpg) | [Targeting](screens/webkit/battle-landscape.jpg) |

## Performance and findings

Run node tools/benchmark-v2-routes.mjs. On Node 24.24.0, ten fixture routes repeated 50 times after ten warm-up rounds yielded a median of 0.047 ms, 95th percentile of 0.239 ms and maximum of 2.120 ms across 500 searches. One search yielded. The longest of 501 work slices was 2.041 ms. Measurements exclude rendering, fixture setup and scheduling delays. Search budgets are cooperative. The sandbox's Pixel and iPad results motivated this work. They cannot establish V2 frame rates.

**Corrected during development.** Staging initially omitted the approved monster manifest. The first isolation fixture used an unparsable test sentinel. Screenshots identified overlapping combat narration and misplaced landscape controls. The selectors and geometry assertions were corrected. Cave discovery zones now accept a selected spring approach. V2 no longer requests a landscape fullscreen lock.

**Open visual observation.** In the first WebKit opening capture, the location and text already refer to Lyra's home while the canvas still displays the village. The later home capture is correct. This may be a single frame between the DOM change and canvas paint. Duration and baseline behavior are unverified. Compare with Chapter 1 on iPad before classifying it. Small rooms also show unused margins in portrait. No new baseline gameplay defect was independently confirmed.

**Limits.** Navigation is cardinal. Hit detection uses authored cells and a small correction for height and resident heads. Large decorative pixels can sit outside those cells. Blocked ground falls back within two tiles. Unrelated scripted zones may prevent a direct route. Select the trigger area explicitly or use manual controls. The tests use reduced motion and representative states. They do not certify every cutscene, the full Gaunt encounter and ending, every menu at every font scale, real controller behavior, seamless music during physical rotation, or sustained mobile performance.

## Publication, rollback and continuation

Sign in with the owning ChatGPT account. Use [the standard V2 URL](https://paw-quest-v2-dev.tealalto64.chatgpt.site) for normal play and [fixture mode](https://paw-quest-v2-dev.tealalto64.chatgpt.site/?dev=1) for isolated playtest saves. No automatic migration is performed.

- Site ID is appgprj_6b27323a32188191bb2b35c05405d34d. Saved version ID is appgprj_6b27323a32188191bb2b35c05405d34d~appgver_edf69b15ee3c8191ac9e250d46241831.
- To update, continue from the current PR head, keep the development entry isolated, run the suites, and stage a clean checkout with node tools/stage-v2.mjs ../v2-static into a fresh directory. Replace the independent Site's dist contents, verify revision.json and the deployment archive, then save and deploy privately to that same Site. Do not publish from GitHub Pages.
- To withdraw this first build, unpublish only the V2 Site. For future regressions, redeploy saved version 1 privately or stage the runtime SHA above. Revert branch changes using ordinary follow-up commits. Do not force-push, merge, clear saves or change the production pin.
- Next, run the [device checklist](TESTING.md), beginning with the opening frame and physical rotation. Record device and map-specific failures on PR #130. Resolve any input or framing regressions before the [Concept D Willowbrook prototype](ARCHITECTURE.md#next-renderer-checkpoint). The environmental renderer and new artwork remain deferred.
