# Environmental rendering sandbox — checkpoint A
Baseline: 1e473230be8bdca1e02f2957c2b8ffcf23ad6a76 (main).
Scope restricted to experiments/environment-rendering; no production imports, persistence or workflow edits.
Pages workflow gates deploy on main and excludes this directory from site assembly. PR can build a nonpublic staged artifact; it cannot deploy.
Assets copied unmodified from supplied ZIPs; original archives retain masters. Anchor x measured from median lower 12 opaque trunk pixels (provisional); y from visible alpha bottom. Terrain manifest source had legacy 24px logical dimensions; this sandbox follows 48px tiles and user-requested world repeats. Paving source 384px, displayed at 288px. No artistic modification.

## Checkpoints on GitHub
- A `bf2127e6c72bc21378cfd97478657fde167870b9` assets, isolated directory and shell (not a playable checkpoint yet).
- B `25931b316d877fa6166503390222798dd5b5c7fa` masks, chunk cache, image loader.
- C `fc844089d56c7f310cc1b3decaefff7447605ed2` character/camera, modular layers and reveal.
- D `12ad20dde456b8cb07ced44e45fb57b91da34ac5` generator dependencies + spatial diagnostics; first full runnable integration.
- E `a37f9a50e46efd55bf955a5c3768e2d457a2eb43` test harness, deterministic fixes, 50-seed experiment. Local Node tests pass; browser execution is pending.
- Draft PR [#129](https://github.com/iramler/paw-quest/pull/129); never merge during this assignment.

A–C intermediate commits are incremental code snapshots, not individually playable versions; D is the first full runnable integration. Remote commits were transferred through GitHub Git object API with blob hash checks because git push authentication was not configured; the branch is recoverable directly via GitHub.

Resume: checkout experimental branch, run local dev as README, run model suite, run desktop Playwright sandbox test, inspect and preserve screenshots and performance report. Browser performance, real mobile, original Concept D reference comparison and eventual production map adapters not validated. No gameplay changes authorized.
