# Willowbrook visual comparison

This sandbox is an experimental view of the same playable Willowbrook. A, B and C are review options. The published game continues to use its current visual configuration.

## How to compare

Open [the sandbox](https://iramler.github.io/paw-quest/willowbrook-visual/) and choose **Explore with Halo** for a visit near the fountain. This starts after Whiskerpaw’s authorization. Buck still blocks departure until his farewell. **New Game** runs the full opening. The visit, the sandbox story and the production game have separate save slots. The sandbox starts with the existing audio preferences until its own settings are saved.

Open **Compare**, press **C** on a keyboard, or press the upper face button (**Y / Triangle**) on a standard controller. Use the D-pad to browse options and A / Cross to select. Left and right adjust the focused volume slider. Hide the panel with **Hide controls**, **Escape**, or B / Circle. You can change modes without reloading, and you can listen at the same playback position. **Restart music** explicitly seeks the current track to its beginning.

## Rendering audit

| Layer | Current implementation | Visible effect |
| --- | --- | --- |
| Environment assets | `assets/willowbrook-pixel/` supplies the production renderer. Cottages range from 88–104 px wide, broadleaf trees are 55–57 px wide, and the fountain is 42 × 38 px. | Distinct drawn pixel clusters originate in the artwork. Interpolation can soften their edges, but it cannot recover detail. |
| Earlier illustrated assets | `assets/willowbrook/` contains keyed and cropped painterly WebPs. Cottages are 244–265 px wide, broadleaf trees 168–170 px wide, and the fountain is 170 × 165 px. Terrain patches are 192 × 192 px. | More detailed source art survives enlargement. The older texture crops have visible repeating seams, and some props and villagers have no illustrated counterpart. The repository ships prepared WebPs rather than the original generation sheets for this set. |
| Animated characters | Lyra and Halo each use approved 64 × 96 px frame cells. The renderer positions both sheets by their feet and scales them to the world. Many existing NPC sprites are roughly 24 × 32 px in the pixel set. | The heroes already have more source detail than many nearby props and NPCs. Their existing illustrated silhouettes carry much of the scene’s character. |
| Canvas and CSS | Production draws at 768 × 432 at every device pixel ratio, disables Canvas image smoothing, then uses `image-rendering: pixelated` on the responsive 16:9 canvas. | Larger windows and high-DPR displays enlarge the backing pixels again. Source pixelation and display scaling compound one another. |
| Camera and UI | The village uses a 0.72× world zoom on 24-unit tiles. A draws with rounded Canvas translations. The game’s text and UI are HTML and CSS outside the world bitmap. | Camera rounding can make panning look stepped. Dialogue lettering already stays crisp independently of the canvas backing store. |

## Modes and atmosphere

| Mode | What changes | Review observations |
| --- | --- | --- |
| A · Current Willowbrook | Reference art, 768 × 432 canvas, nearest-neighbor sampling and rounded camera translation. | Simple terrain and strong outlines make the party easy to read. The stylistic difference between the heroes and the scenery is most visible at large sizes. |
| B · Rendering Upgrade | Uses the earlier illustrated art where a matching asset exists, plus the adaptive renderer. The production terrain geometry stays in use. | The cottage and fountain gain detail without new asset production. Busy foliage and visible texture seams compete with the party, and low-resolution NPCs still stand out. A/B changes both source art and sampling. B/C use the same adaptive canvas for a closer comparison of old and new illustrations. |
| C · Illustrated Storybook | New outdoor illustrations, softly curved path edges, a quieter ground texture and contact shadows. Uses B’s art in interiors and the existing non-village maps. | The warmer palette and quieter ground help Lyra and Halo read around the square. The illustration style is more uniform across the outdoor props than across the full cast. House color currently does more of the identification work than variation in house silhouettes. |

B and C size the backing canvas from the displayed width and device pixel ratio. The effective DPR is capped at 2, and the backing store is bounded between 768 × 432 and 1536 × 864. They use smooth interpolation, fractional camera translation and a cached village ground layer. All three retain the same logical tile grid, camera bounds, character sizes and prop footprints. The production battle art remains in use in the sandbox and scales to the selected backing store.

**A Place Called Home** runs through the shared audio manager. Mode switching changes only presentation, so it leaves the soundtrack playing. Use it as a common reference while evaluating warmth, character readability, sense of place and how well each look complements the music. Those judgments require a listening and playtesting pass.

## Artwork inventory and next production slice

Mode C adds 16 experimental WebPs under `assets/experimental/willowbrook-storybook/`. They include four cottages, two broadleaf trees, a shrub, reeds, bank rocks, a sign, a flower bed, a single garden flower, a fountain and three ground textures. The cottage and major-prop cutouts are roughly 386–424 px wide, ground textures are 384 × 384, and small props reach 232 px on their longest side. Cropping retained alpha; terrain edge bands were cross-blended to reduce seams. The approved Lyra and Halo sheets, existing NPCs, gameplay map, and unchanged music are reused.

The artwork brief for the next slice is a north-up orthographic three-quarter view with front-facing façades, warm upper-left daylight, transparent edges, muted sage and warm limestone, and quieter ground under actors. Export front-door cottages at 480–640 px wide with a consistent bottom-center anchor and door threshold. Give trees clean alpha and a visible trunk contact point, and keep contact shadows independent of collision. Author grass, packed earth and brook textures as 512 × 512 genuinely tileable patches. Gauge readability at the game’s current zoom and against the 64 × 96 character cells.

The recommended next milestone is to choose a direction after playtesting this comparison, then produce distinct silhouettes for two cottages, consistent NPC exploration and dialogue art, and a matching interior kit. That representative set can establish asset anchors, palettes and export density for the Woodland Trail, foothills, cave and later villages. Additional interior furniture, NPC art, terrain variants and cave assets remain outside this prototype.

## Screenshot views

- [Mode A](https://iramler.github.io/paw-quest/willowbrook-visual/screenshots/mode-a.webp)
- [Mode B](https://iramler.github.io/paw-quest/willowbrook-visual/screenshots/mode-b.webp)
- [Mode C](https://iramler.github.io/paw-quest/willowbrook-visual/screenshots/mode-c.webp)
- [Mode C · Brook and cottage detail](https://iramler.github.io/paw-quest/willowbrook-visual/screenshots/storybook-brook.webp)

## Verification and limits

The automated suite has 94 passing tests. Headless Chromium exercised mode switching, fountain collision, the cottage door, quest state, independent saves and preferences, real media continuity, restart, keyboard and simulated standard-gamepad controls, and fullscreen. Emulated landscape phone (568 × 320) and tablet (1180 × 820) checks exercised the touch controls. The production page stayed at 768 × 432 and requested no sandbox art.

In a short stationary sample after setup, all three modes reached a median frame interval of approximately 16.7 ms in the headless desktop run. The emulated phone and tablet also reached that median in C. This measures one running scene on the test host. Hardware performance, thermal limits and fully subjective music/art pairing remain open for physical-device playtesting.

## Later art workshop exploration

Clean Illustrated RPG Mode D was Proposed during the original comparison. The workshop explored a brighter, cleaner illustrated treatment. Mode C remained the preferred existing sandbox mode in the workshop, with final direction still open. The follow-up mockups explored Willowbrook, Lyra’s house, the forest and Gaunt’s Cave in both directions. Mode D is a mockup reference and is absent from the playable comparison selector. Use rough mockup geometry and characters only as atmosphere reference. Keep approved Lyra and Halo assets and test a higher Halo hover as a placement experiment.

The separate [battle interface comparison](battle-visual-comparison.md) makes C and D playable in battle. Physical playtesting of woodland and cave approved Mode D for future production art. Mode C remains a battle reference. The Willowbrook environment selector retains its original three modes. Individual assets and production rollout require separate review.


The [production Mode D pass](mode-d-production.md) uses the archived D village, house, woodland and cave references. The separate three-mode viewer preserves its original comparison art.
