# Playthrough 2 remediation, Phase 2

Base commit `1551674` (PR #104). All gameplay changes target the redesigned Chapter 1 edition.

| Milestone | Observations | Status |
| --- | --- | --- |
| Character interface | PT2-040–043, PT2-063 | Implemented, browser verification pending |
| Journal | PT2-044 | Pending |
| Willowbrook sequences | PT2-025–026, PT2-032–033, PT2-038 | Pending |
| Fallen tree | PT2-068–070 | Pending |
| Boundary trails | PT2-039 | Pending |

Resume at the first incomplete milestone. Review this report and the branch history before editing.

## Character interface

The redesigned edition uses three columns for portrait and expression controls, statistics and progression, and learned abilities. The statistics and abilities columns can scroll independently. On controller, Left and Right change focus and Up and Down scroll a focused overflowing column. Character switching rebuilds the portrait view at Neutral and retains focus on the chosen direction. The overview keeps its overworld icons. Level-up results reuse the approved Happy assets and fall back to an available positive expression or the existing icon. No portrait files changed.

Modified the shared menu and battle results views, gated to the redesigned edition, plus the dialogue portrait resolver and menu styles. The initial portrait resolver regression passed. Browser captures and the complete suite are pending.
