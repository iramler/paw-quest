# Development

Install Node 22 or newer. Run `npm test` and `npm run dev`. The game uses native ES modules with no dependency install or build step. Use relative asset URLs for GitHub Pages and keep changes on feature branches until review.

| Entry point | Purpose |
|---|---|
| [Willowbrook](https://iramler.github.io/paw-quest/willowbrook/) | Chapter 1 exploration. On the cave branch, continue to Gaunt’s chamber. |
| [Combat sandbox](https://iramler.github.io/paw-quest/sandbox/) | Standalone party combat, Gaunt/Angel and balance fixtures |
| [Exploration sandbox](https://iramler.github.io/paw-quest/exploration/) | Independent movement and interaction checks |
| [Battle interface comparison](https://iramler.github.io/paw-quest/battle-visual/) | Playable layouts, independent battlefield and interface styles, and occupancy fixtures |
| [Willowbrook visual comparison](https://iramler.github.io/paw-quest/willowbrook-visual/) | Baseline and experimental rendering comparison |

Use the same paths at `http://127.0.0.1:8080` for local development. See the [roadmap](ROADMAP.md) for present implementation and release gaps.

## Maintaining the project record

GitHub is the canonical project record. ChatGPT project conversations are design workshops. Consolidate an explicit approval into the relevant specification before treating it as binding, and record the decision and evidence in the [decision log](design/decision-log.md). Preserve chronology when a newer decision marks an earlier one Superseded. Put unresolved choices and evidence gaps in the [register](design/unresolved-decisions.md).

For each Work session:

1. Review the applicable [approved design documents](design/README.md) and check that source, tests and merged PRs match the current status.
2. Identify the [roadmap item](ROADMAP.md) or [GitHub issue](https://github.com/iramler/paw-quest/issues). Record category, priority, target release, design references, acceptance criteria and dependencies for new work.
3. Preserve approved decisions. If approved instructions conflict or material is missing, record the conflict and request review when it blocks the work.
4. Update the specification and decision log when approved changes occur. Cite the decision source or identify the limit of the evidence.
5. Use Proposed, Approved, Implemented, Verified, Deferred and Superseded as defined in the roadmap. Mark only the tested and accepted scope Verified.
6. Record automated results, browser checks, physical devices and user acceptance separately. Include the build or PR and state what still requires manual verification.
7. Update the roadmap and linked issues. Keep fixes awaiting acceptance in the verification backlog and deduplicate against existing issues and merged work.
8. Report what changed, what remains open, decisions made during implementation and any release impact.

## Battle interface comparison

See the [playtest guide](design/battle-visual-comparison.md) for setup, screenshots, implementation limits and browser verification. The comparison ships as a standalone static entry point. The published URL runs the revision on main. For refinement-branch review, see the local instructions in the guide. The tests distinguish simulated and physical input.

## Battle animation checks

See [Battle animations](design/battle-animations.md) for the design, asset provenance, browser paths and physical playtest. With the local server running, run `python tools/check-battle-animations.py` using Playwright Chromium. An optional `--capture` run also needs Pillow.

## Battle audio checks

See [Battle audio](design/battle-audio.md) for the approved source index, synchronized preview, loop boundaries and listening checks. With the server running, use `python tools/check-battle-audio.py` with Playwright Chromium.

## Production battle verification

See [Production battles and field healing](design/production-battle-integration.md) for the shared runtime, test routes, screenshots and remaining acceptance. With the local server running, run `python tools/check-production-battles.py` with Playwright Chromium for the continuous Chapter 1 route. Set `PAW_QUEST_STAGED=1` for short fixture-based input and defeat checks. The port, browser executable and optional capture directory can be set through `PAW_QUEST_URL`, `CHROMIUM` and `PAW_QUEST_CAPTURE`.

## December 4 usability verification

See [Playtest refinements](design/playtest-refinements.md) for controls, changed defaults and capture links. With the local server running, use `python tools/check-playtest-refinements.py` for focused tests. Run the continuous Chapter 1 checker as well when changes touch map or combat flow.

## Retained verification and development notes

The dated notes below describe the build at the time of each check. Use the roadmap and current specifications for present status.

## Deployment verification — 2026-11-29
User screenshot confirms Pages publishes main / (root). PR #1 merged after successful CI. User confirmed all five desktop smoke checks at https://iramler.github.io/paw-quest/sandbox/: load, placeholder rendering, sample generation, seed reset reproducibility, and return to landing page. Landscape mobile remains unverified; concrete gameplay data and state schemas remain outstanding. Proceed with Chapter 1 combat data and shared engine; no gameplay changes.

## Willowbrook playtest
Run `npm test` and `npm run dev`, then open `http://127.0.0.1:8080/willowbrook/`.
Start a new game, meet Whiskerpaw, follow the clue, and escort Halo back. Check Party and Upgrades before trying the eastern trail. Save and reload during the escort and after recruitment. Gaunt’s chamber now begins the [production finale](design/chapter-1-finale.md). Combat and exploration sandboxes retain their own entry points.

Willowbrook uses browser-local slots and a separate autosave. The version 1 portable JSON envelope is implemented in `src/engine/willowbrook.js`. It stores persistent gameplay state and reconstructs derived hero stats on load. Future versions will need migrations when the schema changes.

### Willowbrook controller input
Connect a standard-mapped gamepad and press a button while the game tab is focused. Use the D-pad or left stick for movement and menus, A / Cross for confirm, B / Circle for back, and Menu / Options to open or close the pause menu. Browser file pickers can require mouse, keyboard or touch input.

### Woodland Trail

The Willowbrook gameplay link continues east after Whiskerpaw’s authorization and Buck’s farewell. The independent combat sandbox remains available for isolated testing. Load an older Willowbrook save with Continue or Load.

Run `node tools/simulate-trail.mjs 200 42000` to reproduce the route simulation. An optional comma-separated six-number argument replaces the minimum/maximum interval for each region, in Lower/Middle/Upper order, for that simulation only. Runtime groups and intervals live in `src/data/encounters.json`. The simulator uses production maps, step handling, combat, and recovery with a fixed coordinated attack/heal policy. It retries from the checkpoint after a defeat and does not choose to flee. Regular battle averages include encounters on retraced paths and exclude the optional scripted guard.

The version 1 envelope remains compatible. A random sequence seed is optional in stored legacy saves and is assigned when exploration resumes. A Woodland save preserves zone step progress, spring use, checkpoint, battle-earned resources, and bestiary counts. Combat has a separate single-use continuation at stable command boundaries. See [battle suspension](design/battle-suspension.md) for storage, device checks, and reproduction commands.


### Willowbrook completion milestone

Implemented the approved new-game sequence, all permanent residents and their specified branches, household objects and dinner rotation, Halo's discovery and return, one-time Heartstone, tutorial and farewell. The fullscreen toggle is available in exploration and combat, with a browser-window fallback and portrait phone rotate prompt. The existing woodland route remains playable. Browser emulation and physical-device acceptance are tracked separately.

Verification for PR #29: 67 Node tests and the seeded combat CI job passed. A 10-seed trail smoke test for each difficulty and route completed all 60 runs. Chromium verified a fresh opening through woodland combat, save/reload, a native fullscreen round trip during exploration and combat, viewport fallback and orientation changes on emulated phones, tablet layout, and simulated standard-gamepad menu focus. Physical phones, tablets and controllers await playtesting.

### Willowbrook playtest follow-up

- **PQ-001** — Halo appears on the west side of the bush and approaches Lyra along the clear path. Regression coverage checks all three legal sides of interaction.
- **PQ-002** — Residents take short steps within their existing interaction tiles, with staggered pauses. The animation clock pauses during dialogue, the chapter title, and menus. Buck and Dock stay stationary. Tile occupancy and saves use the original anchors.
- **PQ-003** — The earlier deferral is Superseded by the approved expandable encounter log. Its implementation is tracked in [#49](https://github.com/iramler/paw-quest/issues/49).
- **PQ-004** — Scene 05 presents the approved urgent Wibble as a nonverbal caption and animation before Whiskerpaw responds. See the [approved sequence](design/dialogue/chapter-1.md) for later narrative refinements. The scene also captions his approved change in expression using the existing art.
- **PQ-005** — The existing combat engine reselects a living enemy when the queued target falls. Regression tests verify the resulting action target and MP cost for Attack, Holy Light, and Power Slash when both heroes select the same enemy. A special queued after the final enemy falls uses no MP.
- **PQ-006** — The mirror is beside Lyra’s bed, and Lyra looks toward it during the opening. Version 1 saves on the newly occupied tile resume one step south.

### PQ-005 — Battle playback timing

The playtest report was traced to presentation. The woodland battle and combat sandbox both drew the resolved round while replaying its actions. They now use combatant snapshots taken at each action and impact. Canvas sprites, resource readouts, damage numbers, healing, and status changes advance together. A multi-target action presents its hits in one impact. Victory, revival and Continue become available after the final impact completes. The existing battle log layout remains in use, with the settled round's messages shown after its playback.

### Willowbrook narrative refinements

Scenes 01–05 use shared narrative-page data and semantic italics. Poppy’s No loop repeats the pleading gesture, and Buck’s farewell uses a separate saved clearance flag after mentor authorization. The Heartstone keeps its +5 maximum HP reward and is the first data-configured use of the reusable stat enhancement presentation. Effects use existing sprites, a small Canvas item and particles, and a short synthesized cue. Reduced-motion mode uses a shorter, subdued effect.

### Approved NPC sprites

The production exploration renderer uses four approved directional sheets for Mom, Dad, Hazel and the existing Lower Woodland Rabbit Lookout. See [asset mapping and registration](design/artwork-and-interface.md#approved-npc-sprite-integration). Runtime actor IDs, collision and dialogue remain unchanged.

For a hands-on check, run `npm run dev` from the PR branch and open `http://127.0.0.1:8080/willowbrook/`. Speak to both parents, watch Hazel’s short stroll and follow her clue, then speak to the Rabbit Lookout on the route to the guarded chest. Check the rabbits’ ear height next to Lyra and the return to idle at the end of each stroll. Verify scale and legibility on a physical phone in landscape.

Verification on the integration branch: 127 Node tests passed. Chromium at 1366 × 850 and emulated landscape touch at 844 × 390 loaded the production exploration page. The checks covered a fresh opening, existing ambient frame transitions, parent dialogue and facing, Hazel’s clue, Halo discovery, the Lookout’s warning, a scripted boar victory and collecting the guarded chest. The focused interactions used valid staged saves with the existing game state and the usual in-game controls. No page errors or failed asset requests were observed. Physical devices and visual acceptance remain open.

### Gaunt’s Cave development

Check out the cave integration branch, run `npm test` and `npm run dev`, and open `http://127.0.0.1:8080/willowbrook/`. Continue an existing exploration save through the Rocky Foothills or import a version 1 fixture through Load. See the [cave route guide](design/gaunt-cave-route.md) for the map, simulation commands, optional treasure and boss arrival fixtures.

### Chapter 1 finale playtesting

Use the [finale guide](design/chapter-1-finale.md) for local play, the seeded evaluation and migration fixture. Import an old arrival save to jump to the cave or use the regular Chapter 1 route. On the finale branch, Whiskerpaw’s last conversation autosaves completion before the title card. Final character art, script wording and physical device playtesting remain subject to review.


### Chapter 1 Mode D art integration

The [environment guide](design/mode-d-production.md) records the new props, resolution budget and map coverage. The production page uses Mode D. The visual comparison remains available for A/B/C. Use the branch preview to retest the visible mirror, the solid island and the original movement, saves and encounters.

## December 5 physical playtest refinements

The [feedback matrix and playtest procedure](design/december-5-playtest.md) describe the current Chapter 1 build. Serve locally with `npm run dev`. Use `/willowbrook/?dev=1` for isolated travel, level setup and cue audition. The normal game uses its production save keys, while the tools use a separate namespace. Run `npm test`, `node tools/simulate-december-playtest.mjs`, `python tools/check-production-battles.py` and `python tools/check-playtest-refinements.py`. Set `CHROMIUM` if using a system Chromium executable. With the production browser test, `PAW_QUEST_STAGED=1` selects landscape and captive-failure checks instead of the continuous route.

## Dynamic encounter introduction prototype

See the [prototype walkthrough](design/encounter-introduction.md) for the developer-only Classic and Dynamic comparison, terrain fixtures, artwork requirements and reproduction commands.

## December 6 refinements

See the [Session 8 investigation and verification guide](design/december-6-playtest.md) for re-running the browser routes, checking migrated saves and reproducing the matched-seed comparison.

## Sessions 9–10 finale regressions

See the [finale refinement report](design/december-6-finale.md) for the review build, seeded balance comparisons, legacy migration and the physical checklist. With `npm run dev` running and Playwright Chromium installed, run `PAW_QUEST_SEED=42002 python tools/check-production-battles.py` for a continuous direct run. Use `PAW_QUEST_SEED=42001 PAW_QUEST_TREASURE=1` for Quartz Hollow or `PAW_QUEST_STAGED=1` for separate mobile, controller, save and defeat cases. Set `PAW_QUEST_CAPTURE` to a local directory for screenshots.

## December 7 narrative completion

The [narrative implementation report](design/december-7-narrative.md) documents the new finale, save migration, terminology and physical checklist. The `tools/check-production-battles.py` seed routes now finish at Lyra’s bed. `PAW_QUEST_STAGED=1` also checks existing saves, the new ending choices and small landscape interfaces. Use the same local server and Chromium setup above.
