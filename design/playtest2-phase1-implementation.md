# Chapter 1 — Playthrough 2 Phase 1

Base `47b4671` includes the redesigned cave and the approved bestiary refresh. The remediation applies to `/chapter1/`. Both editions use the shared input, accessibility, and audio fixes. The original edition retains its existing NPC exchanges, encounter restrictions, bestiary, and save namespace.

## Observation dispositions

| Playthrough observation | Implementation |
|---|---|
| PT2-002, PT2-048 | Controller confirm cycles native selects and steps volume sliders. Left and Right adjust focused selects and sliders. Radios and checkboxes use their existing change handlers. Title Accessibility, exploration Settings, and Battle settings share this behavior. |
| PT2-003 | The controller legend highlights the bottom face position for Confirm and the right face position for Back. Start opens the menu and the right shoulder runs. |
| PT2-052 | Up and Down stay within battle commands and wrap between Attack and Auto Attack when Auto Attack is offered. Left and Right reach the toolbar and follow its visual order. Back, inspection and log shortcuts, and ability and target selection retain their existing mappings. |
| PT2-049 | The battle owns music from entry through results. Exploration fades out even while a battle track is buffering or unavailable. Track disposal silences outgoing playback and superseded end callbacks cannot advance any active sequence. |
| PT2-031 | Halo’s recruitment cue uses a brighter rising melody, a layered final chord, and a temporary music dip to 72% of the selected mix. The cue uses the existing effects bus. |
| PT2-020, PT2-021, PT2-037 | Close keeps a single word at every text size. Thimble follows up when the hat answer has been completed, including when it happened before the tutorial or in an older save. |
| PT2-022 | Heather repeats the approved question after No. Yes plays the existing celebration and records the end of the exchange. |
| PT2-024, PT2-029 | Moss remembers the flower count. The repeat audit also shortened the Trail Keeper’s repeat after the ranger consultation. Existing gating, dismissible repeat visits, and deliberate joke loops were reviewed. |
| PT2-034 | Chapter 1 dialogue and narration use the Oxford comma. The design index records the convention for future writing. |
| PT2-046 | The initial conversation keeps Halo’s proud flutter. The Blob warning leads directly into Lyra’s thanks and the Trail Keeper’s farewell. |
| PT2-059 | Berry text reports the usual 1 HP per party member. Capped and KO members are excluded from the recovery message. Harvesting, HP caps, and KO rules are preserved. |
| PT2-062 | Grayson introduces berry harvesting in his first woodland conversation. The Trail Keeper’s post-ranger conversation ends with the warning about rougher trails. An older save with Grayson’s conversation completed can still hear his berry guidance once. |
| PT2-061, PT2-064 | Signs show one destination per line. Four signs near Woodland Entrance were added alongside existing paths, with no new collision. |
| PT2-074 | Stumpcrusher and Beetle Nest allow the existing difficulty-specific Flee roll. Gaunt and scripted tutorial restrictions are preserved. |
| PT2-075 | Enemy special telegraphs display the enemy, the bold attack name, and “Preparing special attack!” on three distinct rows. The manual Continue button fits inside the battle area at Extra Large. |
| PT2-054, PT2-055 | Player and enemy critical hits get a distinct two-tone impact, an outlined “CRITICAL!” over the damage number, a short spark accent, and accessible battle narration. |

In the controller legend, the top face button opens the battle log and the left face button opens inspection during battle. The footer covers the shared movement and menu controls. The toolbar provides access to the same features through Left and Right.

The old controller handlers explicitly skipped native select and range elements on confirm. Both menus now change the selected value directly and dispatch the event their existing settings code uses. Mouse, keyboard, and touch still use the native controls.

## Dialogue and signs

The repeat audit followed pre- and post-recruitment, tutorial, and homecoming branches for village residents. It also covered Robert and Henry’s consultation and report states, the workshop reunion, the gathering stations, the Trail Keeper and Grayson, Mary’s optional reward guidance, and deliberate choices for the Beetle Nest and chapter completion. The existing repeat policies for Velma’s glasses, the father’s dinner rotation, Whiskerpaw’s optional lesson, and the siblings’ post-rescue Wibble joke still apply. First-time conversations that advance the story or award an enhancement finish through their authored sequence. Close on a completed optional conversation does not advance quest state.

The Close button could inherit character-level wrapping inside a narrow dialogue column. The hat exchange also used separate completion entries for each quest stage. A new stage therefore looked like a first conversation, which reopened the question and withheld Close. The follow-up now uses the completed answer across stages, and the layout reserves enough width for the button.

