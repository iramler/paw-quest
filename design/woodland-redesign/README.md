# Chapter 1 woodland and foothills redesign — working archive
December 9, 2026. Design only; no production changes authorized by this archive. Draft 3 is accepted as the current technical working reference for individual zone design, with further refinements permitted; not a final production layout. Drafts 1 and 2 retained for history. Existing Chapter 1 design remains in force except where superseded by the agreed direction below when implemented.

## Agreed direction
- Cozy fantasy RPG adventure with an underlying age-appropriate horror story about corruption and loss of self; compassion, friendship, humor and restoration are central. Establish normality before unease. Reserve corrupted people for meaningful narrative encounters.
- All animals are intelligent inhabitants. Monsters occupy the ecological role of wildlife; they may be peaceful, territorial or aggressive and have varying intelligence. Flying Wibbles are intelligent companions. Corruption may affect both animals and monsters; early exposure may increase aggression, advanced corruption may alter appearance and self-control. Ordinary monster encounters need not involve corruption. Do not reveal the source prematurely.
- Replace the animal-based random enemies (Shadow-Touched Squirrel, Songbird, Boar) with fantastical monsters; new designs and combat adjustments pending. Keep other six regular monster types where suitable. Preserve Gaunt's established motivation, captive Wibble rescue, Radiant Blade purification/unlock, apology and redemption, Angel naming, return to Whiskerpaw and bedtime conclusion.
- Interconnected woodland with branching paths, loops and natural convergence into Deep Woodland, then Rocky Foothills and cave. Hybrid map structure with large exploration maps and compact destinations. Willowbrook exit east. Technical overhead shared tile grid is the geographical source of truth once finalized; illustrated Mode D Clean Illustrated RPG art follows it.
- Whiskerpaw directs Lyra to consult rangers after finding Halo and returning to him. Initial ranger consultation required; other conversations and exploration optional. Rangers explain increased monster aggression, displaced gatherers and Gaunt's history/uncharacteristic behavior. No mandatory return to camp after rescue. Update NPC dialogue after purification and persist updates after chapter completion. NPC knowledge should reflect observations and what Lyra actually tells them. Return directly to Willowbrook allowed.
- Ranger/gatherer encampment replaces hamlet; no monsters. Rangers protect travelers and monitor monsters; gatherers displaced from recently abandoned gathering grounds, where monsters remain. Include a gatherer explaining they had to camp with rangers because of danger. Consider returning gatherers and restored supplies after purification (specific details provisional).
- Beavers' worksite is monster-free. **Beavers are building a bridge**, explaining the blocked future route and establishing them as the builders of the other woodland bridges. Preserve their established bickering/humor; revise old fallen-tree dialogue to match bridge construction when implementing. Do not open future route in Chapter 1.
- Hidden Hollow is a monster-free secluded dead end with recovery spring. Brookside clearing and Rocky Foothills have encounters. Camp and worksite are safe but not additional recovery springs. Cave reduced to main cavern, easily discoverable hidden safe spring grotto and Gaunt chamber. Preserve existing difficulty-dependent spring and checkpoint rules, and save-anywhere behavior.
- Expand outdoor exploration to absorb XP formerly earned in cave; avoid excessive encounter frequency. Outer, central, deep encounter tiers; typical Normal target ~30 regular battles before boss, level 5; minimal route level 4–5, thorough level 6. Preserve optional +2 MP and +2 ATK permanent rewards (placement pending), mandatory +5 HP boon. Reduce encounter activity after purification without implying Gaunt was the source.

## Draft files
- [Draft 1 geometry](woodland_regional_blueprint_draft1.json) and [vector map](woodland_regional_blueprint_draft1.svg).
- [Draft 2 tile-level data](woodland_regional_blueprint_draft2.json) and [vector map](woodland_regional_blueprint_draft2.svg).
- [Draft 3 tile-level data and content markers](woodland_regional_blueprint_draft3.json) and [vector map](woodland_regional_blueprint_draft3.svg). Current working reference.
- JSON and SVG archived as text from conversation files; PNG previews not archived.

| Zone | Dimensions | Encounters |
|---|---|---|
| Woodland Entrance | 48 × 34 | Yes |
| Brookside Woodland | 48 × 42 | Yes |
| Ranger Encampment | 28 × 24 | No |
| Gathering Grounds | 40 × 38 | Yes |
| Hidden Hollow | 22 × 18 | No |
| Beavers' Worksite | 24 × 24 | No |
| Deep Woodland | 50 × 42 | Yes |
| Rocky Foothills | 38 × 42 | Yes |

## Draft 2 review and outstanding work
Provisional blockout: 10,508 gross tiles; 3,824 walkable tiles; reported 19 isolated walkable tiles requiring repair. Reported example shortest waypoint routes (including ranger consultation): direct 240 steps (215 encounter-enabled), scenic 400 (348), broad exploration 584 (511). These are not player behavior predictions or validated XP outcomes. Draft 2 adds loops, clearings, landmarks, watershed and an additional Entrance–Brookside connection instead of a direct Brookside–camp edge because their rectangles do not share an edge.
- Refine natural-looking boundaries, open exploration, riverbanks, watershed across unallocated space, bridge placement, foothill terraces and navigation landmarks.
- Ensure contiguous playable terrain and valid transitions; verify actual route lengths and encounter simulations. Resolve isolated tiles. Define required consultation gating without artificial trail barriers where possible.
- Finalize geography before detailed individual map layouts, NPC placement, dialogue, friendship scenes, treasure placement, enemy artwork, balancing, post-purification state and implementation.
- Preserve approved personalities, humor, combat mechanics, save compatibility and existing narrative decisions unless explicitly superseded. No runtime code or assets should be changed until the implementation plan is approved.

## Draft 3 — accepted working reference
Retains all eight zone footprints and 13 transitions. Reported 4,311 walkable tiles, all reachable; previous isolated tiles resolved. Example shortest waypoint routes including ranger consultation: direct 240 steps (215 encounter-enabled), scenic with spring 398 (346), broad exploration 572 (499). These remain design calculations, not production or playtest validation. Draft 3 places 12 standard berry bushes (3 entrance, 4 Brookside, 3 gathering grounds, 1 Hidden Hollow, 1 deep woodland), two provisional stat upgrades (Halo +2 MP in Brookside with replacement monster guard; Lyra +2 ATK in foothills), eight NPC conversation markers, two friendship scene markers, abandoned supplies and abnormal monster behavior clues, spring and unfinished bridge. Berry rules in [foraging.md](foraging.md); independent deployment in [deployment.md](deployment.md). Exact content positions, NPC roster, object collision footprints, bridge dimensions, riverbanks, natural terrain and elevation, encounter simulation and XP balancing remain open. Proceed to individual zone design, refining the regional map as necessary. No runtime implementation or deployment approved by this archive.
