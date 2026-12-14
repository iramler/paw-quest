# Playthrough 3 remediation, Phase 3

Built on main at `2ee389e6b190cc73a8ac245149fe9f12613540b2`, the merge of PR #116. This work targets redesigned Chapter 1. [Progress log](playthrough3-remediation-phase3-progress.md)

## Revised menus

| Location | Entries |
|---|---|
| Pause menu | Party, Journal, Bestiary & Battle History, Regional Map, Save, Load, Settings, Title Screen |
| Party | Character cards, character details and learned abilities, field healing and target selection |
| Bestiary & Battle History | Bestiary cards and entry details, recent battle cards and chronological logs |
| Settings and title-screen Accessibility | Existing accessibility options, including Show Compass and Restore Defaults |
| Title-screen Load | Autosave and three numbered slots, export, import, and individual manual-slot deletion |

The pause-menu Regional Map shortcut appears once Lyra acquires the map or loads a save that qualifies for grandfathering. It opens the existing illustration and returns to the menu. Whiskerpaw’s desk can open the illustration before the rescue quest. Journal continues to present quest information. The original Willowbrook edition keeps its separate Party, Abilities and Bestiary screens.

## Changes and visual evidence

| Observation | Change | Evidence |
|---|---|---|
| PT3-046, PT3-047, PT3-048, PT3-049 | Preserved the existing Party portrait and meter treatment. The scrollable roster shows a portrait, level, HP, MP and XP for each member. A selected member’s pane shows attack, defense, speed, upgrades, learned abilities, costs, targets and the existing portrait-expression controls. Eligible field actions open target selection directly. | [Party comparison](playthrough3-phase3-evidence/party.jpg) · [Healing comparison](playthrough3-phase3-evidence/field-healing.jpg) · [Target selection](playthrough3-phase3-evidence/desktop-targets.jpg) |
| PT3-041, PT3-042 | Bestiary cards show discovered enemies, seen and defeated counts, and artwork after the first defeat. Selecting a card shows the discovered description, observed moves and statistics once the existing rules permit them. Unseen identities and internal thresholds stay hidden. | [Bestiary comparison](playthrough3-phase3-evidence/bestiary.jpg) |
| PT3-044, PT3-045, PT3-050 | The Battle History tab lists up to ten completed ordinary and story encounters, newest first. Cards show the encountered enemies, outcome, rounds, and XP when the result recorded it. Selected logs retain the original message order. | [Battle History comparison](playthrough3-phase3-evidence/battle-history.jpg) · [Phone log](playthrough3-phase3-evidence/phone-history.jpg) |
| PT3-027 | Title-screen Load exposes Delete only for populated manual slots. Confirmation identifies the slot and includes the available map, level, difficulty, playtime, completion and date details. | [Load comparison](playthrough3-phase3-evidence/manual-load.jpg) · [Desktop confirmation](playthrough3-phase3-evidence/desktop-delete.jpg) · [Phone confirmation](playthrough3-phase3-evidence/phone-delete.jpg) |
| PT3-037 | A static, north-up compass appears at the upper left while freely exploring. Show Compass defaults to on and follows the existing accessibility preferences and Restore Defaults. It contains only cardinal directions. | [Compass comparison](playthrough3-phase3-evidence/compass.jpg) · [Tablet field](playthrough3-phase3-evidence/tablet-compass.jpg) · [Tablet settings](playthrough3-phase3-evidence/tablet-settings.jpg) |
| Menu organization | The opening menu groups the combined screens alongside Journal, Regional Map, saves and settings. | [Pause menu comparison](playthrough3-phase3-evidence/pause-menu.jpg) · [Original Willowbrook Abilities](playthrough3-phase3-evidence/legacy-abilities.jpg) |

Comparison screenshots put the baseline on the left and the revised game on the right. Captures use actual game canvases in Chromium at 1120×755 desktop, 1024×700 tablet landscape, and 844×390 phone landscape. The compact phone examples use Extra Large and High Contrast. [Phone Party](playthrough3-phase3-evidence/phone-party.jpg) · [Phone Bestiary](playthrough3-phase3-evidence/phone-bestiary.jpg)

## Regional Map acquisition

Whiskerpaw offers Lyra his desk map near the end of the Angel rescue assignment. Once the quest is active, interacting with the desk shows Lyra taking the map, then displays the acquisition notice and plays the existing Rising Paws reward cue. The game autosaves as the notice appears, and advancing from the notice opens the map viewer. On a later visit, examining the desk opens the viewer through the familiar description.

Players can leave and finish the rescue without the map. They can also return for it after Chapter 1. An explicit `regionalMapAcquired: false` survives travel, saving, and loading. Older redesigned saves without the flag gain access when their location, checkpoint, or recorded progression shows woodland travel. An older town save without that evidence can still acquire the map through the desk. The JSON save version remains 1.

