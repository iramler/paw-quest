# Paw Quest graphical implementation roadmap

**Planning proposal · December 16, 2026**

[Architecture audit](Paw_Quest_Graphical_Architecture_Audit.md) · [Rendering specification](Paw_Quest_Environmental_Rendering_Specification.md) · [Asset guide](Paw_Quest_Production_Asset_Guide.md) · [Prototype plan](Paw_Quest_Willowbrook_Prototype_Plan.md)

## Sequence and release control

Preserve the Christmas build. Treat this sequence as a post-release candidate roadmap subject to creator authorization, with no implied date for an expanded Chapter 1 release. Keep existing Mode D and approved sprites available while each opted-in scene passes visual, gameplay and physical-device checks. Run isolated local/staged builds on an approved implementation ref and test with disposable saves. Any review channel that can start the Pages workflow requires separate authorization under the current release restrictions.

```mermaid
flowchart TD
  A["Phase A: Rendering foundations"] --> C["Phase C: Willowbrook prototype"]
  B["Phase B: Starter asset library"] --> C
  A --- B
  C --> D["Phase D: Woodland"]
  C --> E["Phase E: Water and springs"]
  C --> G["Phase G: Buildings and interiors"]
  D --> F["Phase F: Caves and corruption"]
  E --> F
  D --> H["Phase H: Optional effects"]
  F --> I["Phase I: Chapter validation"]
  G --> I
  H -.-> I
```

Phase B begins with source prep while A defines anchors and invariants. Continue new assets by family after each gate. A small architecture/interior and water sample belongs in C to de-risk scale and interactions early. Full interior production (G) can proceed independently of woodland and caves after C. Phase F uses the Phase D boundary/occlusion patterns and Phase E's stateful spring contract. Phase H is optional. Exclude effects that cannot justify their cost at the Chapter integration gate.

## Phase A · Rendering foundations

- **Objective and dependencies.** Establish matched Mode D captures and performance baselines. Design and implement a shared camera/world transform, visual-only scene selection, stable render ordering, prop bounds, optional overhead reveal and small bounded cache. Start from the audited release pin and verify any later implementation base against it. Use the current painter and staged test path.
- **Artwork.** Use existing art for measurements and one approved temporary split tree/facade test asset from B when available.
- **Complexity and principal risks.** Medium–high. Frame-loop behavior, sorted story effects, scrolling, anchor transitions, and mobile allocations are sensitive. Keep all changes behind a local opt-in and use existing actor draw routines.
- **Completion and review.** Default paint matches Mode D, camera transform round trips at all zooms and after resize, fixed-depth ties stay stable, the trial visual path survives cache/missing-art fallback, and no gameplay snapshot differs. Capture the physical-device baseline and review whether a whole-scene or chunked cache is proportionate. Confirm mobile gates and approved baseline scenes with the creator.
- **Ownership and independent work.** Work handles runtime, fixtures and captures. Local preparation measures art pivots and visible character scale. Production asset generation can proceed as reversible mock deliverables after those dimensions are agreed.

## Phase B · Starter production asset library

- **Objective and dependencies.** Approve P0 assets and a short authoring pipeline that supports multiple scenes without commissioning the full inventory. Use the asset guide at A's confirmed scale and crop rules.
- **Artwork.** Three base terrain trials (grass, dirt, stone), two edge accents, split oak and facade adaptation, a restrained shore/stone/reed study, plank and plaster, one window patch. Keep existing well, cottages and furnishings as baseline art.
- **Complexity and principal risks.** Medium. Main risks are seams, heavy grass detail, inconsistent light, painted scale drift, crop/part alignment and duplicate shadow. Check contact sheets and repeat tests before integration.
- **Completion and review.** Validate runtime dimensions and manifest, 3×3 repeats, bright and dark alpha checks, pivot overlays, adult-proportion sheet, part registration, actual-size scene mock-ups and artifact bytes. Approve art by family before expansion. Store independent revisions for material tuning.
- **Ownership and independent work.** Regular ChatGPT can generate candidate assets and studies. Local tools perform transparent trimming, register split pieces, validate repeat edges, compress and record dimensions. Work integrates the approved pack and validates read paths.

## Phase C · Playable Willowbrook prototype

