# Technical architecture

## Established project decisions

- Repository: iramler/paw-quest.
- GitHub Pages is the intended distribution mechanism; repository public visibility was explicitly accepted on 2026-11-28.
- Build the game incrementally, beginning with Chapter 1 / Angel rescue.
- Browser delivery is consistent with the HTML animation previews already tested. Production technology and file structure are not established by this alone.
- Support landscape phone play and keyboard/mouse input.

## Editorial decisions for documentation

- Design documentation lives under design/, separate from playable files.
- Documentation uses plain Markdown, relative links, and a separate unresolved-decisions register.
- No source code, deployment configuration, or artwork is created as part of the design consolidation.

## Approved design principles and working implementation plan

Separate configurable data from engine logic; centralize damage, progression and balance parameters. Save progression (level/XP and permanent boosts) rather than permanently storing derived maximum stats. Developer testing mode and automated Monte Carlo battle simulation using the production combat engine; generate encounter balancing reports when global formulas or skills change.

Illustrative, not mandated file layout: data/characters.json, skills.json, combos.json, enemies.json, balance.json, encounters.json; engine/combat.js, progression.js, exploration.js, save.js. Actual repository structure and engine choice still require verification.

## Unresolved

Confirm the actual Pages publishing source, engine/library or vanilla JavaScript choice, source and asset layout, map data representation, state and save schema, test implementation, and release/versioning conventions. Do not invent these technical choices.
