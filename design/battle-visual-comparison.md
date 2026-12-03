# Playable battle interface comparison

[Public sandbox](https://iramler.github.io/paw-quest/battle-visual/) · [Functional specification](battle-interface.md)

PR #51 is the public baseline. The second refinement implements the decisions from the initial physical visual playtest. Mode D is the approved production environmental direction for exploration and battle. The included artwork remains provisional. Compare retains Mode C as a reference. Navy and gold is the default interface, with optional parchment.

## Preview and physical playtest

Check out `battle-interface-refinement-2`, run `npm run dev` with Node 22 or newer, and open [the branch preview](http://127.0.0.1:8080/battle-visual/). The refinement will appear on the public link after review, merge and Pages deployment.

1. On a landscape phone, start **C · Maximum battlefield** at the normal browser size and in fullscreen. Check feet and shadows against the clearing. Open Special and Confirm round, and check that every enemy label and HP bar stays readable. Toggle **Show ground and footprints** under Compare to inspect anchors.
2. In **A · Woodland**, check Lyra and Halo together, including their gap and Halo’s shoulder-height hover. Confirm targeting still feels clear if an enemy falls. In **B · Gaunt’s Cave**, check Gaunt’s silhouette and Angel’s distinct slot. Their sprites are provisional.
3. Under Compare, select **Entire conscious party** and **Start with zero MP**. Restart Gaunt’s Cave. Queue Wait for both heroes, revise one action, and resolve. Verify that Wait takes Defend’s slot, that the log and speed controls work during playback, and that Defend returns after the vines expire. Try a five-hero round with one KO and a mixture of Wait, Attack and Heal. If Resolve rejects a queue, record the message and the queued actions.
4. Choose parchment, close Compare, and reload. Check that the theme persists and the battlefield defaults to D. Try switching back to navy and gold with a round queued. Repeat on keyboard, controller and touch. The controller uses D-pad/left stick, A to choose, B to go back and Menu/Options for Compare.

The sandbox persists speed and theme under `paw-quest.battle-visual.*`. Theme changes leave the encounter and environment in place. Production settings integration should add a theme field to the existing settings record and fall back to navy and gold when older records lack one. Production layout and save handling remain as shipped.

## Animation preview

**Compare → Animation preview** opens the [choreography preview](battle-animations.md) with isolated fixtures, speed, replay, pause, looping and links to the original prototypes.

**Compare → Audio settings** opens shared preferences and the [battle audio preview](battle-audio.md).

## Formation architecture

The layout projects woodland and cave standing bounds from background coordinates through the same cover fit and panning as CSS. It reserves the centered menu’s width, then fits two staggered lanes on each side to the sprite silhouettes, label wrapping, health bars and available standing depth. Large boss artwork receives a broader lane. Depth sorting uses the feet or shadow anchors, and flight offsets apply only to the sprite. The approved hero sheets keep their proportions and share one scale. The two-hero formation closes the distance between Lyra and Halo.

The engine’s roster supplies stable IDs. Positions include fallen enemies and KO heroes, so the other positions hold through playback. A new roster or viewport resize recalculates geometry. The optional debug overlay visualizes the ground zone, anchors and idle artwork bounds. The Gaunt fixture remains the existing scripted boss plus captive; the renderer supports a boss with additional visual slots without changing that encounter’s rules.

## Findings and implementation status

| Finding | State |
|---|---|
| BI-001 · Guaranteed Entangled action | A real shared-engine Wait consumes a turn, has no target and adds no defense, evasion, healing or MP. Tangled Vines still expires on its ordinary one-opportunity rule. KO heroes are skipped. Additional future incapacitating statuses require their own engine implementation. |
| BI-002 · Maximum occupancy and grounding | New projected ground zones, size-aware positions, flight elevation, and five panels across the safe width. Exact geometry, Halo height and physical-device readability await another playtest. |
| BI-003 · Resolve Round | Confirmed on the PR #51 baseline: with zero MP and no usable Special, Continue Entangled queued Attack without a target. The engine threw `Invalid target` while the interface was at Confirm round. The original intermittent physical report did not include enough detail to establish that this was the same failure. Wait removes the reproduced path. The sandbox also reports resolver errors, preserves the queue, logs diagnostic context in the browser console and ignores stale or repeated activation. |

[#40](https://github.com/iramler/paw-quest/issues/40) owns command and formation work. [#41](https://github.com/iramler/paw-quest/issues/41) tracks final artwork and fallback. [#42](https://github.com/iramler/paw-quest/issues/42) still owns the 1× choreography and pacing pass. [#49](https://github.com/iramler/paw-quest/issues/49) still owns full log and status presentation. Production adoption, advanced Specials, transactional combos and the complete shared XP and level-up presentation remain Chapter 1 targets. The connected playable Chapter 1 route remains the highest priority.

The four environment backdrops and the Gaunt, Angel, shared beetle, Tibbons, Silkena and Spruce stand-ins remain provisional. No replacement art was commissioned here. The five-member party is a sandbox fixture with baseline stats and one simple Special per later recruit.

## Captures from the running sandbox

| View | PR #51 baseline | Refinement |
|---|---|---|
| Maximum battlefield, 1180 × 664 | [Before](../battle-visual/screenshots/stress-d.webp) | [After](../battle-visual/screenshots/refinement-2/stress-d.webp) |
| Maximum battlefield, touch-emulated 568 × 320 | [Before](../battle-visual/screenshots/stress-d-mobile.webp) | [After](../battle-visual/screenshots/refinement-2/stress-d-mobile.webp) |
| Woodland, navy and gold | | [Mode D](../battle-visual/screenshots/refinement-2/woodland-d.webp) · [Mode C with parchment](../battle-visual/screenshots/refinement-2/woodland-c.webp) |
| Woodland, parchment on Mode D | | [Capture](../battle-visual/screenshots/refinement-2/woodland-parchment.webp) |
| Gaunt’s Cave | | [Mode D](../battle-visual/screenshots/refinement-2/gaunt-d.webp) · [Mode C reference](../battle-visual/screenshots/refinement-2/gaunt-c.webp) |
| Mixed-size enemies | | [Capture](../battle-visual/screenshots/refinement-2/mixed-d.webp) |
| Maximum battlefield, Mode C reference | | [Capture](../battle-visual/screenshots/refinement-2/stress-c.webp) |
| Maximum battlefield with ground overlay | | [Capture](../battle-visual/screenshots/refinement-2/stress-d-ground.webp) |

## Verification

- 106 Node tests passed. Fixed-seed simulation output matched the PR #51 baseline byte for byte across all 60 scenarios.
- Chromium tested the two themes and independent backgrounds, pause and speed, queued revisions, a simulated standard controller, keyboard, mouse and touch. Viewports included 1920 × 720, 1180 × 664, 1024 × 768, 844 × 390, 568 × 320 and 480 × 300. The 568 × 320 touch context also exercised fullscreen.

Run `npm test` for engine and model coverage. With `npm run dev` running, use `python tools/check-battle-visual.py` and Playwright Chromium for browser checks. The optional `--capture` flag uses Pillow. Set `CHROMIUM` to reuse an existing executable. Browser results exercise emulated touch and standard-gamepad mappings. Physical usability of the refinement is pending.
