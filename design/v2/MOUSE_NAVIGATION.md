# V2 mouse navigation — incremental implementation

## Baseline and audit

Continue `implementation/v2-responsive-navigation` at 2eb53e51f46b5936da33e3e31fed77c1bbaaeb66 (draft PR #130). The earlier baseline was main 1e473230be8bdca1e02f2957c2b8ffcf23ad6a76. The published V2 Site version 1 used runtime f6db67daa13c38caf79618872fda641c92ad2f75. The prior browser matrix passed 26/26, and the subsequent local Node suite passed 373/373. The working branch was clean at recovery.

The original V2 adapter already accepts mouse primary pointer releases, along with touch and pen. It converts CSS client coordinates via the current painted field view, starts the first walk immediately, changes a nearby second release within 320 ms to a run, replaces destinations, validates legal interactions, and marks the destination. The V2 tests already used real Playwright mouse clicks and double-clicks.

`planRoute` reuses sliced A* and Chapter 1 walkability. The adapter dispatches only cardinal directions into the existing movement loop, which calls `walkVillage` and `recordTravel`. Arrival revalidates the intended target before calling the existing interaction action. No new engine, collision, movement speed, encounter, transition, story or save implementation is needed. This release intentionally retains cardinal steps; a diagonal destination is reached by a legal cardinal route. True diagonal steps remain deferred.

## Changes

- Shared `pointerdown`, `pointermove`, `pointerup`, `pointercancel` and `lostpointercapture` handling. Non-primary buttons and chording cannot start a route; right/middle canvas clicks suppress native browser behavior where supported. Capture loss, drags, UI hits and canceled gestures cannot produce a destination. Release hit testing uses `document.elementFromPoint` because pointer capture can retarget a release across an interface boundary.
- Preserve the first release's original world tile briefly after an ordinary ground route completes. A second qualifying release stays aimed at that tile even when the camera has shifted. Interactions, transitions, manual input, menus, resize, blur and other cancellation paths continue to clear the gesture.
- The former read-only V2 contextual prompt is now a native button, labeled with the legal adjacent target. It calls the existing interaction action; it is disabled during navigation or step cooldown, hidden during dialogue/battle/menu/scripted sequences. Bottom-left placement avoids obscuring the central home doorway. This is an optional fallback for objects whose visible artwork extends outside their authored hit cells. Other editions retain the original read-only prompt.
- No change to speed constants, navigation feedback, path search, save keys/schema, gameplay data, artwork or audio. Pointer type is not a settings preference. Touch, keyboard and controller continue using the same game loop. No custom cursor hover simulation or independent mouse movement system was added.

| File | System |
|---|---|
| `v2/navigation.js` | Shared pointer gesture state and release validation |
| `v2/index.html`, `v2/layout.css` | Interactive, responsive V2 prompt |
| `src/ui/willowbrook.js` | V2-gated rendering/action binding, existing authoritative movement unchanged |
| `tests/v2-gestures.test.js` | Deterministic adapter regressions |
| `browser-tests/v2-mouse.desktop.spec.js` | Cross-browser mouse and hybrid checks |
| `design/v2/MOUSE_NAVIGATION.md`, `design/v2/PROGRESS.md` | Handoff and evidence |

## Verification plan

Run `npm test` and `npm run test:browser` on the branch. Four deterministic adapter cases cover auxiliary buttons, mouse chords, captured UI releases, lost capture, fast arrival, mixed pointer types and legal cardinal routing to a diagonal destination. New desktop browser coverage includes right/middle-clicks, captured UI release, actual saved positions through obstacles and resize/CSS zoom at DPR 2, mouse-only contextual interaction and door transition, seed-triggered combat, and mixed pointer input at DPR 2. The existing V2 browser cases still cover replacement, running, NPCs, spring discovery, manual cancellation, save isolation and mobile rotation. Existing original-edition suites remain unchanged.

Two initial Firefox hybrid runs delivered touch pointerdown/up but no mouse pointerdown/up after switching. A third run explicitly moved the emulated mouse after a 450 ms delay, with the same event-delivery limitation. The mixed-input assertion is skipped only if the page observes no mouse pointerdown at all in Firefox. Independent high-density mouse and emulated-touch checks both succeeded in Firefox. Chromium executed the actual handoff. The event evidence is attached to the workflow logs rather than treating the unsupported emulation case as a game pass. No mouse-event compatibility fallback was added because that could duplicate touch navigation on real hybrid hardware.

A CSS zoom simulation and Playwright emulation do not establish actual browser toolbar zoom, real fullscreen on each OS, physical hybrid devices, gamepad hardware, or a complete mouse-only Chapter 1 playthrough. Confirm these manually.

## Manual checklist

1. Open [V2 development](https://paw-quest-v2-dev.tealalto64.chatgpt.site), using the owner account. Keep the original Christmas edition and preview separate.
2. Single-click clear ground. Confirm immediate walk and destination ring. Double-click the same far tile to run. Change destination mid-route. Click a blocked tile and notice the nearby fallback.
3. Click Dad, then advance his dialogue with the mouse. Use the adjacent Interact button once. Click the home doorway and Continue through the chapter title. Try signs, berries, stones, doors, springs and a visible guard in representative regions.
4. While auto-walking, press a keyboard arrow or direction on a controller. Confirm auto-navigation stops. Try touch and mouse in alternation on a hybrid device.
5. Right/middle-click the world; drag over the world; begin a click near an overlay and release over it. Confirm no new destination. Use menus, Party, settings, save/load and battle controls with the mouse; check that the world does not move behind them.
6. Resize, maximize, enter/exit fullscreen and vary actual browser zoom and OS scaling. Click a known tile after camera motion. Try tall and wide windows. Verify the ring and arrival.
7. Trigger an encounter, select Attack and target, then return to the field. Ensure the old route is gone. Check scripted discovery and map transitions.
8. Save and load, including an existing V2 save. Test the touchscreen navigation on Pixel Chrome and iPad Safari again. See [TESTING.md](TESTING.md) for the complete device checklist.

## Rollback

Restore isolated Site version 1 (or redeploy its tested runtime described in [REPORT.md](REPORT.md)) if the new build regresses. V2 saves remain compatible across the two versions. Revert using ordinary commits exclusively on the V2 branch. Never change the Pages production pin, main, existing preview or environmental lab.

## Final regression evidence — December 20, 2026

| Check | Passed | Skipped | Failed |
|---|---:|---:|---:|
| [Node and seeded simulations](https://github.com/iramler/paw-quest/actions/runs/50620025829) | 377 Node tests | 0 | 0 |
| [Chromium desktop + mobile](https://github.com/iramler/paw-quest/actions/runs/50620025828/job/156195409602) | 14 | 1 | 0 |
| [Firefox desktop + independent touch emulation](https://github.com/iramler/paw-quest/actions/runs/50620025828/job/156195409261) | 10 | 1 | 0 |
| [WebKit desktop + mobile](https://github.com/iramler/paw-quest/actions/runs/50620025828/job/156195409512) | 14 | 1 | 0 |
| **Browser total** | **38** | **3** | **0** |

The two Chromium/WebKit skips are the Firefox-only independent touch-emulation case; mobile coverage executes in both engines. The Firefox skip is the hybrid handoff for which the automated browser never emitted a mouse pointerdown after the emulated touch. All three engines passed the DPR 2 saved-coordinate test, NPC and prompt interaction, mouse-only doorway progression, seeded encounter and existing desktop suite. The mobile suites passed on Chromium and WebKit. Neither real mouse/touch hardware nor a physical controller was exercised.

Local Node also passed 377/377. Local Playwright launch was blocked by a missing Chromium executable behind /usr/bin/chromium, so the successful browser evidence is from GitHub Actions. The final [browser run](https://github.com/iramler/paw-quest/actions/runs/50620025828) tested commit 76b7abdfd3009e7ee11971847db4bc51d2dc8c60, tree 75ae439aa4106573441fd09294e6bd90fcce9295. This is the precise tree recorded in the staged development build. The package comparison against Site version 1 changed only the V2 entry documents, navigation module, V2 CSS, the gated shared UI module, and revision marker. Assets, audio, data, saves, and production workflows were untouched.

[Pages CI](https://github.com/iramler/paw-quest/actions/runs/50620025798) built and smoke-tested successfully; deploy was skipped. GitHub's comparison of main with 1e473230be8bdca1e02f2957c2b8ffcf23ad6a76 returned identical, and PR #130 was verified open in draft. No changes were made to the existing preview or environmental lab. No production merge or deployment was requested.

## Isolated publication

- Live URL: [Paw Quest V2 development](https://paw-quest-v2-dev.tealalto64.chatgpt.site). The owner-only access policy remains unchanged; authenticate with the owning ChatGPT account.
- Site version 2, saved version ID `appgprj_6b27323a32188191bb2b35c05405d34d~appgver_0697609b59688191aff06af5a72608a2`.
- Site source commit `3cc73c88e2556ae70323850e85720e1c7a58e3bb`; deployment `appgdep_6b27bfeb5cc4819183ddc01ba85cf99f` succeeded. The archive's dist directory matched the tested staging directory byte-for-byte except for its hosting manifest. The revision marker is `75ae439aa4106573441fd09294e6bd90fcce9295`. A metadata read confirmed version 2 at the existing URL. The authenticated live game was not played in this session.
- V2 storage remains on the same Site origin and namespace, so existing V2 saves persist. Reload to pick up code. For rollback redeploy saved Site version 1 privately; do not clear browser storage. Version 1 ID: `appgprj_6b27323a32188191bb2b35c05405d34d~appgver_edf69b15ee3c8191ac9e250d46241831`.
- Next: perform the manual checklist, especially real hybrid hardware, actual browser zoom and fullscreen, a mouse-only Chapter 1 playthrough, Pixel Chrome and iPad Safari. Report map-specific failures in draft PR #130 before Concept D environmental work.
