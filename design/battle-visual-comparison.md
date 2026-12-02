# Playable battle interface comparison

**Status: Implemented in the sandbox.** Art approval, physical-device acceptance, and production interface integration remain open. Mode D is the leading candidate and the default. The [functional specification](battle-interface.md) remains the Chapter 1 Christmas target. The connected route remains the release priority.

## Open the preview

The [GitHub Pages entry point](https://iramler.github.io/paw-quest/battle-visual/) is available once Pages publishes the reviewed branch on main. For pre-merge review, run the branch locally with Node 22 or newer. The preview needs no dependencies or build step.

```sh
git clone --branch battle-interface-sandbox https://github.com/iramler/paw-quest.git
cd paw-quest
npm run dev
```

Open [the local preview](http://127.0.0.1:8080/battle-visual/). To host a separate Pages preview before merging, publish the feature branch from `/ (root)` in a separate test repository or fork. Relative URLs allow the same directory to run under either repository's base path.

## Playtest

1. Start in **A · Woodland encounter**. Open **Compare** and switch only Battlefield between C and D. Then hold the battlefield constant and switch only Interface. Look for where the silhouettes and health bars read clearly and how Halo’s raised hover lines up with Lyra.
2. Queue Lyra’s Attack, cancel and reselect a target, then use Halo’s Heal on a party panel. At **Confirm round**, select Lyra’s queued row and revise it. Check that Halo’s action remains. Resolve, watch a finishing blow at **1×**, and check that the remaining enemies stay in their slots. Try **3×** during the next round.
3. Start **B · Gaunt’s Cave**. Compare the two cave styles with each UI theme for contrast. Check the relative scale and spacing of Gaunt and Angel, including in target selection. Flee is disabled.
4. Start **C · Maximum battlefield** on a landscape phone. Check the readability of all five HUD panels, six enemy names, duplicate names, target markers, speed controls and centered command menu. Try **Injured Lyra**, **Entangled Lyra**, and **Last party member KO** in a restarted encounter. Custom woodland lets you choose one to five heroes and one to six ordinary enemies.
5. Play a round using only a controller. D-pad or left stick changes focus, A activates, B backs out, and Menu/Options opens Compare. In Compare, left/right changes a focused dropdown. On keyboard use arrows or WASD, Tab, Enter/Z and Escape/X. Touch uses direct taps and the fullscreen button.

Appearance selectors apply immediately and retain the active encounter, queued actions and formation. **Start / restart encounter** resets the round and seed. Sandbox encounters are in memory. Only speed persists, under `paw-quest.battle-visual.speed`. The optional music checkbox uses the approved exploration recordings and existing mixer. It starts off on load.

## Captures from the running sandbox

Desktop Chromium at 1180 × 664. Each themed pair holds the formation and test state constant.

| Encounter | Mode C with Style C | Mode D with Style D |
|---|---|---|
| Woodland | [C](../battle-visual/screenshots/woodland-c.webp) | [D](../battle-visual/screenshots/woodland-d.webp) |
| Gaunt | [C](../battle-visual/screenshots/gaunt-c.webp) | [D](../battle-visual/screenshots/gaunt-d.webp) |
| Maximum occupancy | [C](../battle-visual/screenshots/stress-c.webp) | [D](../battle-visual/screenshots/stress-d.webp) |

[Maximum occupancy on an emulated 568 × 320 landscape phone](../battle-visual/screenshots/stress-d-mobile.webp)

## Artwork inventory

| Use | Source and status |
|---|---|
| Woodland and cave | Four provisional illustrated backdrops in `assets/experimental/battle-visual/`. Mode C has warmer painterly texture. Mode D uses cleaner forms, controlled color and more defined edges. Both use the same scene framing and battlefield slots. Artwork drawn into the image has small local differences. |
| Lyra and Halo | Existing approved sprites, animation frames and portraits, drawn at the same sheet scale. Halo’s height is an adjustable placement choice for playtest. |
| Woodland enemies | Existing runtime Slime, Bramble, Songbird, Squirrel and Boar sprites. |
| Gaunt and Angel | Provisional silhouette sprites. Angel occupies her own captive-side slot. Usable production sheets for the accepted Gaunt concepts and the Angel palette swap remain pending. |
| Cave Beetle and Iron Beetle | Shared provisional crystalline beetle sprite. Iron Beetle uses a larger scale in the custom fixture. |
| Later recruits | Existing raccoon stand-in for Tibbons. Provisional harp mage and antlered guardian stand-ins for Silkena and Spruce. The same stand-ins supply their HUD images. |

## Implementation boundaries and follow-up

- [#40](https://github.com/iramler/paw-quest/issues/40) covers the production shell and full workflow. The sandbox ships stable formations, a scalable HUD, centered contextual commands, direct single and group targeting, a basic scrollable Special list, and explicit round confirmation with revision. Last-confirmed Special persistence, categories, long-list fixtures, and production adoption remain open.
- [#41](https://github.com/iramler/paw-quest/issues/41) covers the art decision. Compare silhouettes, cave contrast and Halo’s height before commissioning Chapter 1 replacements and selecting the production fallback.
- [#42](https://github.com/iramler/paw-quest/issues/42) covers choreography and 1× pacing. The sandbox reuses action and impact snapshots, health changes, floating damage and healing, approved poses and live speed controls. Elaborate movement, all event-specific feedback, sound and the full timing pass remain open.
- [#44](https://github.com/iramler/paw-quest/issues/44) retains the shared XP and individual level-up presentation. The sandbox uses the existing resolver’s progression and shows a basic outcome and log.
- [#46](https://github.com/iramler/paw-quest/issues/46) covers full combo transactions and approved initiative. Custom woodland with two heroes can test the existing post-purification Radiant Blade through an explicit replacement confirmation. The sandbox leaves engine priority and Gaunt logic intact. The five-member fixture uses baseline ratings and one simple Special per later recruit. Late-game mechanics, Spruce’s intrinsic HP multiplier and late-party combinations are outside the fixture.
- [#49](https://github.com/iramler/paw-quest/issues/49) retains inspection and complete status presentation. The provisional book dialog groups completed-round events and pauses the combat clock while open. Entangle, KO, Defend and stat-modifier badges follow the engine snapshots. Live partial-round history, detailed inspection, full effect choreography, and binding review remain open.
- Gaunt’s existing heal, captive defeat and purification logic run unchanged. The engine summary log surfaces Wibbles and purification after the round. Scripted story staging and the connected Chapter 1 return remain part of the production route work.

## Verification

- **Node:** 100 passing tests, including six new preset, revision, impact and position stability, Gaunt, Radiant Blade and status fixture tests.
- **Desktop Chromium:** All presets, both matched style pairs and both mixed pairs. Checked 1-, 2- and 5-member HUDs, 1-, 3- and 6-enemy formations, boss spacing, menu centering, keyboard and simulated standard-gamepad targeting and cancel, live speed, paused log, finishing-impact visibility, stable survivor positions and production save isolation.
- **Touch emulation:** Landscape 568 × 320 at device pixel ratio 2. Checked maximum occupancy, touch targeting and confirmation, plus fullscreen toggle.
- **Physical devices and design acceptance:** Pending. The current combat tempo and style remain playtest decisions.

Re-run the optional Chromium checks with `npm run dev` in one terminal and `python tools/check-battle-visual.py` in another with Python Playwright and Chromium installed. The optional `--capture` flag also requires Pillow.
