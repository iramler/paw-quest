# Chapter 1 playtest refinements

Historical December 4 implementation record. See the [December 5 pass](december-5-playtest.md) for the current Bestiary, Journal, controller, text-scale and pacing behavior.

December 4 feedback on the playable alpha after [PR #59](https://github.com/iramler/paw-quest/pull/59).

## Design and working values

| Area | Implementation | Review |
|---|---|---|
| Village square | The approved rustic well replaces the fountain. Its base is centered at the square, with a clear arrival candidate south at (29,16). | Approve the illustration and future town-well travel conventions separately. |
| Exit and inspection | Off-map attempts trigger Lyra’s italicized thought. East roads continue through the painted boundary. Short examinations come from [environment-inspection.js](../src/data/environment-inspection.js); doors, residents, rewards and progression take precedence. | Review the provisional lines, including the household and cave observations. |
| Repeated dialogue | Talk through ordinary dialogue once to enable **Close**, Esc/X or controller B. Completed conversations are stored per save. Scripted progression and tutorial choices keep their original controls. | Older saves learn ordinary conversations on the first completed reading in this build. |
| Battle readability | A solid ground ring and acting labels emphasize the source. A dashed marker distinguishes recipients. Enemy strikes have separate anticipation, contact and recovery. Area abilities mark everyone eligible and offer one explicit confirmation. | Review timing at all four battle speeds, especially readability at 1× and 3×. |
| Terminology | Production labels the command and menu **Abilities**. Internal skill IDs, combo rules and version 1 save keys remain compatible. | Provisional naming for user review. |
| Movement | Walk is the default at **215 ms per tile** (about 4.7 tiles/s). Run uses the old **140 ms per tile** (about 7.1 tiles/s). Press R, click the left stick, or click/tap the pace button. Settings retains the preferred mode. | Provisional speeds. Confirm animation and control feel on devices. |
| Accessibility | Standard, Large (122%) and Extra Large (145%) text. Standard, blue/amber, magenta/green and high-contrast interface palettes. Reduced motion follows the system or the game preference. Disable battle camera shake and dim bright battle effects independently. Larger text or reduced motion makes level-up detail pages manually advance. | Palette choices are provisional. The alternate palettes are starting points for red/green and blue/yellow differentiation. Physical accessibility and color-vision validation remain open. |
| Bestiary | The main entry keeps the approved first-defeat scheme. An optional **Preview progressive disclosure** entry shows the description after one sighting, logs played abilities and previews HP/MP/XP after three defeats. | Decide fields, species versus family grouping and thresholds before adopting a new default. Older encounters retain counts. Observation data starts with new battle playback. |
| Saves | Save and Load identify the active game, autosave and manual slots. Eligible stored saves export the original file without loading it. New writes include an optional timestamp. Map and progression autosaves show a throttled status. Field healing autosaves quietly. | Check physical downloads and operating-system file picker behavior. |

Dialogue already displays its full page, with an explicit advance control. Longer dialogue can scroll with the up/down controls. No letter-by-letter animation is introduced. Larger text applies to the interface and combat feedback. Color and motion options leave the character art and combat state independent. Title and pause menus expose the preferences, alongside the relevant battle options.

The source well illustration used the earlier Mode D fountain as a stone palette and camera reference. The isolated artwork was cropped and fitted to the well’s existing collision area. The production sprite is [well.webp](../assets/mode-d/well.webp). Historic fountain assets remain available for art references.

## Verification

- Run `npm test` for boundary, collision, dialogue, save compatibility, grouped targeting and playback regressions.
- Run `npm run --silent simulate -- 1000 42 starting-resources` for the combat baseline. The 60 scenarios matched the pre-change report byte for byte.
- With the local server running, `python tools/check-production-battles.py` plays the chapter to the completion save with seed 42000. The continuous Chromium run completed 49 encounters across both journeys, including Gaunt, field healing, escort and the post-purification Radiant Blade test.
- `python tools/check-playtest-refinements.py` tests focused browser scenarios and captures the production interface with `PAW_QUEST_CAPTURE` set. Simulated gamepads and touch emulation supplement keyboard and pointer input. Physical device testing remains under [#47](https://github.com/iramler/paw-quest/issues/47) and [#48](https://github.com/iramler/paw-quest/issues/48).

## Production runtime captures

| Check | Capture |
|---|---|
| Willowbrook scenery | [Central well](screenshots/playtest-refinements/willowbrook-well.webp) · [Road through the east edge](screenshots/playtest-refinements/woodland-exit.webp) |
| Environmental dialogue | [Well inspection](screenshots/playtest-refinements/environment-inspection.webp) |
| Battle readability | [Acting and targeted party members](screenshots/playtest-refinements/active-combatant.webp) · [Group confirmation, Large](screenshots/playtest-refinements/large-group-targeting.webp) |
| Accessibility | [Title settings](screenshots/playtest-refinements/accessibility-settings.webp) · [Large dialogue](screenshots/playtest-refinements/large-mobile-dialogue.webp) · [Extra Large dialogue](screenshots/playtest-refinements/extra-large-mobile-dialogue.webp) · [Extra Large battle UI](screenshots/playtest-refinements/extra-large-battle.webp) |
| Persistence | [Save slots and exports](screenshots/playtest-refinements/save-management.webp) · [Autosave indicator](screenshots/playtest-refinements/autosave.webp) |
