# Artwork, animation and interface

## Approved direction

- Landscape-only game layout with phone usability; keyboard and mouse support also desired. Support keyboard, mouse, standard controller and touchscreen.
- Side-view battles inspired by Final Fantasy 1; ensure monsters face toward the party rather than away.
- Dialogue portraits appear on the left only for Paw Quest 1. No need to implement mirrored right-hand portraits at present.
- The approved Lyra and Halo exploration and battle assets are implemented under `assets/lyra/` and `assets/halo/`. Preserve their designs, textures and animations. Halo uses four movement directions.
- Halo's pink cheeks were questioned; do not treat them as a locked visual feature. Pixel density should remain consistent with Lyra; revised preview was accepted.
- Halo Heal animation should be shared with or match Lyra's. Verify Lyra's actual specials and animation mappings before implementing Halo's full special set.
- Slimes: single base art with green and amber palette variants; no blue.
- Bramble branch design accepted.
- Cave Beetle artwork accepted, specifically its crystalline shell features; crystals are not a universal corruption requirement.
- Squirrel, boar and woodland bird: all three corruption-tier concept designs accepted; progressively darker natural fur/plumage, violet shadow undertones, brighter markings and aura.
- Bird side-view artwork accepted.
- Corrupted Gaunt and the latest elderly, remorseful, unbandaged purified design are approved. Angel uses a uniform rose-pink recolor of the existing Halo geometry, with white wings and a golden halo. See the [production actor inventory](chapter-1-npc-art.md).

## Chapter 1 monster artwork — approved concepts (2026-11-27–28)

| Family | Approved designs | Visual reference |
|---|---|---|
| Slime | Green, Amber | One master sprite, selective palette swap; no blue |
| Bramble Branch | Base | Twisted woody body, thorny vines, green leaves, yellow eyes, root feet |
| Cave Beetle | Base | Purple shell, tan armor, yellow eyes, pale crystals |
| Squirrel | Shadow-Touched, Corrupted, Shadowbound | Brown fur, bushy tail, progressive violet corruption |
| Boar | Shadow-Touched, Corrupted, Shadowbound | Brown bristles, tusks, progressive violet corruption |
| Woodland Bird | Shadow-Touched, Corrupted, Shadowbound | Robin-like orange breast, progressive dark plumage |
| Gaunt | Corrupted, Cleansed | Vampire bat, large pink-lined ears, cream chest, purple wings, fangs |

15 approved visual designs (including cleansed Gaunt and later-tier variants); not a declaration that every variant appears in Chapter 1. Chapter 1 monster concept design is complete; production and integration remain pending.

| Feature | Shadow-Touched (1) | Corrupted (2) | Shadowbound (3) |
|---|---|---|---|
| Natural coloration | Mostly retained | Partly darkened | Nearly black |
| Violet undertones | Subtle | Pronounced | Dominant |
| Eyes | Purple glow | Bright purple | Intense purple glow |
| Markings | Faint | Distinct | Radiant |
| Aura | Minimal wisps | Visible wisps | Flame-like energy |
| Silhouette changes | None/minimal | Minor | More pronounced |

Keep animals recognizable: the heroes rescue them. Gaunt is a unique exception to purple corruption eyes: approved corrupted art has glowing red eyes, ragged magenta-purple wings and an aggressive airborne pose; approved cleansed art has lighter lavender wings, a joyful closed-eye expression and golden sparkles. Natural amber eyes were suggested but not shown in the accepted cleansed preview; do not lock that eye color.

Battle orientation: enemies left facing right, heroes right facing left; three-quarter views preferred, symmetric front-facing sprites acceptable. Existing beetle, squirrel and boar artwork faces left and should be flipped; bird and standalone Gaunt face right. Preserve approved designs rather than regenerate solely for orientation. Side-view layout supersedes front-view Dragon Quest presentation; expressive JRPG monster styling remains.

