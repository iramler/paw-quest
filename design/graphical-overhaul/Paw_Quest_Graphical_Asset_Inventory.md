# Paw Quest graphical asset inventory

**Production planning proposal · December 16, 2026**

[Asset guide](Paw_Quest_Production_Asset_Guide.md) · [Rendering specification](Paw_Quest_Environmental_Rendering_Specification.md) · [Roadmap](Paw_Quest_Graphical_Implementation_Roadmap.md)

The counts are starter families. Add another variant only when a matched gameplay view shows an obvious repeat, a missing state, or an uncovered placement. Sizes are nominal art envelopes before transparent guard pixels. Values in parentheses are runtime pixels at 48 px/tile. The editable crop is twice those dimensions. Fit partial pieces to their registered group. Reuse begins with an approved baseline asset or existing procedural implementation. Review any replacement as new artwork.

| Priority | Meaning |
| --- | --- |
| P0 | Needed to test a distinct rendering problem in the Willowbrook prototype. |
| P1 | Necessary for a later approved region pass. |
| P2 | Trial only after readability or performance evidence, or expansion art for future chapters. |

## Universal terrain

| Reusable family and purpose | Variants and dimensions | Layers and motion | Dependencies and existing material | Priority |
| --- | --- | --- | --- | --- |
| Base material repeats for navigable surfaces | Grass, dirt and stone paving, one of each at 4×4 tiles (192×192). Woodland floor and ordinary cave stone later, one each at same size. | Seamless opaque ground. Still. | Existing Mode D field/path palettes and paving positions. Reuse procedural color wash with clipped art. Woodland dirt can share the village repeat at adjusted palette first. | P0 for first three, P1 for forest/cave |
| Soft terrain edges and breakup | Edge texture/noise 1×1 tile (48×48). Four accents (grass sprig, pebble, leaf, soil patch), each 0.5–1 tile (24–48 px). | Coverage mask or ground decals. Still. | Existing organic path joins and filtered terrain. Keep accents sparse and stable. Derive joins from masks instead of ordering a full corner atlas. | P0 (mask and two accents), P1 for remainder |
| Walkable stone accents and grounded rock silhouettes | Two small rocks at 0.75–1.25 tiles (36–60 px) plus one 2×1.5 boulder family (96×72). | Ground or depth-sorted base with contact shadow. Still. | Adapt `trail-rock-a/b`, `gray-boulder`, and `sun-boulder`. Distinguish treadable stones from solid blockers using their source placement. | P1 |

## Willowbrook

| Reusable family and purpose | Variants and dimensions | Layers and motion | Dependencies and existing material | Priority |
| --- | --- | --- | --- | --- |
| Square landmark and irregular stone apron | Keep one well at its 2.5×3.1-tile placement (~120×149), one edge treatment and 3 irregular masonry shapes around 1×1 tile (48×48). | Ground apron, world landmark and contact shadow. Still. | Keep the approved well and existing collision, rest-arrival and village paths. Share the universal stone base. | P0 |
| Village shade trees | One split oak first at 3×3.5 tiles (144×168). Add one distinct smaller broadleaf in the 2.2–3×2.6–3.5 range (106–144×125–168). | Base, overhead and shadow with registered origins. Still. | Adapt `oak.webp` or preserve its silhouette in the split study. Adapt summer palette and light direction before another variant. Exact same trunk tiles. | P0 for oak, P1 for second |
| Village shrubs and flowers | Existing two shrub/flower shapes and reed style. One small accent variation at about 1×0.7 tile (48×34). | Ground grouping or short world props. Still. | Reuse `shrub`, `flowers`, `garden-flower` with selected placements and preserve the Halo bush interaction and sign. | P0 reuse, P1 additions if needed |
| Storybook facade study | One existing facade split at its own placement. Lyra house reference 8.5×7.2 tiles (408×346). | Fitted base, threshold, optional overhead and shadow. Still. | Existing `lyra-house` or another visible existing cottage, with approved placement. Reuse others. No new freestanding lanterns. | P0 adapted study. Replacement P1 with approval |

## Woodland environments