| Speaker or situation | Final copy |
|---|---|
| Thimble’s follow-up | *Thimble straightens her hat.* “I've been keeping my chin up. It helps me see out from under the brim!” |
| Heather’s No branch | “But couldn't there be two dragons?” |
| Moss after counting | “Still four flowers. I checked this morning!” |
| Trail Keeper’s initial farewell | “Be careful, though. The monsters have been unusually aggressive lately. Even the little Blobs have been causing trouble!” Lyra says “Thanks for the directions!” The Trail Keeper closes with “Good luck finding your friend!” |
| Trail Keeper, closing line after the ranger consultation and on repeat visits | “Then I wish you both the best of luck. The trails get a little rougher deeper in the woods.” |
| Grayson, after describing the aggressive monsters | “There are plenty of ripe berries growing along these trails, but with all these monsters around, hardly anyone has been out gathering them.” |
| Grayson, next line | “If you come across a berry bush and you're feeling hungry, help yourselves!” |
| Berry harvest, usual case | “The party shares the berries. Each party member recovers 1 HP.” |
| Berry harvest, partial or zero effect | “The party shares the berries. Halo recovers 1 HP.” When nobody gains HP, the final sentence is “No HP is recovered.” |
| Oxford comma examples | “Lyra wakes, climbs out of bed, and stretches.” “Precisely! You'll become stronger, tougher, and faster. You may even learn new Abilities.” |

The existing crossroads sign points east to Ranger Encampment, west to Willowbrook Village, and south to Brookside Trail. The new west and east approach signs point toward the village and encampment exits. The central south approach sign points south to Brookside Trail and north to the crossroads. The southeast sign points east to Gathering Grounds or south to the other Brookside connection. Earlier camp and Foothills signs display their existing destinations on separate lines. Gathering Grounds signs give Beaver Workshop and Deep Woodland separate rows where applicable. The written signs use the map’s established location name **Ranger Encampment**. The approved wording in the assignment used the possessive form as a formatting example.

## Combat

Both redesigned minibosses remain scripted encounters for identification, restoration, and bestiary accounting. Their flee permission comes from the edition’s encounter definition. Easy succeeds immediately. Normal retains the 75%, 90%, and 100% sequence. Hard retains a 75% chance each attempt. The party returns to the tile from which it deliberately challenged the guard. A successful escape records the encounter in the bestiary with zero defeats and grants no XP, Spiritstone, or Mightstone. The encounter counter resets by the existing successful-escape rule. The guard still blocks its original space and the player can challenge it again. Gaunt remains the sole redesigned Chapter 1 boss with escape disabled. The generic scripted tutorial lock stays in place for sequences that require completing an action. The original Willowbrook guard keeps its legacy flee restriction.

The telegraph uses the current bestiary spelling **Stumpcrusher** and the existing attack label **Reckless Charge**. Three separately styled rows replace the single concatenated status message. The panel is positioned within the full battle area because the Extra Large layout at compact landscape sizes leaves very little room above party status. The renderer uses existing critical-hit metadata. The brief spark respects reduced motion and Bright battle effects, and timing still comes from the existing playback clock and speed preference.

## Audio

The loop report could not be tied to a physical controller, output device, or a particular loop boundary. Code and regression tests confirmed that an unavailable battle track could fall back to exploration while combat was still active, and an outgoing exploration track could stay audible while a new combat track buffered. The audio manager now explicitly holds exploration until battle exit. An outgoing voice is set to zero before disposal, and a pending target is kept separate from the outgoing fade. Battle phase cues stop taking control once results start. Victory, defeat, and level-up overrides continue to use the existing result audio paths.

The recruitment fanfare uses the existing triangle-oscillator voices and mixer. The revised cue is approximately 1.25 seconds, with the current music temporarily lowered by 28% to make the higher melody audible and leave headroom for the closing chord. The dip follows effects mute and zero-volume settings and is released when the cue completes or is interrupted. The title recording, Heartstone animation and award cue, track files, and music and effects preferences keep their existing integration.

## Save compatibility

The exploration format, slot keys, developer isolation, checkpoints, and portable JSON version stay in place. The Trail Keeper retains the existing `trail-first` and `trail-rangers` completion flags. Thimble’s new completion key lives in the existing conversation history. The earlier `looking`, `tipped`, `escort`, and `ready` conversation entries also qualify because they were written at the completion of her hat response. The `opening` entry records only the greeting. Moss uses the existing `moss:ordinary` entry. Grayson’s new guidance flag is written on dialogue completion. Existing saves without the flag remain valid.

Suspension decoding resolves miniboss fleeing from the current edition and guard definition. Old suspensions require no conversion before loading. The saved commands, battle RNG, HP and MP, enhancement rewards, discovery history, and single-use suspension record retain their existing representation. Automated and browser checks used representative older records and isolated fixtures. An active personal playthrough save was unavailable for direct testing.

## Verification

