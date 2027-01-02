# Chapter 1 · Owner playthrough 1

Baseline / rollback: `0d701de07dc3b55d235f9285fc4c4d5fdba32b5e` (private v8).

Use [Christmas rules](../christmas-playtest-improvements.md) and [approved progression](XMAS-05-progression.md) at `/v2/?dev=1&xmas05=1`. No activation, save migration or public release.

| PT1 | Observation → acceptance |
|---|---|
| 01, 02 | Busy results and corner notices → omit catch-up label only; center portrait enemy ability horizontally without covering commands or vitals. Retain landscape layout. |
| 03, 09 | Pacing felt right; both stones, mid-L5 at the cave without exhaustive exploration → keep early pacing, 2× regular XP, modifiers and thresholds. |
| 04, 05 | Command clutter → Let Go explains no XP until results; Flee has no percentage. Preserve rewards, restrictions and odds. |
| 06 | Trigger boxes, event names and elevation numbers → retain only in developer mode. |
| 07, 10 | Missed woodland scene and no tap path beyond cave arrival → every legal approach fires on entry, stops travel and allows fresh input after dialogue. Respect flags across reloads, collisions, transitions and deferred encounters. |
| 08 | Auto Attack available while bound → one primary Attack or Break Free per living actor, identical manual and auto restrictions, including mixed parties. |
| 11 | Captive blinked out; Gaunt visible early → keep captive Angel fixed from cry through approach; Gaunt enters independently. Preserve rescue. |
| 12, 13 | Early frantic cue and possible early purified art → start cue on display of Gaunt’s warning after failed healing; corrupted through KO and victory until purification. |
| 14 | Too few encounters after purification → same experimental interval on both sides. Verify weak-group departure, zero XP and exemptions deterministically, including Angel. |

Owner acceptance: check touch walk/run through triggers, camera and cutscene continuity, dialogue/music sync, KO and purification, battle commands and results in phone/tablet portrait and landscape. Check post-rescue travel feel. No new balance runs.

## Verification notes

- **06 / 07:** No new switches or map edits. The field painter receives the developer flag for diagnostics. Both woodland variants already cover all five passable columns in either direction and persist separate completion flags; the tap planner was avoiding live events.
- **08 / 14:** Auto already respected Entangle. Share its primary choice with manual commands. Only new experimental encounter thresholds lose the post-rescue slowdown; retain saved counters.
- **11–13:** Test the cast, not camera cropping. Cue the existing warning page after the failed heal, not the start of the scene. No KO art change: playback holds the corrupted collapse through victory and swaps at the purification impact.