| Reusable family and purpose | Variants and dimensions | Layers and motion | Dependencies and existing material | Priority |
| --- | --- | --- | --- | --- |
| Forest silhouettes and canopy edge groups | Woodland broadleaf (3–4×3.5–4.5, 144–192×168–216), young tree (2–2.6×2.8–3.5, 96–125×134–168), optional taller species (~3×5, 144×240). | Trunk/base, crown and shadow. Still first. | Prototype oak registration. Keep existing entrance Ancient Oak and preserve deep woodland route landmarks. Use accent framing and reuse scene edge placement before adding a third species. | P1 two initial, P2 third |
| Woodland undergrowth | 2 fern/shrub views, 1 grass tuft, 1 flower cluster, 1 paired root/branch accent (~0.8–2.5×0.6–1.5, 38–120×29–72). | Ground decals and low world grouping. Still. | Adapt `fern`, `shrub`, `deep-woodland-root`, `fallen-log`. Leave clearance around signs, gatherings, encounters and exit lanes. Retain special fallen tree states and their footprints. | P1 |
| Local route and landmark accents | Existing sign, Ancient Oak, sun-warmed rock, damaged grove, berry bushes and camp/workshop props. Dimensions match existing placement. | World items or existing local effects. Use existing motion. | Keep recognizability, existing state selectors and approach prompts. New variants require a playtest readability reason. | P1 integration/reuse |

## Rivers and streams

| Reusable family and purpose | Variants and dimensions | Layers and motion | Dependencies and existing material | Priority |
| --- | --- | --- | --- | --- |
| Water and shore material | 1 water material repeat 4×4 (192×192), one shallow band palette, 1 modular bank texture strip 2×0.5 (96×24). Start with a procedural gradient if a tile competes with ripples. | Ground fill and contours. Still at reduced motion. | Reuse Chapter 1 brook contour and current clip. Woodland terrain-backed water geometry is a separate adapter into the same material service. | P0 |
| Submerged stones, bank rocks and reeds | Two hand-painted stone groups ~1×0.7 (48×34), one reed cluster ~1×1 (48×48). | Wet-surface bottom detail. Dry reeds and bank rocks use world or ground passes. Still initially. | Adapt `bank-rocks`, `reeds` and existing stepping stone sprites. Keep distinct just-visible submerged rocks and usable stepping stones. | P0 |
| Surface highlights and crossing visuals | Procedural ripple initially, optional 3–4-frame 1×0.5 custom sheet (~48×24 per cell). Existing bridge and stone dimensions. | Clip ripple to water. Draw water beneath the existing deck and position the rail in the depth pass. | Reuse existing clipped strokes, shown canoe and fishing line. Apply `stepping-stone-a/b`, `bridge-deck`, `bridge-rail` solely on already-authored crossings. | P0 ripple, P1 crossing reuse, P2 custom loop |

## Recovery springs

| Reusable family and purpose | Variants and dimensions | Layers and motion | Dependencies and existing material | Priority |
| --- | --- | --- | --- | --- |
| Shared spring material and rim | Available, used and dry state treatments, registered to each current basin. Design reference at 3×2.5 (144×120) then fit the actual anchors. | Ground/basin rim, one water clip, subtle local glints, dry still. | Reuse `hollow-spring`, `hollow-spring-dry`, `paintHollowSpring` and cave pool art logic. Preserve existing difficulty/use/checkpoint binding and distinct dry readability. | P1 |
| Optional landmark motion | One waterfall module at ~2×3 (96×144 per cell), 3–4 loop frames and still variant. | Separate overhead rock, falling water clip and splash. | Location, topology implications, and mobile budget require approval. Current springs can meet the design without it. | P2 |

## Buildings and interiors

| Reusable family and purpose | Variants and dimensions | Layers and motion | Dependencies and existing material | Priority |
| --- | --- | --- | --- | --- |
| Plank, plaster and wall trim | 4×2 plank tile (192×96), 2×1 plaster panel (96×48), 1×1 timber cap/threshold module (48×48). | Opaque material and wall trims. Still. | Reuse current room dimensions, doorway and wall alignment. Use the existing interior trim logic as placement reference. | P0 |
| Door/window fittings and daylight | One window front plus a single threshold/door study, sized to anchors (window ~0.75×0.54, 36×26). Proposed external door opening about one tile wide, sized to installed facade and gameplay point. | Fixture, sill, clipped daylight patch. Still. | Keep existing window positions and threshold, reuse facade design language. Compare purple furniture and plaster contrast. | P0 window, P1 modular door variants |
| Home/cottage furniture | Refit approved counter and table first. Generate at most one replacement study at its existing envelope, 3.92×1.90 (~188×91) for counter or 2.92×1.87 (~140×90) for table. Bed, hearth, sofa, plant, mirror and rugs use existing placements. | Base/floor shadow, rugs on ground. Hearth static warmth. Possible low motion later. | Reuse `cottage-counter` and `cottage-table`. Current existing collision footprints remain the sizing reference. Validate ratios beside approved adults. Furniture outliers go to separate approval. | P0 reuse/calibration, P1 further approved updates |
| Modular facade family | Roof segment, plaster/timber wall panels, door and window trim at 1–4-tile spans (~48–192 px per axis). | Registered base and optional split roof. Still. | Learn from the Willowbrook facade test. Batch authored units after alignment is proved. Reuse approved cottages before generating extra building silhouettes. | P1 |

