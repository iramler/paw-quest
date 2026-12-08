# Chapter 1 NPC artwork integration and visual QA

The approved character appearances are implemented for all 18 conventional residents and trail characters, Angel, and both of Gaunt’s story states. Mode D remains the production direction. These are verified runtime assignments with browser evidence. Physical-device and owner art acceptance remain open under [#41](https://github.com/iramler/paw-quest/issues/41).

## Runtime inventory

The conventional assets live in [assets/npc](../assets/npc/) and are selected through [NPC templates](../src/data/npc-sprites.js). Existing gameplay IDs, wording, collision anchors, directions, ambient timing and saves are preserved.

| Character | Approved source and recognizable details | Production file or path | QA and remaining notes |
|---|---|---|---|
| Lyra’s mother | Existing parents bundle, approved calico | `npc/calico_mother_walk.png` | Existing file and registration retained. Rechecked in Lyra’s home. |
| Lyra’s father | Existing parents bundle and approved muzzle correction. Orange tabby with an orange muzzle | `npc/orange_tabby_father_walk.png` | The supplied original matched the previous production sheet pixel for pixel. The corrected RGB colors are confined to the nine muzzle-visible frames. Alpha, back views, registration and existing side-cell edges are unchanged. |
| Elder Whiskerpaw | Batch 4. Elderly squirrel, white beard, gold round spectacles and cord tassels, bushy silver-toned tail, embroidered brown robe and curled staff | `npc/whiskerpaw_walk.png` | Recropped and keyed all directions. Checked actual cottage and existing dialogue image. See the before/after comparison. |
| Thimble | Batch 2. Hedgehog with a tall plum hat and floral hatband | `npc/thimble_walk.png` | Kept the supplied directional art and used a small scale. Inspected by the square. |
| Velma | Batch 3. Lavender cardigan, cream dress, chestnut shell, reading glasses and book | `npc/velma_walk.png` | The glasses are painted into the sheet. The existing conversation and its action cue remain. Glasses do not shift between separate art variants. |
| Hazel | Existing approved brown rabbit | `npc/hazel_walk.png` | Existing file and registration retained. Rechecked in the southwest. |
| Dagur | Batch 2. Orange fox with russet adventuring outfit | `npc/dagur_walk.png` | Independent template at the square. |
| Heather | Batch 2. Orange fox with violet outfit and hair flower | `npc/heather_walk.png` | Independent template. Existing tilt cue now applies to the sprite sheet. |
| Moss | Batch 3. Green gardening overalls, cream shirt, brown boots and tool pouch | `npc/moss_walk.png` | Verified the sheet has no orange neckerchief. Inspected in Willowbrook. |
| Dock | Batch 3. Blue flat cap and vest, red neckerchief, cream shirt and brown trousers | `npc/dock_walk.png` | Inspected by the brook. The existing fishing line still renders separately. |
| Eugene | Batch 2. Raccoon with striped tail and blue outfit | `npc/eugene_walk.png` | Existing audience position by the fox siblings preserved. |
| Buck | Batch 2. Large antlered deer in green guard clothes | `npc/buck_walk.png` | Larger than Lyra and inspected on the east route. The existing farewell still clears the exit. Practice combat is unimplemented on main. |
| Trail Keeper | Batch 3. Leaf on the broad-brimmed hat, spectacles, vest, green neckerchief and walking staff | `npc/trail_keeper_walk.png` | The approved green vest variant is in production for visual testing. Inspected in Lower Woodland. |
| Rabbit Lookout | Existing approved gray rabbit | `npc/gray_rabbit_walk.png` | Existing stationary template retained. Checked in Lower Woodland. |
| Chipmunk | Batch 4. Rounded build, warm brown fur and cream cheeks, striped bushy tail, green neckerchief, brown vest, cream shirt and pouch | `npc/chipmunk_walk.png` | Rebuilt all poses from the source, including the full tail. Inspected below Lyra’s scale in Middle Woodland and on emulated landscape touch. |
| Beaver | Batch 3. Green cap and overalls, tool belt, broad crosshatched tail | `npc/beaver_a_walk.png` | Enlarged and inspected all three rear poses. Each shows a single tail. |
| Other Beaver | Batch 3. Blue neckerchief, vest and pencil behind the ear | `npc/beaver_b_walk.png` | Separate supplied template at the log clearing. Both beavers keep their established in-game names. |
| Goat | Batch 4. Cream fur, backward horns, drooping ears and goatee, green vest, rust-red neckerchief, brown trousers, satchel and cloven hooves | `npc/goat_walk.png` | Rebuilt poses from the full source. Checked the Rocky Foothills on desktop and landscape touch. |
| Corrupted Gaunt | Batch 4. Dark gray-violet fur, pink ears, red eyes, cream chest ruff, claws and ragged magenta-purple wings | `gaunt/overworld/corrupted.webp` and `gaunt/battle/` | Cropped poses for idle, basic attack, Wing Buffet, forced heal, hurt, frantic staging and collapse. Actual playback checked through purification. |
| Purified Gaunt | Batch 4’s latest full illustration. Elderly and remorseful, with heavy eyelids, pale brows, scratches, damaged lavender wings and no bandages | `gaunt/overworld/purified.webp` and `gaunt/battle/purified.webp` | Transparent cutout from the approved illustration. Used for the strike aftermath and the stationary exploration interaction. Checked post-battle and on a purified save. |
| Angel | Batch 4 rose references with the original approved Halo geometry | `angel/overworld/overworld_walk.png`, `angel/battle/battle.png`, `angel/overworld/portrait.png` | All 12 exploration and 28 battle cells recolored. Exact Halo alpha, dimensions, timing and golden halo pixels. Checked captive, follower, playable combat, Heal, and UI representations. |

Lyra and Halo retain their approved sprite files. All references to character art in this milestone use the numbered Chapter 1 naming that is already in production.

## Production preparation

Batches 2 and 3 already supplied usable normalized RGBA packs. Each group has its own sheet, the active frames fit inside their cells, and their shadows and backgrounds are separate from runtime terrain. The renderer still uses down, up, left, right rows and idle, step 1, step 2 columns, with a 0, 1, 0, 2 walk at 150 ms. Usable cells of all 14 new conventional sheets have transparent margins. The chipmunk and goat source poses were isolated by measured content extents and packed using a shared scale per character. Their provided normalized sheets had partial poses.

Whiskerpaw’s source orders rows as front, left, right, back and contains four labeled columns. Production uses columns 1, 2 and 4, reorders the rows, removes the dark artwork background and labels, and aligns the selected poses to one standing point. The new 384 × 768 sheet gives each pose 128 × 192 pixels, with a scale of .0096 tiles per pixel and foot anchor (64, 180). The old originals were 21–26 pixels wide by 29 high. Production’s Mode D canvas already smooths sprites. The low-resolution source was the limiting factor. No change to global canvas interpolation, zoom or device resolution was needed.

Angel’s battle candidate contained a largely unrecolored sheet. The production sheets start from the original Halo PNGs and shared manifests. Body color mapping removes green patches and purple mottling with locally blended rose shading. Eyes, mouth, wing highlights and ring geometry are retained. Alpha and gold pixels match the Halo originals in every file. Captive Angel uses the same sheet with a smaller hover offset. Playable Angel uses the standard Wibble idle, attack, cast, guard, hurt, defeated and victory rows. Existing sprites also serve the character information UI.

Gaunt uses wide stand-alone transparent frames. Battle pose selection reads presentation snapshots and action cues, including the existing purification state. It leaves timing, combat and formation interactions intact. Existing battlefield effects supply flashes, movement and shadows. The approved high-resolution purified illustration is the source of the larger battle reveal and the overworld cutout. The alternative exploration sheet with red eyes and the earlier recovered paired reference were excluded. The selected purified artwork needs no full battle roster.

## Original source retention

[Source-art manifest](../assets/source-art/chapter-1-npcs/manifest.json) lists all **21 retained original files**, their exact ZIP member names, repository paths, byte sizes and SHA-256 hashes. They are static references outside runtime loading.

| Source ZIP | Integration coverage | Kept in GitHub | Excluded from GitHub archival |
|---|---|---|---|
| `paw_quest_npc_batch_2.zip` | All five characters | Five high-resolution PNG source sheets and their compressed runtime sheets | Repeated individual frames, contact preview and original ZIP |
| `paw_quest_npc_batch_3.zip` | All six characters | Five primary original sheets for Moss, Velma, Trail Keeper, Dock and both beavers together. Moss and Velma also retain character reference sheets. | Alternate Trail Keeper reference sheet, repeated frames, preview and original ZIP |
| `paw_quest_npc_batch_4.zip` | All six listed character entries or states | Three original conventional sheets. Corrupted Gaunt exploration source, battle source and full illustration. Latest purified illustration. Two rose Angel examples. | Incomplete normalized previews, raw PNG duplicates, obsolete purified exploration and paired reference, rejected or duplicated Angel references and original ZIP |
| `halo_approved_assets.zip` | Original approved runtime geometry reused | Previously integrated Halo runtime sheets, manifests and portrait, byte-for-byte unchanged. Angel uses derivative assets in a separate path. | Earlier individual poses, preview HTML and reference pages remain in the original ZIP. |
| Existing parents, Hazel and gray rabbit ZIPs | All four characters previously integrated | Existing runtime sheets remain intact. | No new copies of bundles, previews or duplicate frames in this PR. Keep the original ZIPs for separate unused references. |

Coverage refers to all assigned production characters, including selected poses and source references. Preserve the original project ZIPs if the excluded files are needed for future production.

## Gameplay captures

The comparison pairs pre-change and integration renders captured at the same cottage camera and viewport. Other captures come from the production game at desktop and landscape emulated sizes.

- [Whiskerpaw before and after](artwork-qa/chapter-1-npcs/whiskerpaw-before-after.jpg)
- [Willowbrook and Woodland residents](artwork-qa/chapter-1-npcs/willowbrook-and-trail.jpg)
- [Gaunt and Angel in production](artwork-qa/chapter-1-npcs/gaunt-and-angel.jpg)

## Verification and outstanding items

- 197 Node tests passed. Focused tests cover each registered NPC and anchor, frame sizes, facing and walking sequence, and the boss presentation state switches.
- Chromium at 1220 × 760 exercised the residents in their production maps. At 844 × 390, landscape touch checks covered Chipmunk, Goat, the village, Whiskerpaw, captive Angel, Gaunt’s regular and scripted attacks, forced heal, collapse, and purification. A staged playable Angel used Heal and a basic attack and the canvas drew the correct rose frames.
- The continuous desktop route completed Chapter 1 after 33 encounters. Intermediate captures cover the confrontation, Radiant Blade, rescued Angel in the playable party, the homecoming and bedtime. Staged browser regressions covered legacy and Chapter 1 completion saves, reloads, keyboard, simulated controller and touch. No failed art requests or uncaught page errors were observed on those runs.
- The retained Dad side-cell edges, the glasses placement during Velma’s dialogue, the provisional green vest on Trail Keeper, and final physical-device clarity are review items. Buck’s practice battle remains a gameplay proposal. Drawn dialogue portraits and later chapters remain separate work.