- **Automated.** `npm test` passed all 292 tests, including the final Trail Keeper sequences, saved repeat visits, and Grayson’s exact berry dialogue. New coverage includes standard controller positions and settings events, dialogue history and portable saves, berry recovery cases, sign approaches and collision, miniboss fleeing across difficulties, both sides of critical feedback, and long, consecutive, failed, and hidden-tab audio transitions.
- **Seeded combat.** All 33 default scenarios and 60 starting-resources scenarios ran 1,000 trials each with seed 42 on the base and implementation. Both produced byte-identical result files. These comparisons exercise combat policies that resolve rounds. Escape behavior is covered separately by the engine tests and Chromium.
- **Chromium.** The local production game was tested with keyboard, mouse, emulated landscape touch, and a simulated standard controller. The combat checks exercised Wrap, Wait under Entangle, unavailable commands, ability and target panels, exact telegraph rows at Standard, Large, and Extra Large, critical callouts for both sides, both optional miniboss escapes and re-engagement, and Gaunt’s locked escape. Reopened autosaves and the original Willowbrook bestiary were checked. The established suspension script also tested browser restart, target and RNG restoration, landscape touch at 568 × 320, and a controller-driven Gaunt resume and defeat.
- **Music in Chromium.** An ordinary woodland encounter ran for 110 real seconds after the exploration fade. The 104.31-second woodland source stayed stopped and at zero gain. The 72.79-second battle track wrapped while the player was still in combat. After escape, the overworld source returned. A second consecutive ordinary encounter and return repeated the same checks. Web Audio instrumentation also verified the recruitment notes, reduced music gain during the cue, and restoration afterward.
- **Fixtures.** Tests used isolated developer saves and, where needed, deterministic encounter seeds, a pending encounter threshold, Easy escape rates, or a seeded original-edition bestiary. The browser captured canvas text, observed media/gain state, and injected standard controller data. It used the live production handlers, combat resolver, and audio assets.
- **Outstanding manual checks.** Confirm the new prompt and menu feel on the physical 8BitDo Pro 2, and listen for fanfare and critical-hit balance on speakers and headphones. Browser gain and playback verification cannot judge audible mix preference or reproduce the original device-specific overlap.

Run the visual regression with `npm run dev` followed by `python tools/check-playtest2-phase1.py` with Playwright, Chromium, and Pillow installed. Set `CHROMIUM` for a custom executable or `PAW_QUEST_CAPTURE` for image output. Add `--audio-only` for the real-time loop and recruitment checks. Existing suspension coverage is reproducible with `python tools/check-battle-suspension.py`.

## Screenshots

| Controller Accessibility | Focus wraps to Auto Attack |
|---|---|
| ![Title accessibility settings at Extra Large](playtest/playtest2-phase1/controller-accessibility.webp) | ![Auto Attack focused after pressing Up from Attack](playtest/playtest2-phase1/controller-command-wrap.webp) |

| Sign at Extra Large | Thimble’s Close at Extra Large |
|---|---|
| ![Woodland crossroads with one destination per line](playtest/playtest2-phase1/woodland-sign-xl-touch.webp) | ![Thimble follow-up with a horizontal Close button](playtest/playtest2-phase1/thimble-close-xl-touch.webp) |

| Standard | Large | Extra Large |
|---|---|---|
| ![Stumpcrusher telegraph at Standard](playtest/playtest2-phase1/telegraph-standard.webp) | ![Stumpcrusher telegraph at Large](playtest/playtest2-phase1/telegraph-large.webp) | ![Stumpcrusher telegraph at Extra Large](playtest/playtest2-phase1/telegraph-extra-large.webp) |

[Critical-hit callout](playtest/playtest2-phase1/critical-hit.webp) · [Halo’s recruitment cue](playtest/playtest2-phase1/halo-recruitment.webp) · [Restored battle target](playtest/playtest2-phase1/desktop-restored-target.webp) · [Gaunt restored with controller](playtest/playtest2-phase1/gaunt-restored-controller.webp)

## Files

Controllers and settings are in [gamepad.js](../src/ui/gamepad.js), [willowbrook.js](../src/ui/willowbrook.js), the two edition entry points, and [production-battle.js](../src/ui/production-battle.js). Dialogue and persistence use the [village](../src/engine/willowbrook.js) and [woodland](../src/engine/woodland-phase1.js) interaction engines and their authored data. Flee policy lives in [game-editions.js](../src/data/game-editions.js), [party-battle.js](../src/engine/party-battle.js), and [battle-continuation.js](../src/engine/battle-continuation.js). The telegraph and critical display use the battle interface, renderer, and stylesheet. Audio changes are in [audio-manager.js](../src/ui/audio-manager.js), [willowbrook-audio.js](../src/ui/willowbrook-audio.js), and the existing battle synth and cue dispatcher.
