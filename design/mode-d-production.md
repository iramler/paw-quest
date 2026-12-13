# Mode D production environment pass

Clean Illustrated RPG was approved as the environment direction on December 3. The December 4 physical playtest showed how much the older environment treatment differed from the approved sprites. It also confirmed the parents and rabbits read well and identified the partially hidden bedroom mirror. This pass applies the approved direction in the main Chapter 1 sequence. Each new prop and its placement remain provisional pending review.

## Region inventory

| Playable area | Environment treatment and reuse |
|---|---|
| Willowbrook exterior | Four illustrated cottages, readable entries, two tree canopies, shrubs, garden flowers, reeds, river stones, lanterns and a well. The stone square, dirt lanes, grassy verges and brook follow the existing map. |
| Lyra’s house | Lavender bed and textiles, visible wall mirror, kitchen island, dining set, sofa, books, plants, hearth and doorway threshold. Warm plank floor, timber framing and small windows tie the pieces together. |
| Whiskerpaw’s cottage | Shared room kit, with study desk, framed picture, books, supplies and hearth. |
| Woodland Trail and Rocky Foothills | Leaf and amber canopies, fern and flowers, a fallen tree, mossy formations and a distinct cave arch. The shared chests and available, used and dry springs are illustrated variants. |
| Gaunt’s cave and chamber | Stone ledges along the established collision mask, layered cool-stone shading, mushrooms and crystal formations. In the original Willowbrook edition, shadow intensifies in the deep passages and chamber and purification removes the chamber’s violet treatment and corruption crystals. The redesigned Chapter 1 keeps natural cave darkness and fixed local lighting through purification. |
| Production battles | Woodland and cave use both existing Mode D backgrounds from the battle comparison. The same background files remain in use there. |

The [environment mockup bundle](https://chatgpt.com/library?file_id=libfile_1b5dcc753e50819191da4ba8d7716c85&account_id=personal) and [battle comparison](battle-visual-comparison.md) supplied style references. The exploration pieces are newly illustrated cutouts derived from three generated prop sheets guided by the village, house and cave mockups. The props were split, cleaned of neighboring pieces and exported as transparent WebPs. The reference scenes served as visual guidance for shapes, contrast and materials. Their bridges, buildings, waterfalls and room layouts are concept details. Production retains its own interactive geography.

## Rendering and gameplay boundaries

Runtime props live in [assets/mode-d](../assets/mode-d). The 41 pieces total about 740 KB on disk. The module [mode-d-ground.js](../src/ui/mode-d-ground.js) draws reusable environment surfaces and resolves the illustrated asset names. [The shared painter](../src/ui/willowbrook-art.js) reuses map art anchors, the existing camera, actor ordering and interaction layer. Illustrated sprites preserve aspect ratio, anchor their feet or bases, and receive simple contact shadows where useful. Door, tree and rock collision still comes from map data. Cave ledges derive from the same tiles as movement. The environment cache holds only the current map at twice logical size. Device-adaptive output preserves 16:9 and caps the backing canvas at 1536 × 864. Character sheets retain nearest-neighbor sampling, animation, sprite files and gameplay positions. Halo’s existing hover cycle draws higher, near Lyra’s shoulder, in the production environment.

The bed illustration is fitted inside its existing occupied tiles. The mirror now sits visibly above and just east of the bed, clear of its silhouette. Its interaction stays at (3,1) and the old save migration still applies. The island’s visual fits its original four-tile width, and all eight blocked island tiles still stop Lyra. The kitchen, bed, difficulty choices and room exits use the same interactions. Town, route, battle and chapter progression all share the unchanged gameplay layer. The separate environment comparison keeps its three treatments for reference.

Final bespoke art for supporting characters, Gaunt, Angel, battle monsters and their poses is still tracked under [#41](https://github.com/iramler/paw-quest/issues/41). Individual environment props, silhouette scale, edge readability, display colors and sustained performance need physical-device review. The post-playtest request for out-of-combat healing belongs to its own milestone.

## Local playtest

Check out the Mode D branch, run `npm run dev` and open `http://127.0.0.1:8080/willowbrook/`. Existing version 1 saves still load. Use the new-game bedroom for the mirror and island check. Use the [cave arrival fixtures](gaunt-cave-route.md) to spot-check the chamber, and the [reference completion save](../tests/fixtures/chapter-1-complete.json) for Angel and the return path.

## Verification

The local suite passed 146 tests. Added checks cover the asset inventory, bed and mirror visual separation, the original difficulty interaction and all eight island collision tiles. Chromium checks used a fresh opener, staged version 1 saves, desktop keyboard and pointer, landscape touch emulation and a simulated standard controller. They exercised both cottage interiors, the mirror and kitchen, the cottage door, the woodland gate and Rabbit Lookout, both treasure interactions, recovery, the foothills and cave doors, regular cave combat, the boss battle transition, and walking out from a completed save. The separate A/B/C viewer still switches modes. No browser errors or failed asset requests were observed.

Desktop and emulated landscape phone backing stores were 976 × 549 and 1184 × 666. Fullscreen preserved 16:9. A 100-frame sample in the emulated Willowbrook view ran at about 60 callbacks per second on the test host. Sustained performance and artwork acceptance still require physical devices. All screenshots depict the running production renderer.