[Whiskerpaw’s offer](playthrough3-phase3-evidence/regional-map-offer.jpg) · [Lyra’s reply](playthrough3-phase3-evidence/regional-map-reply.jpg) · [Desk pickup](playthrough3-phase3-evidence/regional-map-pickup.jpg) · [Acquisition notification](playthrough3-phase3-evidence/regional-map-notification.jpg) · [Unlocked pause menu](playthrough3-phase3-evidence/regional-map-menu.jpg)

## Input and focus

- Directional input moves through the roster or record list. Confirm selects the focused item. Right moves into the detail pane or the first eligible field action. Left returns to the selected card.
- Up and Down scroll a focused battle log. Left returns to the selected result. Mouse-wheel and touch scrolling work directly in both panes. The tabs support directional focus and deliberate activation.
- Returning to the pause menu restores focus to the command that opened the view. Reopening Party or the records hub restores the selected member or record during the same play session. Cancel from a field target returns to the ability.
- The deletion view starts on Cancel even with a controller. Cancel or Escape returns to the specific Delete control. Confirmation rechecks the saved payload so an already-replaced slot requires review. Success refreshes the list and makes the emptied slot available for future saves.
- The compass is hidden during dialogue, cutscenes, battle, menus and maps. Restore Defaults resets its setting alongside the existing accessibility preferences. Audio and battle-speed preferences are independent.

## Save compatibility and history

The existing version 1 JSON schema, edition namespaces, three manual slots, autosave and suspended battle storage remain in use. Deletion removes exactly the confirmed numbered slot, including when a populated slot is unreadable. The autosave and the suspended battle record are outside that operation. Save import and export continue to use their existing workflows.

The former Recent Battle Log stored one result in memory and cleared on returning to title or loading a game. The new view keeps up to ten results using the same session lifetime. Older saves need no migration and exported saves never include session history. Buck’s practice encounters remain outside the history and Bestiary update paths. The practice engine, combat rewards, known abilities and progression rules are untouched.

Party field actions still use the existing restorative engine. Single-target casts require an eligible recipient. Group casts affect every eligible party member. Ineligible actions show their reason, and a successful cast updates resources, autosaves and uses the existing field audio.

## Verification

**Automated** — `npm test` passed all 332 tests. The original six Phase 3 regressions cover character-specific abilities and the unlocked combo, hidden Bestiary data, bounded and ordered logs, exact-slot deletion and stale data, compass defaults and directional escape from a log. Three additional tests cover the map offer and one-time award, explicit skipping through progression, and grandfathering older saves.

| Production browser area | Verified |
|---|---|
| Party | Two-member Northern Crossroads and three-member post-purification parties, including Angel. Selected and remembered a member. Cast targeted Heal and group Healing Wave, checked HP and MP, then reloaded the updated save with Angel and Buck’s master victory flag intact. A synthetic five-member roster exercised the production component and scrolled to the fifth card. |
| Bestiary | Discovered but locked, fully unlocked, and unseen records. Checked that unseen identities and remaining defeat thresholds were absent. |
| Battle History | Played two ordinary battles and checked selectable records, chronological events and XP. Scrolled by keyboard, mouse wheel, emulated controller and an emulated phone swipe. |
| Manual slots | Protected autosave and the unopened slot, canceled confirmation by keyboard and emulated controller, confirmed through touch and emulated controller, and wrote a new save into the freed slot. |
| Existing saves | Loaded and resaved the checked-in pre-PR #114 Northern Crossroads fixture, preserving coordinates, checkpoint, party, quest, treasures, and woodland and Bestiary records. Exported the completed pre-PR #114 manual slot without changing its JSON and imported that downloaded file into the game. |
| Settings and viewports | Checked that the compass is on by default, stays off after reload, and returns with Restore Defaults while retaining the audio value. Exercised high contrast and Extra Large text at phone width. |
| Regional Map | Examined the desk before the quest by keyboard and opened the viewer with the mouse. Played the full quest offer, acquired the map with an emulated controller, and verified the autosave, immediate menu unlock, and a single reward cue request. Revisited the desk after reload. Left Willowbrook with the map locked, reloaded, and returned to town. Used emulated phone touch to acquire it after Chapter 1 and verified the unlock after reload. Both older redesigned save fixtures opened with map access. |
| Editions | Opened the redesigned entry point and regional map. Started the original Willowbrook edition through its wake dialogue and opened its separate Abilities screen. |

## Outstanding manual checks

The creator’s live save and physical controllers, phones and tablets were unavailable. The save checks used repository fixtures and browser-generated saves. Browser input in the report used keyboard and mouse plus emulated controller and touch. An on-device check of physical controls and text sizing remains open.