- **Objective and dependencies.** Bring together the three views in A's rendering path and B's approved pack. Compare mirrored runs of the real gameplay route, including walking through canopy/facade overlap, bank water and home.
- **Artwork.** P0 pack, existing characters, residents and landmark props, current furniture, plus any one reviewed replacement study required for proportion.
- **Complexity and principal risks.** High. Visual clarity and geometry can diverge at water edges, wide props and thin thresholds. Two views share a scene and must not develop separate color, cache or masking logic.
- **Completion and review.** Apply the [prototype plan](Paw_Quest_Willowbrook_Prototype_Plan.md) metrics, recorded device matrix, route/interaction equality, screenshots and overlap clips. Review the fit of the art guide and turn a specific failed visual or performance case into a bounded corrective task. Creator chooses accept, revise or stop before commissioning regional packs.
- **Ownership and independent work.** Work integrates and runs desktop automation. Creator tests physical device and controller in the isolated build. Regular ChatGPT can revise individual art once approved requirements are identified.

## Phase D · Woodland environments

- **Objective and dependencies.** Apply the validated terrain, scatter, static shadows and layered canopy system to Woodland Entrance, then Deep Woodland as the high-value density test. Extend to other woodland maps once both pass. Preserve branching routes and stateful fixtures.
- **Artwork.** Two reusable forest tree ages/silhouettes, quiet forest floor, roots, shrubs, ferns and shading. Reuse the Ancient Oak, signs, damaged grove, berries, fallen tree, and ranger/workshop pieces at their canonical anchors.
- **Complexity and principal risks.** High due to broad trails, deterministic safe margins, depth/elevation and larger canvases. Landmark clarity can suffer at leaf overlap and near route mouths.
- **Completion and review.** Same connected lanes, sign and harvest approaches, tree clearance transitions and encounters under matched input. Culling handles canopies entering the view, hide/reveal works for multiple followers, and memory stays bounded on the largest woodland map. Creator reviews one crossroads and one dense trail before expanding.
- **Ownership and independent work.** Regular ChatGPT and local pipeline create variant kits and downsample artwork, while Work owns masks, route parity and the regional rollout. Prep cave modules in parallel once edge and scale conventions settle.

## Phase E · Water and recovery springs

- **Objective and dependencies.** Generalize the village water test to existing streams, bridge/stone crossings, Hidden Hollow and cave recovery. Use C's shoreline and material clip results. Align woodland crossing layers with D's ground and props.
- **Artwork.** Reuse brook material and reeds. Adapt stepping stones and bridge visual parts. Approve spring rim and visual state variants before optional new motion.
- **Complexity and principal risks.** Medium–high. Dry-bank boundaries, bridge layering and state changes must read at a glance. Never let reflective details or decorative stones imply a new crossing.
- **Completion and review.** Clip effects correctly at shore and below assets, confirm crossings and checkpoint/interaction parity, verify available/used/dry states on all difficulty settings and after re-entry, and inspect reduced motion on phone. Creator approves water appearance at one stream and one spring before widening.
- **Ownership and independent work.** Generate water accents and spring contact sheets outside Work. Integrate state and timing under Work. Device listening/interaction review complements automated regression if audiovisual cues are involved.

## Phase F · Caves and corruption

- **Objective and dependencies.** Improve ordinary rock readability and the two key cave states. Reuse validated contours and overhangs from D, with E's spring layers. Start with one corridor and the Gaunt chamber before the entire cave.
- **Artwork.** Rock face/corner kit, mute slate ground texture, reused boulder/shelf/ledge. Selective corrupted accents. Existing purified shrine and facet highlight. Keep ambient geometry and boss stage familiar.
- **Complexity and principal risks.** High. Cliff bevels could disguise dead ends, local glow could obscure the fight entrance, and unnecessary gradients may become expensive. Keep purifier changes at the named objects and stage effects.
- **Completion and review.** Demonstrate equal legal route across cave subareas, narrow corridor, shrine, recovery and Gaunt arena, including arrival, rescue and retreat phases. Review ordinary, corrupted and purified comparisons with both motion settings and preserve the stateful view.
- **Ownership and independent work.** Local/regular ChatGPT handles rock modules and matched art swatches. Work handles mask projection, state effects and cave regression. Creator approves crystal palettes and lighting intensity.

