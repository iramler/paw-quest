# Dynamic encounter introduction prototype

**Status** Implemented for developer-mode review. Classic immediate encounters remain the default in ordinary Chapter 1 and on each new developer session.

## Try it

1. Check out the review branch and run `npm run dev`.
2. Open `http://127.0.0.1:8080/willowbrook/?dev=1`. Select **Playtest tools** from the title or the exploration menu.
3. Switch **Encounter introductions: Classic** to **Dynamic**.
4. Pick **Open woodland** or **Confined cave entrance** under **Preview terrain**. Select **Preview Green Slime**, **Preview Shadow-Touched Songbird**, or **Preview Shadow-Touched Boar**. Each preview starts a real encounter with the chosen enemy. Select **End preview** from the battle toolbar to return to the tools without resolving the fight. The preview returns to the prior activity and discards any fixture rewards or losses.
5. To test actual encounter rolls, use the normal **Go to** controls or load a development save, then walk in the woods or cave. Try a mixed group, a map edge, fullscreen, and Reduced Motion. Turn the toggle back to Classic to compare.

The settings toggle lasts for the current page session. Preview battles restore the previous developer game state in memory. Regular exploration in developer mode still uses isolated `paw-quest.dev.*` save slots. The prototype does not add fields to player saves.

[Runtime frames for the three introductions and the cave placement](screenshots/encounter-intros/approaches.webp)

## Presentation and integration

| Creature | Playback before the existing battle transition |
|---|---|
| Green and Amber Slime | Three quick hops with squash, ground shadow and distinct landing beats. 740 ms. |
| Shadow-Touched Songbird | Elevated swoop with a moving ground shadow, body tilt and slight wingbeat-like scaling. 680 ms. |
| Shadow-Touched Boar | Short low crouch, accelerating charge, heavy footfall bob and a dust trail. 890 ms. |

The encounter system rolls the group once with its existing seeded counter and random generator. The presenter chooses the first group member with a supported motion and loaded art. The planner ranks short paths using the party's facing and camera bounds, favors the trail edge, and rejects blocked terrain, occupied tiles, door tiles and the bases of substantial props. It validates a straight path to the party rather than running persistent enemy pathfinding. The bird flies above its path while still using this conservative corridor check to avoid clipping into walls and scenery. The sprite participates in scene depth ordering. Assets switch to their battle presentation at the normal transition and the existing encounter cue plays at contact.

The approach locks exploration until contact without allowing additional rolls, surprise attacks or initiative changes. Keyboard and gamepad movement held at entry cannot navigate combat until released. Fullscreen remains available during the approach. A hidden tab freezes the approach timer. Reduced Motion, unsupported enemies, missing decoded art and failed placement use the immediate transition. Guarded chests, Gaunt and other scripted engagements use their existing entry paths.

## Artwork and extension

The prototype reuses the existing small battle art in `assets/trail/`. Those single-view sprites are temporary as overworld art. A production pass needs Clean Illustrated RPG exploration poses with consistent feet, scale and lighting. Useful frames include slime compression and extension, actual songbird wingbeats, and boar anticipation and planted strides.

Five ordinary enemy species remain. Assigning existing poses to shared motions and testing placements for those species is roughly a half day of engineering. Squirrel bounds and beetle scuttles could reuse the planner with new motion profiles. Brambles need a decision about whether to grow from the trail or scuttle toward the party. Dedicated Mode D sprite sheets and iteration are separate artwork work. Physical review should decide whether the delay stays welcome on repeated encounters, whether the current species shapes are readable, and which introductions deserve bespoke motion before enabling the feature for ordinary saves.

## Reproduce verification

- `npm test`
- `npm run --silent simulate -- 1000 42 starting-resources`
- `node tools/simulate-cave.mjs 100`
- With the local server running, `CHROMIUM=/path/to/chromium python tools/check-encounter-intros.py`
- Run `python tools/check-production-battles.py` for the continuous default route. Set `PAW_QUEST_DYNAMIC=1` to enable the prototype on the same seeded route. Set `PAW_QUEST_STAGED=1` separately for the existing staged tests.

The 166-test Node suite passed. All 60 fixed-seed combat result configurations and all seven 100-seed cave route configurations matched main. Both continuous Chromium runs resolved 41 encounters through a saved Chapter 1 completion. Separate Chromium checks covered the preview tools, mixed groups, an unsupported cave group, Reduced Motion, held keyboard and simulated standard controller inputs, fullscreen, and 568 × 320 and 667 × 375 landscape emulation. The staged Gaunt failure and recovery check passed. Physical-device, controller hardware and audible cue timing remain for review.
