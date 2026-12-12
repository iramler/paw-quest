# Playthrough 2 remediation, Phase 2

Base commit `1551674` (PR #104). All gameplay changes target the redesigned Chapter 1 edition.

| Milestone | Observations | Status |
| --- | --- | --- |
| Character interface | PT2-040–043, PT2-063 | Implemented, browser verification pending |
| Journal | PT2-044 | Implemented, browser verification pending |
| Willowbrook sequences | PT2-025–026, PT2-032–033, PT2-038 | Pending |
| Fallen tree | PT2-068–070 | Pending |
| Boundary trails | PT2-039 | Pending |

Resume at the first incomplete milestone. Review this report and the branch history before editing.

## Character interface

The redesigned edition uses three columns for portrait and expression controls, statistics and progression, and learned abilities. The statistics and abilities columns can scroll independently. On controller, Left and Right change focus and Up and Down scroll a focused overflowing column. Character switching rebuilds the portrait view at Neutral and retains focus on the chosen direction. The overview keeps its overworld icons. Level-up results reuse the approved Happy assets and fall back to an available positive expression or the existing icon. No portrait files changed.

Modified the shared menu and battle results views, gated to the redesigned edition, plus the dialogue portrait resolver and menu styles. The initial portrait resolver regression passed. Browser captures and the complete suite are pending.

## Journal

The redesigned Journal lists the current main objective first, then discovered optional quests and completed entries. Selection displays the status and description. Current instructions reuse the existing quest objective text. Completed entries use the recruitment, ranger consultation, rescue, and homecoming milestones. The optional Spiritstone and Beetle Nest appear after Mary’s introduction or discovery of the nest, respectively. Collecting the Spiritstone or clearing the nest puts the entry in Completed even for saves without discovery flags. Berry harvesting, repeat conversations, and ordinary world inspections remain exploration activities.

| Entry | Copy or source |
| --- | --- |
| Visit Elder Whiskerpaw, Find someone to help, Investigate the rustling bush, Take Halo to Whiskerpaw | Existing Willowbrook objectives |
| Help Halo | You found Halo and returned to Elder Whiskerpaw together. |
| Ask the rangers | Existing woodland objective. Completed copy reads “You consulted the rangers about the missing Flying Wibble.” |
| Find the missing Flying Wibble | Existing cave objective. Completed copy reads “You confronted Gaunt and brought the rescued Flying Wibble out of his cave.” |
| Bring Angel home, Report to Whiskerpaw, Talk with your family, Rest after the adventure | Existing finale objectives. Completed descriptions record the corresponding escort, report, family conversation, and Chapter 1 completion. |
| Find the Spiritstone | Mary found a Spiritstone in a clearing off Brookside Trail. Look for it when you’re ready. Completed copy reads “You collected the Spiritstone for Halo.” |
| Clear the Beetle Nest | You found a Beetle Nest in the Rocky Foothills. You can challenge it when you’re ready. Completed copy reads “You cleared the Beetle Nest in the Rocky Foothills.” |

Modified the redesigned menu UI and added a derived Journal model. No Journal-specific fields are saved. Two targeted tests passed, including legacy states without discovery flags.
