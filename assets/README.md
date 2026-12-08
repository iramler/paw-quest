# Runtime assets
Keep runtime sprites separate from original artwork. Use lowercase snake_case filenames.

## Willowbrook runtime illustrations

`willowbrook/` contains keyed, cropped WebP assets from generated storybook production sheets. Lyra, Halo and Whiskerpaw use painterly adaptations of the approved Lyra character sheet, Halo overworld sprite reference and Whiskerpaw character sheet. Family and ordinary villagers are new illustrations. Direction suffixes describe the on-screen facing. The renderer composites ground textures, props and feet-aligned character sprites with depth sorting. Battle artwork has a separate production pipeline.

## Lyra’s approved sprites

`lyra/overworld/` contains the approved v0.4 sheet and manifest, plus a dialogue crop from its front-facing idle frame. `lyra/battle/` contains the approved v0.2 pose sheet and manifest used by the combat sandbox. The ZIP’s standalone comparison previews and individual battle PNGs remain source references.

## Halo’s approved sprites

`halo/overworld/` contains the approved v0.2 four-direction sheet and hover timing, plus a dialogue crop from the front-facing frame. `halo/battle/` contains the approved v0.2 sheet and row mapping. The combat sandbox uses those poses and shares the mint-green Heal effect between Lyra and Halo.

## Woodland Trail

`trail/` contains keyed original pixel-art props and provisional woodland NPC/enemy sprites. The foothill texture and battle backdrop use the same runtime pixel density as Willowbrook, including existing tree art. Replace NPC images by asset ID without changing their dialogue or collision. Approved Lyra and Halo source sheets remain in their respective directories.

## Audio

`audio/` contains the approved exploration recordings. `audio/reference/` contains provisional originals and alternate arrangements outside the runtime manifest. See the [audio design reference](../design/audio.md) for assignments.

## Approved NPC sheets

`npc/` holds one transparent PNG sheet per reusable exploration template. The approved ZIPs' individual frames were packed losslessly into three columns and four rows. No separate preview, portrait or duplicate frame files are needed. The front-facing idle cell also serves as the dialogue image. See the [template configuration and source mapping](../design/artwork-and-interface.md#approved-npc-sprite-integration).

The [Chapter 1 inventory](../design/chapter-1-npc-art.md) covers named NPCs and special actors. Whiskerpaw uses doubled cell resolution. Angel shares Halo’s manifests and keeps separate runtime sheets and UI art. Gaunt uses wide transparent poses under `gaunt/`. The original source masters under [source-art/chapter-1-npcs](source-art/chapter-1-npcs/manifest.json) are excluded from runtime preloading.