## Phase G · Architecture and interiors

- **Objective and dependencies.** Apply C's proportions and bring reusable window, door, trim, roof and furniture modules to the remaining approved village and cottage views. Work independently of the woodland expansion.
- **Artwork.** Reuse tested home/facade assets, plus only the needed wall modules and individual approved furniture replacements.
- **Complexity and principal risks.** Medium–high. The wrong facade opening or undersized prop can imply new walkable space even with identical logic. Stage views must keep sightlines and accurate speaking positions.
- **Completion and review.** Approved adult and Lyra scale sheet, matched thresholds, house-entry and authored curtain/room routes, mirror and bed behavior, elder chair/map-table interaction, and no couch or counter collision surprise. Review each furniture outlier separately.
- **Ownership and independent work.** Regular ChatGPT/local tools do modular assets and fit studies. Work integrates exact render placements, collision checks and player-camera snapshots.

## Phase H · Optional environmental animation and lighting

- **Objective and dependencies.** Add one validated small effect family after D establishes canopy composition. Use actual mobile headroom from successful regional work and align with E/F where effects are related.
- **Artwork.** At most one of leaf rustle, restrained dapple movement, or local embers/glow to start, plus a static fallback. Defer waterfalls or elaborate particles to an explicitly approved project.
- **Complexity and principal risks.** Medium individually, high if all active regions are stacked. Timing noise, chromatic contrast, transparent overdraw and visual motion can make interaction cues harder to read.
- **Completion and review.** One-effect A/B review. Matching input and route parity, stopped/still behavior under reduced motion and no flash regression, demonstrated headroom in physical-device traces. Drop an effect if it fails review and integration can continue.
- **Ownership and independent work.** Outside Work, prepare frames and static variants. Work adds time and clipping controls and re-runs frame and visibility regressions.

## Phase I · Chapter-wide integration and regression

- **Objective and dependencies.** Integrate only accepted packs and scenes, test Chapter 1 start through ending, and lock production asset compatibility for Chapter 2. Needs C–G approved as scoped. H remains optional.
- **Artwork.** Accepted pack manifests, remaining palette cohesion corrections, and reference captures. Existing battle backgrounds/UI stay on their current production path pending a separate brief.
- **Complexity and principal risks.** High due to operation count, state variations and physical devices. Watch missing assets, cache growth over a long session, older save compatibility, and scope drift through incidental UI/battle art.
- **Completion and review.** Verify route/elevation/interaction parity across Chapter 1, all difficulty and save cases, motion and assistive settings, desktop/mobile/controller coverage, quiet contrast, measured sustained performance, and rollback restores the baseline paint path with save state intact. Record approved commit, asset manifests and device traces, then ask for a separate release decision. Update Chapter 2's art intake standard only after creator approval.
- **Ownership and independent work.** Work leads regression, integration and evidence. Creator leads visual acceptance and physical-device review. Local prep makes final asset compression changes and approval comparisons.

## Recommended first implementation assignment

After explicit authorization, give Work **Phase A plus the minimum Willowbrook validation fixture**. Record fresh baseline captures and timings. Add scene opt-in, shared transform, stable ground-depth order, one registered split prop with a simple reveal, a reusable terrain-mask pass, bounded static caching and an easy fallback. Prove that one existing Willowbrook route and one asset represent the current camera and unchanged gameplay before doing the three-view art pass. Prepare the limited Phase B kit through regular ChatGPT/local tools while A is reviewed. This sequencing gives a clear stopping point after the foundations, while keeping the playable Phase C scope coherent.

## Decisions required before each commitment

- Before A, approve Concept D as the implementation direction, the isolated testing route, the required device matrix, and the data needed for performance review.
- Before B/C, approve the registered oak and facade silhouettes, adult-relative scale samples and material swatches, whether the refitted counter/table require more art, travel-path readability expectations, and acceptable overhead reveal.
- Before regional expansion, review woodland density and palette, normal/corrupted/purified cave colors and glow, and final measured memory and frame gates. Select which optional animation is worth carrying forward, if any.
- Before release, approve any merge, deployment or production pin change and the recovery plan after testing existing saves. Future protagonist, battle/UI, new terrain geometry and new input behavior require their own briefs.
