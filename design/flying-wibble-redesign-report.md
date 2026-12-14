# Flying Wibble redesign implementation

This branch starts from `90677dc`, the merge commit of [Phase 6 PR #120](https://github.com/iramler/paw-quest/pull/120). [Progress log](flying-wibble-redesign-progress.md) · [Browser screenshots and clips](flying-wibble-redesign-evidence/README.md)

## Artwork and asset paths

| Surface | Integration |
| --- | --- |
| Dialogue, party details and results | Replaced all eight expressions for each Wibble at the existing paths under `assets/dialogue/`. The expression IDs, neutral fallback and celebratory lookup stay in use. |
| Overworld and followers | Replaced both 192×384 atlases at their existing paths. Each has 64×96 cells in down, up, left and right order. Both use the existing 180 ms sequence and its single engine-driven bob. |
| Battle | Replaced both 512×896 atlases at their existing paths. Each has 128×128 cells for idle, attack, cast, guard, hurt, defeated and victory. Angel now loads its own overworld and battle manifests. |
| Party cards and battle HUD | Replaced the small transparent `overworld/portrait.png` icons. Both were cropped to the same 64×64 canvas from the approved down-facing frame. |
| Angel’s story | Added `assets/angel/narrative/narrative.png` and its timing manifest. The 512×640 atlas contains captivity, Forced Healing, exhaustion, recovery and restored hovering. |

All 206 archive manifest entries matched their declared size and SHA-256. The five deployed atlases and all sixteen dialogue portraits match the processed PNGs byte for byte. All 100 runtime atlas cells have transparent margins. The last exhausted cell and the first recovering cell are pixel-identical. The source is the approved `flying_wibbles_assets.zip` with SHA-256 `1695f92ff471f391f8a2aaa179fd654a97ec5e480bd5648ce8e4de01b02b4d70`.

## Phase 6 integration

- The chamber reveal uses the captive loop as Gaunt descends. In combat, Angel faces the party. The renderer uses the existing assisted-cast window to show Forced Healing, and the displayed battle snapshot determines how low Angel hovers and which exhaustion frame appears.
- At half MP Angel starts to slump. At one quarter MP the wings settle lower. After the final cast, the exhausted animation settles on its last frame and stays there through Radiant Blade, purified Gaunt and the scripted Heal. Zero HP uses the standard defeated row and shows a distinct silhouette during Gaunt’s enraged response.
- The existing recovery cutaway starts on the identical opening cell and uses the existing rise and hold. Restored hovering and the happy portrait appear during the naming and celebration, followed by directional artwork during the regroup. The original field Heal effects and sounds, camera, dialogue, story timing, recruitment and save events still drive the scene.
- Reduced motion uses representative stills during combat and settles the field cutaway through its existing accessibility path. Classic Willowbrook uses the new captive and exhausted art until its original recruitment cue. The Phase 6 scripted Heal belongs to the redesigned Chapter 1 route.

## Rendering decisions

The overworld uses the package’s row order, bottom anchor and bob. The narrative and field cast use the existing tile scale and a shared bottom anchor. Temporary cinematic vertical positioning comes from the authored choreography. I chose the icon crop, the reserve thresholds for static exhaustion poses and the representative reduced-motion cells as technical mappings. I also kept the true KO sprite visible through the existing enraged response. The deployed character artwork is unchanged apart from the two interface crops.

## Battle orientation review

The browser evidence showed Halo’s preparation and recovery poses leaning away from the enemies. I reviewed all 28 standard battle cells for each character and the 12 narrative cells used by captive Angel in battle. The change is applied per cell at draw time around the existing horizontal anchor.

| Sequence | Halo and recruited Angel on the right side |
| --- | --- |
| Idle, cast, guard and hurt | Reflect all four right-leaning cells in each row so the party members face left. |
| Attack | Reflect frames 1, 2 and 4. Use the already left-facing lunge in frame 3 as delivered so the attack keeps the same direction through follow-through. |
| Defeated and victory | Use the approved forward-facing cells. The true KO still holds the last defeated frame. |

Captive Angel uses the right-leaning captive, Forced Healing and exhausted cells as authored. The renderer now keeps that facing through depletion and purification. Reflection keeps Halo’s markings on a consistent visible side across the active battle rows, including the lunge. Both standard atlases and the narrative atlas still match the production files byte for byte. Animation timing, frame geometry, combat positions, field staging and the scripted Heal are preserved. The basic sandbox uses the same frame-facing rule for Halo.

[Halo’s 28 frames](flying-wibble-redesign-evidence/halo-battle-frames.webp) · [Recruited Angel’s 28 frames](flying-wibble-redesign-evidence/angel-battle-frames.webp) · [Captive Angel’s 12 battle frames](flying-wibble-redesign-evidence/captive-battle-frames.webp) · [In-game comparisons](flying-wibble-redesign-evidence/angel-battle-orientation.jpg)

## Verification

- **Automated.** All 353 tests passed after the orientation correction. Coverage includes per-cell facing and anchors on both sides, frame timing and artwork geometry checks, forced-cast playback at multiple speeds, genuine KO versus exhaustion, recovery gating, once-only recruitment and the Version 1 save and suspension regressions. All 60 seeded balance scenarios completed.
- **Chromium desktop combat.** At 1×, played regular combat and a separate failed rescue. Inspected basic attack, offensive magic, healing, guard, hurt, KO, and victory across the recorded encounters. At 3×, completed all four Forced Healing reactions and the Radiant Blade rescue using the unmodified Phase 6 save. Captured the prison pose, depletion, post-purification exhaustion, Heal effects, gradual recovery and restored expressions in [the browser evidence](flying-wibble-redesign-evidence/README.md).
- **Resources and restore.** The run suspended between Forced Healing rounds, reloaded the page, resumed the battle and reached its next reaction. The completed rescue saved one Angel with Halo at the expected 42 MP after rewards. Browser audio recorded one start of Rising Paws in both the desktop and landscape rescue. Manual slot and autosave reloads restored Angel without replaying the rescue. The older pre-PR #114 Chapter 1 completion save and a Version 1 classic Willowbrook save both resolved the new artwork.
- **Field and layouts.** Inspected Halo’s first portrait, four directional rows, the three unique hover cells, party menu expression cycling and the battle HUD. Verified keyboard and mouse, a standard emulated gamepad D-pad, and the touch D-pad in a 740×390 landscape touch profile with reduced motion. Reviewed chronological browser frames for the reveal, overworld movement, Forced Healing and recovery.

The orientation pass reran 1× regular combat, the captive KO and the complete 3× rescue with desktop suspension and reload, as well as the reduced-motion landscape rescue. In a separate normal encounter with recruited Angel, Chromium rendered all four frames of the idle, attack and Heal animations facing left. The frame sheets were rendered in Chromium using the battle drawing function, and all 56 standard cells and 12 captive cells were checked individually. The sandbox idle and attack also passed a browser smoke check. The updated captures show the corrected battle direction.

The other two Phase 6 saves also loaded in Chromium. Deep Woodland displayed Halo’s concerned portrait and the Shrine Alcove displayed the worried portrait in landscape.

## Remaining artwork and review

- The Chapter 1 ending still displays `assets/chapter1/woodland-celebration.webp`, the approved group illustration with Halo’s earlier, single-tipped silhouette. The production ZIP contains sprite and portrait replacements for the game, with no revised version of that illustration. It remains the approved ending artwork pending a matching approved replacement.
- The earlier source-art manifest folders, review captures, pixel sprites under `assets/willowbrook-pixel/` and `assets/willowbrook/`, and the experimental `angel.webp` remain in the repository for provenance or historical review. The current character loaders and portrait fallback use the replaced canonical paths. Journal entries use text, and tutorial scenes that show the characters use the shared field and portrait renderers.
- The browser checks used isolated test saves, hardware emulation and a desktop browser. Physical devices and the creator’s current save remain outside the recorded evidence.
