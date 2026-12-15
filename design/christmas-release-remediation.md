# Chapter 1 Christmas release remediation

Issue [#122](https://github.com/iramler/paw-quest/issues/122) • branch `implementation/christmas-release-remediation` • main baseline `5ef45c1aac2a69bfc84bb6c00f055405c4bfc2d5`.

Resume from the latest remote branch above. Read this tracker and run the repository test suite. Commit and push each tested package and update this tracker with what changed, verification gaps, and the next concrete action. Keep the pull request in draft and require creator approval for merge or public deployment. Preserve existing saves, the legacy edition, existing artwork, and numbered chapter names.

## Phase 0 — Audit

Issue #122 was an early handoff following #121 and the live celebration artwork. Playthrough 3 used an existing save after purification, including Beetle Nest. Playthrough 4 used a fresh save and later confirmed the same end-of-battle-track overlap before purification. The merged sequence includes #121 (Wibbles), #120 (cinematics), #119 (environment), #118 (exploration and battle presentation), #117 (menus, compass, and save management), and #115 (Buck tiers). Current playable reference: https://iramler.github.io/paw-quest/chapter1/.

All 353 baseline tests passed from the unmodified starting tree with the complete assets. The existing transition inventory passed with 43 external doors and 16 cave-area links. Both legacy and redesigned full-route script defaults failed on the baseline before Gaunt (legacy defeat on the route and redesigned Buck clearance), so those defaults are not release evidence.

## Phase 1 checkpoint — implemented

- The production forest and cave MP3s match the approved ZIP and decode to about 72.73 seconds, equivalent to 40 bars at 132 BPM. Their arrangement repeats at 16-bar intervals. The original whole-file wrap restarts on a different point in the arrangement. Reuse the existing decoded Web Audio playback and loop each master around the equivalent samples at 25.44–54.53 seconds. PCM correlation across the selected join was 0.998 and 0.999 for forest and cave, respectively. The native fallback uses the same range when Web Audio is unavailable. Retain the intentional scene crossfades, boss phase timing, and friendly Buck's village music. Audible sign-off remains open.
- Trigger Rising Paws on actual permanent upgrade acquisition for all stones, including the classic guarded rewards. The notification no longer plays the subtle effect that previously accompanied Mightstone. Spiritstone and map autosaves and recruitment music remain on their established paths.
- Extend the T11 portal across the walkable cave mouth while preserving old saves and the original approach and return coordinates. The ranger gate applies on all tiles. The transition inventory exercised the other entrances and did not identify another transition with the same single-tile cave-mouth mismatch. The targeted phase 3 and 4 map suites passed. Chromium played three complete live Web Audio loop periods per track with one source per track and nonzero analyzer samples on either side of each join. Physical listening, encounter-path audio, rewards, and map presentation still need separate checks.

## Phase 2 checkpoint — implemented

The seeded simulation is `node tools/simulate-chapter1-remediation.mjs 100 42000`. Travel uses the Chapter 1 map, actual encounter rolls, and the existing XP formula. Arrival assumes the party won the fights it met. The direct case follows shortest available routes with no optional fights. Thorough includes Beaver Workshop, Brookside and Stumpcrusher, and Hidden Hollow. Preparation adds a deliberate Deep Woodland circuit and Beetle Nest.

| Route | Baseline mean XP and arrival levels | Adjusted mean XP and arrival levels |
| --- | --- | --- |
| Direct | 781 XP, 100 at level 4 | 671 XP, 91 at level 4 and 9 at level 3 |
| Thorough | 1,460 XP, 72 at level 5 and 28 at level 6 | 1,276 XP, all 100 at level 5 |
| Preparation | 2,196 XP, 19 at level 6 and 81 at level 7 | 1,918 XP, 98 at level 6 and 2 at level 7 |

- Reduced the Chapter 1 pre-purification travel multiplier from .84 to .74, yielding 30.49 regular fights on the thorough route. Existing thresholds, XP values, and level requirements remain usable by existing saves. The post-purification multiplier drops from .50 to .18. Scripted battles use their original triggers. Mean regular fights on the seeded purified return fell from 6.41 to 1.62, about 75%.
- Raised only Amber Blob (13→27), Autumn Bramble (20→25), Cave Beetle (20→25), and Iron Beetle (25→28) Attack in Chapter 1. Under the reproduced Level 5 calculation, Amber’s low-variance critical against Lyra goes from 1 to 6, Thorn Whip against Halo at midpoint variance goes from 4 to 11, and Stumpcrusher against Lyra stays at 10. Stumpcrusher’s level 2 seeded combat results were identical at 3.80 rounds and 58% mean remaining HP with the simulated policy.
- Beetle Nest keeps five enemies and now has two Iron Beetles. At level 5, a policy that uses Sweeping Slash and healing took 5.51 versus 4.18 mean rounds and ended at 80% versus 90% mean HP. All 100 simulated attempts won in both cases. At level 6, the adjusted fight averaged 3.96 rounds and 89% ending HP. Gaunt and Buck were untouched.
- The complete suite passed all 353 tests. Browser and physical difficulty confirmation remain open, particularly for players who sprint past exploration content.

## Phase 3 checkpoint — implemented

- Break Free pauses at the successful release impact and uses the existing battle announcement timings and acknowledgement path. The setting is now Battle Ability Announcements with an Off option and the original saved preference key. Ordinary playback messages sit above the party portraits. Tangled Vines holds its contact result about 0.39 seconds longer at the base animation rate.
- Save and Load select a slot first, then show permitted actions. Autosave and the active game remain exportable. Manual slots retain action confirmations, stored JSON, edition isolation, and import. The overwrite confirmation checks that the slot has not changed since selection. Chapter 1 manual deletion is available from the slot actions and still checks the confirmed payload.
- All 353 tests passed before the final Escape and style refinements. Browser checks for both interfaces are pending.

## Phase 4 checkpoint — implemented

- Added the third Hidden Hollow berry bush farther up the approach and placed a bush before the Beetle Nest approach. Both reuse persistent harvesting and the existing 5 HP recovery. Older saves colliding with a newly occupied tile relocate via the existing map migration.
- The stepping-stone exchange starts on either bank. After the exchange Lyra hops across, Halo follows, and the once-only flag commits on the opposite bank. Eligible encounter credit is recorded during the crossing. A pending encounter waits until the complete crossing and survives autosave. Reduced motion commits the same destination.
- Lyra climbs onto and down from the Sun-warmed Rock with the existing sprite. The camp residents start their staggered routines within 0.35–2.35 seconds of entering the map, with their original periods, movement distance, and collision anchors.
- Henry offers his table map to Buck’s pupil if Lyra needs one, or acknowledges that she already has it. Either pickup uses the same map flag and standard award. Henry’s offer is recorded as part of his conversation. The suite passed all 353 tests. Browser presentation is pending.

## Phase 5 checkpoint — implemented

- Repeat shrine inspection uses Lyra’s worried portrait for hesitation. The purified glow is clipped to the existing crystal facets, with the existing corruption painter still gated to the unpurified room.
- Gaunt refuses Lyra’s offer just before combat, and all four forced-heal reactions have escalating commands before Angel’s reaction and existing healing animation.
- The in-battle Radiant Blade unlock and purification animation are unchanged. Chapter 1’s victory results show XP, a mandatory combo award card with Rising Paws, and any level-up panels in that order. The card appears at the level cap.
- The first eligible conversation with purified Gaunt stages Angel’s unease and Halo’s protective approach before the original remorse. Lyra acknowledges the harm and suggests speaking with Whiskerpaw. A saved one-time flag preserves the original later shrine-dependent branches.
- The Wibbles make two revolutions during the ending stage direction and return to their original marks. Reduced motion settles immediately and keeps the narrative.
- Gaunt’s approved description and full statistics and abilities unlock after his first defeat. The one-time Stumpcrusher guard likewise unlocks that shared species entry on victory. Defeating an ordinary Stumpcrusher still follows the regular milestone. Angel remains absent from the enemy bestiary.
- Original suspended five-enemy Beetle Nest saves resume their original formation. The new formation only applies to new attempts. All 354 tests passed, including the original continuation and the capped combo reward.

## Packages and acceptance criteria

- **1 — Audio and entrances.** Inspect actual battle mix, loop boundaries, overlapping playback, transitions, and overworld restoration. Verify at least three complete audible loops where supported, regular fights before/after purification, scripted fights, Beetle Nest, boss fights, and overworld restoration. Maintain village music during friendly Buck spars. Heartstone and Mightstone must match Spiritstone's permanent-upgrade fanfare, exactly once per award. Keep recruitment and ordinary level-up audio working. Align the cave art, collision, and transition across reasonable approaches, and inspect nearby and other entrances for the same mismatch.
- **2 — Progression and combat.** Aim for level 5 with natural thorough exploration, level 6 with deliberate preparation, and higher levels with extensive optional combat. Audit XP, flight through encounters, thresholds, scripted combat, and routes using calculations, seeded simulations, and manual play where practical. Address weak level 5 regular damage (Amber Blob critical 1, Thorn Whip 3, Stump Crusher 10), retaining the satisfying level 2 Stump Crusher fight. Evaluate the intended level 5 Beetle Nest before deciding whether to add another Iron Beetle or fill six positions. Substantially reduce random fights after purification without suppressing unfinished scripted fights. Preserve all three Buck tiers and level 1 spar balance. Document actual numerical choices and test evidence.
- **3 — Battle and save interface.** Announce the acting character breaking free via existing enemy announcement behavior, including timing and saved settings. Move ordinary notifications above party portraits and improve readability without collisions, duplicate text, or unnecessary delay. Verify desktop, controller, and phone. Select slots before actions, show applicable actions only, and preserve confirmations, keyboard/touch/controller, autosave, import/export, edition isolation, and old saves.
- **4 — Guidance and NPCs.** Spread three berry bushes up the Hidden Hollow trail, add a modest berry cue toward optional Beetle Nest, and have Lyra briefly climb the Sun-warmed Rock using existing sprites. From either side, the first stepping-stone approach should start the existing dialogue, hop across, and return control. Repeat crossings stay convenient and skip the intro. Improve Ranger NPC initial movement if warranted and preserve subtle pacing. Henry kindly offers the table map to Buck's pupil if needed, or recognizes that Lyra already has it. Whiskerpaw remains primary, and both locations share one functional map flag.
- **5 — Cinematics and rewards.** Use Lyra's worried portrait on repeat crystal inspection and keep existing alcove pacing/glow. Emphasize the purified crystal itself with no surrounding corruption. Add a short Gaunt refusal following Lyra's offer to help. Every forced heal begins with an explicit, escalating command before Angel's dialogue and animation. Keep Radiant Blade usable during the fight and put its formal card after victory and XP and before level-up screens, including when nobody levels up. On the first optional Gaunt conversation after recruitment, Angel wibbles nervously, Halo approaches protectively, Gaunt expresses remorse, and Lyra acknowledges the harm and suggests consulting Whiskerpaw without speaking for Angel. During Whiskerpaw's ending dialogue, animate the Wibbles circling with gentle bobbing and return them to their marks. Fully unlock unique bosses/minibosses on their first defeat and audit missing descriptions. Approved Gaunt copy: “Once a peaceful inhabitant of the woodland, Gaunt fell under the influence of a mysterious corruption. His powerful wings and devastating attacks make him a formidable opponent. Beneath his fearsome appearance, however, remains a gentle soul waiting to be freed.”
- **6 — Release verification.** Run the complete suite, targeted browser checks with fresh and old saves, and desktop, controller, and phone layouts. Capture useful visual evidence where practical. Report automated, browser, and audible checks accurately, along with any remaining gaps, rationale, commits/files, approval decisions, and a focused Playthrough 5 checklist. Update this tracker, #122, and the draft PR.

## Preserve and defer

Preserve fallen-tree appearance and readability, Halo's oak and fallen-tree flight, Lyra's log movement, Hollow pacing, Beaver Workshop, corruption music transitions, level 2 Stump Crusher, alcove and recovery-spring choreography, captive Angel, recruitment/Spiritstone fanfares, the Flying Wibble redesign, celebration art, purified woodland dialogue/presentation, and the working optional Beetle Nest intro. Use existing approved art and effects. Defer the graphics redesign (including Robert's cloak), Leo, native tap-to-move, diagonal overhaul, advanced battle AI and a fourth Buck challenge, voice acting, booklet production, and Chapter 2.

## Phase 6 — ready for creator review

All 354 final tests passed. Chromium covered the audio routes, one-shot upgrade cues, fresh and older saves, desktop and landscape save actions, the cave mouth, Break Free, Henry’s map, the rock and stepping stones, Gaunt’s fight and reward sequence, the purified shrine and reflection, and the ending flight. The report contains the final seeded results, screenshot evidence, and Playthrough 5 checklist.

[Implementation report and Playthrough 5 checklist](christmas-release-remediation-report.md)

## Next action

On the review branch, run Playthrough 5 with the creator’s existing save and physical devices, including three audible loops of regular battle music. Review the results through draft PR #124 before creator approval to merge or release.