Gameplay roster is separate: nine regular Chapter 1 enemies plus Gaunt. Bramble Branch corresponds to the Bramble Beast family (Green/Autumn Bramble); Woodland Bird corresponds to Songbird. Autumn Bramble and Iron Beetle palette assets remain to be prepared/verified; retain later approved crystalline beetle and robin-like bird designs. See [gameplay roster](monsters-and-bestiary.md). The 15 concept count is unchanged.

## Alice — provisional character concept

Source: Story Scratchpad Setup, 2026-11-27. The user's drawing depicts a rabbit with pink inner ears, a red dress and yellow decorative motifs. A generated concept sheet interprets these as white fur, a red floral dress with yellow flowers, and brown boots; it includes turnarounds, expressions and pixel-sprite previews. The generated interpretation, boots, personality notes and sprite designs are not explicitly approved. No production dimensions or animation specifications were established. The concept image is not uploaded or verified in GitHub by this documentation update.

## Asset handling

The [battle animation specification](battle-animations.md) records the original Lyra, Halo, restorative and Radiant Blade references and the approved Power Slash pose files.

No binary assets are included in this documentation commit. Accepted previews are design references, not proof that production sprite sheets or final files exist in GitHub. The slime package was previously delivered in chat with green/amber PNGs and recolor.py; binary contents and repository presence have not been verified in this consolidation. Other approved concepts still need individual extraction, alpha cleanup, alignment and battle testing.

Provisional production specifications from the artwork discussion: PNG RGBA, bottom-center alignment, tightly cropped 256 × 256 standard monster canvas, 512 × 512 large monster canvas, 512 × 512 or larger boss canvas (Gaunt proposed at 512 × 512). Dimensions explicitly provisional pending battle-interface testing. Static sprites initially with code-driven movement/effects; separate aura overlays and purification sprite swap/animation proposed, not finalized. Generate separate palette-swapped PNGs using Python rather than runtime filters (proposed workflow; single base slime sprite and color swaps explicitly approved). Exact filenames, dimensions, frame counts, timings, portrait emotions and animation mappings still require verification.

## Historical UI notes — 2026-11-28

The [Battle interface](battle-interface.md) governs current approved battle UX, including always-visible enemy HP bars, explicit confirmation and controller support. The following is a historical recovered baseline.

Source: original UI Design Choice conversation, retrieved user constraints and prior approved summary (not full verbatim transcript). Classic SNES JRPG with modern usability; landscape-only consistent 16:9 viewport; keyboard/mouse and virtual touch D-pad; controller optional if easy. Minimal exploration HUD; single-file party led by Lyra. Select all party actions before round resolution; hidden speed-based initiative. Toggleable enemy HP bars without numerical HP; brief narration and floating combat numbers; adjustable battle speed. Simple quest journal without navigation markers. Portraits for important dialogue, left only per later artwork approval. Three manual slots plus autosave and versioned import/export, per current exploration rules. Later FF1-style side-view orientation supersedes earlier battle presentation.

Original UI summary lists Status, Specials, Upgrades, Quest Log, Save, Settings; later exploration review proposes Party, Specials, Quests, Bestiary, Save, Load, Settings, Title. Both are historical; the approved menu below supersedes them. Exact layout geometry remains open. Visual polish and exact HUD geometry can wait for prototype.

## Chapter 1 asset requirements

