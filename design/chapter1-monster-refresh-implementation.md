# Chapter 1 monster refresh

The redesigned Chapter 1 preview uses the nine approved sprites, edition-specific names and new bestiary descriptions. This work starts at [Phase 4 merge `5aec910`](https://github.com/iramler/paw-quest/commit/5aec91072e9ee5648875adbcbf2e489aa1c91216) and follows the [approved replacement policy](https://github.com/iramler/paw-quest/blob/72109f435e6effd5b91a000c89fe4366a9d3ca08/design/woodland-redesign/monster-replacement-policy.md). The [artwork archive](approved-assets/monsters/chapter1/README.md) includes the six original illustrations, preserved handoff, source mapping and checksums. The production PNGs are in [`assets/trail/chapter1/`](../assets/trail/chapter1/). The original Willowbrook edition resolves its own names, descriptions and art.

## Visual comparison

![The nine integrated monster sprites at their approved sizes beside Lyra](playtest/chapter1-monster-refresh/bestiary-comparison.webp)

| Original | Redesigned name | Stable ID | Visible height |
|---|---|---|---:|
| Green Slime | Green Blob | `green_slime` | 58% |
| Amber Slime | Amber Blob | `amber_slime` | 58% |
| Shadow-Touched Squirrel | Sporeling | `shadow_touched_squirrel` | 85% |
| Shadow-Touched Songbird | Buzzbloom | `shadow_touched_songbird` | 78% |
| Shadow-Touched Boar | Stumpcrusher | `shadow_touched_boar` | 112% |
| Green Bramble | Green Bramble | `green_bramble` | 98% |
| Autumn Bramble | Autumn Bramble | `autumn_bramble` | 98% |
| Cave Beetle | Cave Beetle | `cave_beetle` | 85% |
| Iron Beetle | Iron Beetle | `iron_beetle` | 85% |

The comparison uses the exact integrated PNGs and Lyra’s production idle frame. All nine matched the approved SHA-256, 512 × 512 RGBA format and visible alpha bounds. Stumpcrusher uses the corrected sprite with a 286-pixel visible crop. The runtime uses bottom-center alignment and the approved ratios to the 86-pixel visible height of Lyra’s 128-pixel idle cell. Both sides share a scale in refreshed ordinary encounters so wide or crowded layouts fit the battlefield while maintaining the ratios. Target highlights, status indicators, damage numbers and animation effects use the established formation and actor anchors.

Buzzbloom retains the aerial approach and uses a hover and small rise during the inherited strike. Blobs and Sporeling hop through the existing basic attack motion. Stumpcrusher reuses the charge choreography and Brambles and beetles keep their existing moves. Both beetles use their own crystal colors. The renderer mirrors their left-facing source art toward the party and turns them toward Lyra at encounter start. The files and bestiary thumbnails preserve the source orientation. Stumpcrusher’s Brookside representation and the five nest beetles reuse cropped battle artwork. Dedicated overworld animation sheets would need separate artwork approval. The current cue dispatcher contains no monster-specific animal vocalizations, so the refresh uses the existing synthesized cues.

## Bestiary and narrative

- **Green Blob.** This little pool of green jelly bounces straight into anything that strays too close.
- **Amber Blob.** A sturdy mass of amber jelly. It bounces like a Green Blob, but is much harder to squish.
- **Sporeling.** A cream-spotted red cap hides a surprisingly quick little monster. It hops close before lunging.
- **Buzzbloom.** Golden petals frame its round orange face. Its stem trails as it hovers, then it darts in to strike.
- **Green Bramble.** This wandering tangle looks like ordinary shrubbery until its vines trap an adventurer’s feet.
- **Autumn Bramble.** Autumn leaves hide tough vines and thorny lashes. Keep an eye on the ground as well as the thorns.
- **Cave Beetle.** Crystal clusters grow naturally from this tunnel crawler’s sturdy shell.
- **Iron Beetle.** Heavy armor and natural crystal growths make it resemble a lump of ore. It can harden its shell in battle.
- **Stumpcrusher.** A broad, foliage-covered monster with heavy bark armor. It lowers its armored head before charging.

The Trail Keeper says, “Be careful, though. The monsters have been unusually aggressive lately. Even the little Blobs have been causing trouble!” Brookside’s guard prompt reads “Stumpcrusher.” The victory notice says, “The Stumpcrusher retreats from the clearing.” Mary’s warning keeps its approved species-neutral wording. Battle announcements, enemy inspection, the bestiary and the preview menus use the edition’s names. Dialogue about Halo, Angel and intelligent woodland animals retains its meaning.

## Combat and saves

The redesigned edition overlays names and descriptions on established enemy records. Stats, abilities, damage formulas, effects, AI, encounter weights, XP, difficulty, progression and RNG use the same records and rules. Brookside retains its persistent guard and Spiritstone for Halo’s +2 maximum MP. The no-flee policy in place during the refresh was superseded by [Playthrough 2 Phase 1](playtest2-phase1-implementation.md#combat). The Beetle Nest retains one Iron Beetle and four Cave Beetles and the +2 ATK Mightstone. Direct travel can still leave the party underprepared for Gaunt. The redesigned cave keeps its Phase 4 pacing.

Existing IDs preserve discovery, defeats, observed abilities and stat disclosure after 20 defeats. A private redesigned continuation refreshes combatant names and their log mentions after validating the encounter. Duplicate suffixes, target slots, command selection, RNG and single-use consumption are preserved. Manual slots, autosaves and JSON use the existing format and edition and developer namespaces.

## Verification and playtesting

- `npm test` passed all 280 tests and covers approved image digests and formats, edition resolution, unchanged mechanical records, bestiary persistence, both renamed continuation cases, Stumpcrusher progression and Nest composition.
- At 160 trials with seed 47300, `simulate.mjs`, `simulate-gaunt-route.mjs`, `simulate-gaunt-revision.mjs`, `simulate-angel-return.mjs` and `measure-woodland-phase4.mjs` produced byte-identical output against `5aec910`. The established 160-seed original finale return pacing run also matched.
- Start `npm run dev` and run `python3 tools/check-chapter1-monsters.py` with Python Playwright and Pillow. `CHROMIUM` can select a browser executable. `PAW_QUEST_CAPTURE` can regenerate screenshots. `PAW_QUEST_CASES` selects `desktop`, `controls` or `original`.
- Chromium passed all nine single-monster previews, representative pairings and the wide mixed group, including combatant inspection, directional approaches, airborne attacks, Tangled Vines and Reckless Charge. Keyboard and mouse covered Brookside, restored target focus from an old-name suspension, the Spiritstone award and portable bestiary history. Landscape virtual touch and a simulated standard controller covered the five-enemy Nest, the fifth target and Mightstone. The original Willowbrook preview resolved its original Slime and Boar art and names.
- Open `/chapter1/?dev=1`, then **Playtest tools**. Set the party level and choose any of the nine individually named **Preview** buttons, a paired group or **Preview Wide formation**. Previews run production rules with a fixed seed and discard fixture outcomes on exit. The Stumpcrusher and Beetle Nest location fixtures use normal gameplay in isolated developer slots.
- Physical phone, hardware controller and audible speaker checks remain outstanding.

## In-game captures

| View | Production capture |
|---|---|
| Green and Amber Blob | [Blob pair](playtest/chapter1-monster-refresh/blob-pair.webp) |
| Green and Autumn Bramble | [Bramble pair](playtest/chapter1-monster-refresh/bramble-pair.webp) |
| Cave and Iron Beetle | [Beetle pair](playtest/chapter1-monster-refresh/beetle-pair.webp) |
| Sporeling and Buzzbloom | [Mixed formation](playtest/chapter1-monster-refresh/mixed-airborne.webp) and [Buzzbloom in combat](playtest/chapter1-monster-refresh/buzzbloom-battle.webp) |
| Wide monsters | [Stumpcrusher, two Blobs and a Bramble](playtest/chapter1-monster-refresh/wide-formation.webp) |
| Brookside Stumpcrusher | [Visible guard](playtest/chapter1-monster-refresh/stumpcrusher-overworld.webp) and [battle](playtest/chapter1-monster-refresh/stumpcrusher-battle.webp) |
| Beetle Nest | [Foothills ledge](playtest/chapter1-monster-refresh/beetle-nest-overworld.webp) and [five landscape targets](playtest/chapter1-monster-refresh/landscape-nest.webp) |
| Bestiary | [Entries restored from legacy IDs](playtest/chapter1-monster-refresh/legacy-bestiary.webp) |
