# Runtime assets
Keep runtime sprites separate from original artwork. Use lowercase snake_case filenames. No production assets yet.

## Willowbrook runtime illustrations

`willowbrook/` contains keyed, cropped WebP assets from generated storybook production sheets. Lyra, Halo and Whiskerpaw use painterly adaptations of the approved Lyra character sheet, Halo overworld sprite reference and Whiskerpaw character sheet. Family and ordinary villagers are new illustrations. Direction suffixes describe the on-screen facing. The renderer composites ground textures, props and feet-aligned character sprites with depth sorting. Battle artwork has a separate production pipeline.

## Lyra’s approved sprites

`lyra/overworld/` contains the approved v0.4 sheet and manifest, plus a dialogue crop from its front-facing idle frame. `lyra/battle/` contains the approved v0.2 pose sheet and manifest used by the combat sandbox. The ZIP’s standalone comparison previews and individual battle PNGs remain source references.
