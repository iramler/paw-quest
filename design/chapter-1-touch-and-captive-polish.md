# Chapter 1 touch and captive presentation

## Implementation

[#90](https://github.com/iramler/paw-quest/issues/90) reported selection and a copy/paste banner during phone play. The former overlay only set `touch-action:none` on buttons. It left text selection and callouts available, used click handlers for actions, and did not track pending action presses alongside movement. The new controls suppress selection, drag initiation, context menus and callouts within the side panels. The canvas also opts out of gesture handling. Dialogue, menus, text fields and browser controls outside these surfaces retain ordinary browser behavior.

Each touch is captured independently. Directions start on press and continue while held in exploration. A, B, Menu and Run resolve once on release over the originating button, in the same input context. Cancellation, lost capture, focus loss, hiding the page or changing gameplay contexts clears pending input. Native click activation is retained for keyboard and assistive technology. Presses held from scene changes cannot select the first battle command or dismiss a new announcement.

Landscape touch devices get two equal side panels using safe-area padding. The left holds the D-pad and Run, and the right holds A, B and Menu. The central viewport keeps its 16:9 aspect ratio, world coordinates and camera. The provisional button width is 34–48 CSS pixels. At 568 × 320 the viewport is about 336 CSS pixels wide, so some battle commands and larger text require scrolling. Narrow battle layouts keep controls out of the narration’s hit area. Battle settings opened in touch mode stay inside the viewport, with Back and directional navigation available from the rails. Physical gamepad activity hides the rails and expands the viewport. The header’s **Touch controls** button restores them. Keyboard and physical controller mappings carry forward.

Angel uses the existing rose sprite sheet. Captive exploration reuses one Hurt frame at the existing hover location. In battle, zero HP has highest priority. Ordinary damage retains its Hurt animation. Forced healing cues Angel’s Cast through the healing impact and a short follow-through. At rest, a conscious captive with MP uses Hurt and a conscious captive at zero MP uses Defeated artwork. Exhaustion never changes HP, target availability, sound cues or the success condition. Gaunt’s release restores normal Wibble rendering and a rescued Angel with zero MP idles normally.

## Verification

- `npm test` covers pointer ownership, cancellation, stale input, duplicate clicks, actual versus visual KO and forced healing at all four speeds. The seeded simulation uses the same engine and adds no combat rules.
- Playwright Chromium exercised production gameplay at narrow and wide phone sizes, including 568 × 320, 844 × 390 and 932 × 430. Checks include selection and context-menu event suppression, sustained movement, simultaneous touches, focus and capture loss, battle commands and targeting, dialogue, menus, fullscreen, controller simulation and touch restoration.
- Staged Chapter 1 saves exercise the Gaunt confrontation, forced healing and return to Hurt, a successful rescue at zero MP, playable Angel’s idle and Heal, and the existing captive defeat and checkpoint path. Existing staged coverage also exercises larger text, keyboard, simulated controller, saves and bedtime.
- Native Android Chrome and iOS Safari callouts were not reproduced in the emulator. Physical phones, controller hardware, notches and thumb comfort remain pending.

Run `npm run dev` and open `/willowbrook/`. With Playwright Chromium installed, run `python tools/check-touch-and-captive.py`. Set `PAW_QUEST_CAPTURE` to a capture directory if needed. Run `PAW_QUEST_STAGED=1 python tools/check-production-battles.py` for existing staged regressions.

## Production screenshots

| Exploration and interface | Angel’s presentation |
|---|---|
| [Narrow phone exploration](screenshots/touch-and-captive/touch-exploration-narrow.webp) | [Captive in the chamber](screenshots/touch-and-captive/angel-captive-exploration.webp) |
| [Wide phone exploration](screenshots/touch-and-captive/touch-exploration-wide.webp) | [Hurt at full HP](screenshots/touch-and-captive/angel-captive-hurt.webp) |
| [Exploration dialogue](screenshots/touch-and-captive/touch-dialogue.webp) | [Forced healing](screenshots/touch-and-captive/angel-forced-cast.webp) |
| [Narrow phone battle](screenshots/touch-and-captive/touch-combat.webp) | [Conscious exhaustion](screenshots/touch-and-captive/angel-exhausted-conscious.webp) |
| | [Rescued follower](screenshots/touch-and-captive/angel-rescued-follower.webp) |
| | [Playable Angel casting Heal](screenshots/touch-and-captive/angel-playable-heal.webp) |

## Physical phone checklist

On Android Chrome and iOS Safari, use both landscape orientations. Hold a direction, drag off its button, then use A and B repeatedly while holding a direction. Check for browser selection, scrolling, callouts and movement continuing after release or after switching apps. Check fullscreen and notch clearance, try dialogue, the Party menu and the battle Settings dialog on a narrow display with Extra Large text, then use a controller and tap **Touch controls** to restore the rails. In Gaunt’s encounter, watch the final forced heal finish before Angel slumps.