## Ordinary caves

| Reusable family and purpose | Variants and dimensions | Layers and motion | Dependencies and existing material | Priority |
| --- | --- | --- | --- | --- |
| Rock wall starter kit | 2 straight faces and one each concave, convex, end cap, approximately 2×1.5 tiles (96×72). Use adaptively sized transitions. Only mirror in ways that preserve lighting. | Rock-face pass, static shade and optional overhang. | Reuse cave mask and `caveLedges` for fallback. Sample both narrow corridor and arena edges before expanding modules. | P1 |
| Cave formations | 2 existing boulder variants, one shelf, one restrained moss fleck and one reused ordinary mineral cluster about 1–3 tiles wide (48–144 px). | Ground or world-depth props, upper-left form lighting, little or no glow. | Adapt `gray-boulder`, `cave-stone-shelf`, cave mushrooms and natural palette. Reserve Gaunt's central arena and entrances. | P1 |

## Corrupted environments

| Reusable family and purpose | Variants and dimensions | Layers and motion | Dependencies and existing material | Priority |
| --- | --- | --- | --- | --- |
| Corrupted crystal and local stain | 1 cluster at ~1.5×2 (72×96), one optional light mask/stain at ~2×2 (96×96). | Depth-sorted prop, clipped ground decal and local glow. Static by default and under reduced motion. | Adapt existing `crystals`, corrupted shrine and `paintCaveCorruption` pools. Keep lore colors and existing cue boundaries pending review. | P1 |
| Gaunt chamber centerpiece | Reuse ledge and shrine at existing placement sizes. | Ground and world stage, state-bound localized glow. | Reuse `gaunt-ledge`, `strange-shrine`, confrontation staging. A tailored replacement needs matched boss-proximity shots and approval. | P1 reuse |

## Purified environments

| Reusable family and purpose | Variants and dimensions | Layers and motion | Dependencies and existing material | Priority |
| --- | --- | --- | --- | --- |
| Purified shrine and local crystal emphasis | One approved shrine at its existing envelope plus exact facet mask of the same registered size. | State-bound sprite and local highlight. Static under reduced motion. | Reuse `strange-shrine-purified` and existing clipped facet treatment. Keep ordinary rock palette consistent after purification. | P1 |
| Local healthy growth accent | Adapt one fern/moss and one turquoise/blue-white glint at up to 1×1 (48×48). | Optional ground or subtle local emitted accent. Still unless approved. | Use approved visible story cue locations and keep the same route contrast. | P2 |

## Lighting and environmental effects

| Reusable family and purpose | Variants and dimensions | Layers and motion | Dependencies and existing material | Priority |
| --- | --- | --- | --- | --- |
| Contact and cast shadow shapes | Use renderer ellipse/gradient initially. Optional reusable 1×0.5 and 3×1 field stamps (~48×24 and 144×48). | Static ground for fixed objects, contact-relative for actors. | Adapt existing stamp shadows, no duplicated shadow in transparency. Confirm soft edges at phone scale. | P0 |
| Light patches | One window patch (~2×2.5, 96×120). One dappled pattern (~3×3, 144×144) and one bounded glow template (~2×2, 96×96) later. | Ground or local world clipping. Begin still. | Reuse entrance light and shrine glow logic, match upper-left light and preserve actor contrast. | P0 window, P1 dapple/glow |
| Optional ambient animation | A single test family such as 3–4 frames of leaf rustle or embers, matched to registered base. Keep existing static frame. | Local, clipped, capped. Static under reduced motion. | Run physical device performance and readability gates first. Reuse existing spring/campfire effects where suitable. | P2 |

**First request for art.** Commission a very quiet grass and dirt repeat, one irregular stone paving study, and one registered split oak using the existing tree as the visual reference. Then prepare one shallow bank/reed study and wood/plaster plus window light. Reuse the well, cottages, current furnishings, canoe, water strokes, and all character art for the initial comparisons.
