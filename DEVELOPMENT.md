# Development
Install Node 22 or newer. No dependencies or build step. Run `npm test` and `npm run dev`, then open http://127.0.0.1:8080/sandbox/. Use native keyboard focus and pointer/touch controls. The sandbox currently demonstrates module loading, Canvas and deterministic RNG only. Use feature branches and PRs; keep main stable. CI and actual desktop/mobile/Pages verification are pending. Root landing page is unchanged. Use relative URLs for project Pages hosting.

Verification: GitHub Actions run 46263032148 completed successfully, including npm test on Node 22, for commit fd558cfc. Browser, mobile and Pages verification remain outstanding; foundation not accepted yet.

## Deployment verification — 2026-11-29
User screenshot confirms Pages publishes main / (root). PR #1 merged after successful CI. User confirmed all five desktop smoke checks at https://iramler.github.io/paw-quest/sandbox/: load, placeholder rendering, sample generation, seed reset reproducibility, and return to landing page. Landscape mobile remains unverified; concrete gameplay data and state schemas remain outstanding. Proceed with Chapter 1 combat data and shared engine; no gameplay changes.

## Willowbrook playtest
Run `npm test` and `npm run dev`, then open `http://127.0.0.1:8080/willowbrook/`.
Start a new game, meet Whiskerpaw, follow the clue, and escort Halo back. Check Party and Upgrades before trying the eastern trail. Save and reload during the escort and after recruitment. The trail is the endpoint of this build. Combat and exploration sandboxes retain their own entry points.

Willowbrook uses browser-local slots and a separate autosave. The version 1 portable JSON envelope is implemented in `src/engine/willowbrook.js`. It stores persistent gameplay state and reconstructs derived hero stats on load. Future versions will need migrations when the schema changes.

### Willowbrook controller input
Connect a standard-mapped gamepad and press a button while the game tab is focused. Use the D-pad or left stick for movement and menus, A / Cross for confirm, B / Circle for back, and Menu / Options to open or close the pause menu. Browser file pickers can require mouse, keyboard or touch input.

### Woodland Trail

The Willowbrook gameplay link continues east after Whiskerpaw’s authorization and Buck’s farewell. The independent combat sandbox remains available for isolated testing. Load an older Willowbrook save with Continue or Load.

Run `node tools/simulate-trail.mjs 200 42000` to reproduce the route simulation. An optional comma-separated six-number argument replaces the minimum/maximum interval for each region, in Lower/Middle/Upper order, for that simulation only. Runtime groups and intervals live in `src/data/encounters.json`. The simulator uses production maps, step handling, combat, and recovery with a fixed coordinated attack/heal policy. It retries from the checkpoint after a defeat and does not choose to flee. Regular battle averages include encounters on retraced paths and exclude the optional scripted guard.

The version 1 envelope remains compatible. A random sequence seed is optional in stored legacy saves and is assigned when exploration resumes. A Woodland save preserves zone step progress, spring use, checkpoint, battle-earned resources, and bestiary counts. Combat is transient and cannot be saved mid-encounter.


### Willowbrook completion milestone

Implemented the approved new-game sequence, all permanent residents and their specified branches, household objects and dinner rotation, Halo's discovery and return, one-time Heartstone, tutorial and farewell. The fullscreen toggle is available in exploration and combat, with a browser-window fallback and portrait phone rotate prompt. The existing woodland route remains playable. Browser emulation and physical-device acceptance are tracked separately.

Verification for PR #29: 67 Node tests and the seeded combat CI job passed. A 10-seed trail smoke test for each difficulty and route completed all 60 runs. Chromium verified a fresh opening through woodland combat, save/reload, a native fullscreen round trip during exploration and combat, viewport fallback and orientation changes on emulated phones, tablet layout, and simulated standard-gamepad menu focus. Physical phones, tablets and controllers await playtesting.

### Willowbrook playtest follow-up

- **PQ-001** — Halo appears on the west side of the bush and approaches Lyra along the clear path. Regression coverage checks all three legal sides of interaction.
- **PQ-002** — Residents take short steps within their existing interaction tiles, with staggered pauses. The animation clock pauses during dialogue, the chapter title, and menus. Buck and Dock stay stationary. Tile occupancy and saves use the original anchors.
- **PQ-003** — Full-round combat log presentation remains deferred.
- **PQ-004** — Scene 05 presents the approved urgent Wibble as a nonverbal caption and animation before Whiskerpaw responds. The scene also captions his approved change in expression using the existing art.
- **PQ-005** — The existing combat engine reselects a living enemy when the queued target falls. Regression tests verify the resulting action target and MP cost for Attack, Holy Light, and Power Slash when both heroes select the same enemy. A special queued after the final enemy falls uses no MP.
- **PQ-006** — The mirror is beside Lyra’s bed, and Lyra looks toward it during the opening. Version 1 saves on the newly occupied tile resume one step south.

### PQ-005 — Battle playback timing

The playtest report was traced to presentation. The woodland battle and combat sandbox both drew the resolved round while replaying its actions. They now use combatant snapshots taken at each action and impact. Canvas sprites, resource readouts, damage numbers, healing, and status changes advance together. A multi-target action presents its hits in one impact. Victory, revival and Continue become available after the final impact completes. The existing battle log layout remains in use, with the settled round's messages shown after its playback.

### Willowbrook narrative refinements

Scenes 01–05 use shared narrative-page data and semantic italics. Poppy’s No loop repeats the pleading gesture, and Buck’s farewell uses a separate saved clearance flag after mentor authorization. The Heartstone keeps its +5 maximum HP reward and is the first data-configured use of the reusable stat enhancement presentation. Effects use existing sprites, a small Canvas item and particles, and a short synthesized cue. Reduced-motion mode uses a shorter, subdued effect.