See [chapter asset checklist](chapter-1.md#asset-checklist-requirements-not-verified-files) for characters, NPCs, environment, quest indicators, escort, boss effects and UI. No new artwork or runtime files verified by chapter consolidation.

## Player controls — approved 2026-11-28

| Action | Keyboard | Touch |
|---|---|---|
| Move / navigate | Arrow keys or WASD | Virtual D-pad |
| Confirm / interact | Enter or Z | A |
| Cancel / back | Esc or X | B |
| Open main menu | Tab | Menu |
| Toggle walk or run | R | Run |
| Select UI options | Mouse click | Direct tap |

Holding a direction repeats smooth tile movement. Interact with the NPC or object Lyra faces. A advances dialogue and confirms selections. B cancels or goes back where permitted. Dialogue and menus suspend exploration movement. The virtual controller uses the shared logical actions also used by the keyboard and physical controller.

The approved handheld layout uses a left panel for D-pad and Run, a centered unobstructed 16:9 game viewport, and a right panel for A, B and Menu. Controls stay in place during dialogue, menus and battles. A coarse-pointer device in landscape gets touch controls initially. Physical controller input collapses the panels, giving their space back to the game. The header’s Touch controls button restores them. The game respects safe-area insets and retains its fullscreen and portrait rotate behavior. Selection, scrolling, drag initiation and native long-press callouts are suppressed on the touch controls. Dialogue and menus retain ordinary scrolling and controls. Tap-to-move stays deferred until after the Christmas release. See [#90](https://github.com/iramler/paw-quest/issues/90) and the [verification report](chapter-1-touch-and-captive-polish.md).

## Main menu — approved 2026-11-28

Eight entries in order are Party, Abilities, Journal, Bestiary, Save, Load, Settings and Title Screen. Party shows all current playable characters, shared XP and level, resources and portraits. Individual cards show core stats, learned abilities and permanent upgrades. Controller shoulder buttons switch between detail cards. Abilities remains available for field healing. Difficulty changes at home. Battle speed is set in Settings, and difficulty determines enemy HP visibility. This supersedes the separate Upgrades entry and toggle for enemy HP bars. See [the implemented finale refinements](december-6-finale.md).

## Enemy instance labels (2026-11-29)
User requested alphabetical labels for repeated species. Assign A–F independently per species in encounter order when multiple instances exist; singleton species remain unsuffixed. Labels remain stable through KO and appear in target selection, combatant displays and logs. Internal IDs remain unchanged.

## Defend command — approved 2026-11-29
All playable characters may Defend from level 1, at zero MP, without a target. Consumes the action opportunity at round start before speed-based actions, doubles effective DEF multiplicatively with temporary modifiers for the current round only, permits critical hits, can be repeated, and is blocked while Entangled. An already-entangled hero attempting Defend receives no stance and loses the next speed-ordered action opportunity; restraint applied after a successful stance persists to the next opportunity without canceling existing protection. No generic enemy Defend. Supersedes earlier no-Defend decision. Automated and browser verification pending.

## Earlier Willowbrook painterly direction

Style A was approved for an earlier Willowbrook art pass. The production pixel environment was subsequently provisionally accepted. The illustrated comparison was exploratory at that stage. The later approval of Mode D governs new environmental artwork. The earlier brief called for textured woodland assets with soft outlines, warm light, mossy timber cottages and consistent perspective. Keep Lyra's calico markings, purple cape and dark trousers, Halo's mottled purple-green body, wings and halo, and Whiskerpaw's gray squirrel features, brown robe, glasses and beard. The game's approved controls and landscape framing still apply.

### Woodland runtime art and input

The [production Mode D pass](mode-d-production.md) replaces older environment props and terrain treatments across Chapter 1. The A/B/C comparison keeps the earlier art for reference. Lyra and Halo use their approved sheets. Woodland NPC and enemy sprites are provisional runtime assets, indexed separately from story and combat stats. The gamepad’s visible focus ring is shared by exploration menus and the battle command and target panels.


## Willowbrook fullscreen and presentation

The expand icon stays in the header in exploration and combat. Supported browsers can hide browser chrome with element fullscreen. When denied or unavailable, the game fills the browser viewport and can still toggle back. A landscape lock is requested on supported touch browsers when entering native fullscreen. The rotate prompt remains available on portrait phones. Canvas scaling maintains the 16:9 frame. The Mode D environment is smoothed, and character sheets are sampled with nearest-neighbor rendering. The layout reacts to the available viewport and safe-area insets.

The Willowbrook NPC art mapping is separate from the dialogue and quest identifiers. Willowbrook residents now use individual approved templates. The [integration inventory](chapter-1-npc-art.md) tracks sources and runtime visual review. Lyra and Halo use their approved sheets and portraits. The mirror, four garden blooms, bush indicator and ember overlay use the established environment palette.

## Experimental direction and assets

Clean Illustrated RPG Mode D is **Approved** for future production exploration and battle environments following woodland and cave physical playtesting. Use crisp contours, vibrant controlled color, simplified shapes, smooth shading, and strong character silhouettes. The current level of detail complements the approved Lyra and Halo sprites. Individual background and character assets retain their own acceptance requirements. The [production Mode D pass](mode-d-production.md) implements the approved direction with individual pieces pending playtest approval.

The [battle interface sandbox](battle-visual-comparison.md) retains Illustrated Storybook Mode C as a reference. Navy and gold is the approved default interface theme, with parchment as a persistent optional theme, independent of the environment. The comparison continues to use the approved Lyra and Halo sheets and portraits. Halo’s placement near Lyra is approved in principle. Her exact shoulder-height hover remains a physical playtest parameter.

## Approved NPC sprite integration

**Initial integration.** The approved artwork for Lyra’s parents, Hazel and the Lower Woodland Rabbit Lookout remains in production. The [full inventory](chapter-1-npc-art.md) records the other named NPCs, Whiskerpaw’s replacement, and the Gaunt and Angel assets.

| Map actor | Template ID | Production file | Scale in tiles per source pixel | Source foot point |
|---|---|---|---:|---:|
| `mother` | `calico-mother` | `calico_mother_walk.png` | .016 | (32, 90) |
| `father` | `orange-tabby-father` | `orange_tabby_father_walk.png` | .016 | (32, 90) |
| `hazel` | `hazel` | `hazel_walk.png` | .015 | (32, 90) |
| `lookout` | `gray-rabbit` | `gray_rabbit_walk.png` | .015 | (32, 94) |

Each transparent 192 × 384 sheet has twelve 64 × 96 cells. Rows are down, up, left and right. Column 0 is the directional idle pose. The three unique poses play as 0, 1, 0, 2 at 150 ms per frame. Inactive or dialogue-paused residents use idle. Grounding uses one source foot point relative to the same world anchor for all poses. The two rabbits are scaled slightly below the parents to account for ear height while keeping the original proportions.

For Mom, Dad and Hazel, the source sheet stores idle at column 2 and walk steps at columns 0 and 1. For the gray rabbit, idle is at column 0 and the source rows are down, left, right and up. The runtime rows and columns were repacked from visually checked individual frames. The blank fourth column and source previews were omitted. Every packed RGBA cell matches the corresponding approved frame. No cleanup or rescaling of the source pixels was needed.

Dad’s canonical appearance is an orange tabby with an orange muzzle. The corrected production sheet uses the approved `paw_quest_dad_muzzle_correction.zip` asset. The supplied original matched the previous production pixels exactly. The correction changes only muzzle colors in the visible directions and retains the original back frames, alpha, grounding and animation settings.

Add a sheet to `assets/npc/` and register its row order, frame geometry, idle column, walk sequence, frame duration, scale and foot point in [npc-sprites.js](../src/data/npc-sprites.js). Point any map actor’s `sprite` field at that template ID. Multiple NPCs share the same runtime sheet and animation rules. An actor’s existing movement determines whether walking frames are used. Dialogue can use the same sheet without a separate image.

The sprites follow the approved Clean Illustrated RPG direction. The [Mode D runtime environment set](mode-d-production.md) preserves these character assets. Final compatibility and physical-device scale remain playtest items.

### December 4 usability settings

The [production text and contrast settings](playtest-refinements.md) are reachable from the title, exploration and battle settings. They are device preferences, independent of character artwork and save files. Essential battlefield cues use labels, borders, rings and meter fills. The production command label **Abilities** is provisional.
