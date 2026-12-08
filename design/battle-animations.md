# Battle animation choreography

**Design approved December 2, 2026.** The production battle interface and animation sandbox implement this pass for review. Exact 1× timing, effect density, Whirlwind legibility and mobile presentation remain subject to physical playtesting in [#42](https://github.com/iramler/paw-quest/issues/42). The [combat specification](combat-and-progression.md) governs levels, MP, outcomes and targets.

## Approved references and assets

The four original standalone HTML files are preserved unchanged in the [reference index](../battle-visual/animation-references/index.html). The index publishes at [GitHub Pages](https://iramler.github.io/paw-quest/battle-visual/animation-references/) when the implementation reaches main.

- [Lyra complete moveset v4](../battle-visual/animation-references/lyra_complete_moveset_v4.html)
- [Halo offensive mockup](../battle-visual/animation-references/halo_offensive_mockup.html)
- [Restorative mockup](../battle-visual/animation-references/restorative_mockup.html)
- [Radiant Blade mockup](../battle-visual/animation-references/radiant_blade_mockup.html)

The supplied [Power Slash ready](../assets/lyra/battle/power_slash_ready.png) and [Power Slash strike](../assets/lyra/battle/power_slash_strike.png) files are unchanged 128 × 128 RGBA images. Both align to the existing y=116 Lyra foot anchor. [Raise](../assets/lyra/battle/raise.png) is the original approved standalone from Lyra’s approved asset package and exactly matches its cell in `battle.png`. Keep the other sheet cells and Halo’s original frame rows. If the optional standalone files fail to load, the old sheet supplies the aligned heavy, slash and raise poses. This fallback preserves timing and is visibly less faithful for Power Slash.

## Moves, progression and implementation

**Battle + preview** means the current playable sandbox already supports the ability through the engine. **Preview** uses isolated illustrative snapshots. These later abilities remain in the canonical progression specification. Wiring those abilities into gameplay requires the corresponding mechanics work.

| Character | Move | Level | Approved choreography | Available |
|---|---|---:|---|---|
| Lyra | Attack | — | Advance immediately, two quick sword swings, one result at the second swing, return | Battle + preview |
| Lyra | Sweeping Slash | 1 | Advance, broad horizontal physical swipe, simultaneous impacts | Battle + preview |
| Lyra | Heal | 3 | Cast, gentle single-target green glow and rising particles | Battle + preview |
| Lyra | Power Slash | 5 | Ground rush with the overhead two-handed pose, downward strike, recoil, return. The strike sprite supplies its trail. | Battle + preview |
| Lyra | Whirlwind | 10 | Advance, sustained upright rotations with horizontal sword and circular trails, group impact, return. Foreshortening and mirroring are provisional. | Preview |
| Lyra | Greater Heal | 14 | Stronger focused glow, more rings and particles | Preview |
| Lyra | Healing Wave | 20 | Expanding green wave, simultaneous healing of eligible party | Preview |
| Lyra | Blade Storm | 25 | Rapid target-relative traversal, alternating physical slashes, brief afterimages and overlapping trails, finishing sweep and recoil | Preview |
| Halo | Attack | — | Floating lunge into contact, recoil and return to original hover | Battle + preview |
| Halo | Heal | 1 | Halo cast frames with shared focused restoration | Battle + preview |
| Halo | Holy Light | 3 | Golden-white charge, concentrated luminous projectile, radiant impact | Battle + preview |
| Halo | Healing Wave | 5 | Expanding green wave, simultaneous healing of eligible party | Battle + preview |
| Halo | Greater Heal | 9 | Enhanced shared focused restoration | Preview |
| Halo | Revive | 12 | Rising gold-white light, KO pose until revival beat | Preview |
| Halo | Radiant Burst | 16 | Stronger charge, expanding holy wave, simultaneous radiant impacts | Preview |
| Halo | Greater Revive | 19 | Stronger rising column, more particles, KO-to-conscious transition | Preview |
| Halo | Greater Healing Wave | 22 | Enhanced shared green wave | Preview |
| Halo | Miracle | 26 | Party-wide green restoration and gold-white revival where needed | Preview |
| Lyra + Halo | Radiant Blade | Story unlock | Halo casts in place and transfers gold energy to Lyra’s raised sword. Lyra rushes with the empowered ready pose, strikes with a radiant impact, returns, then shares residual energy as green restoration. | Battle + preview |

Independent physical sword attacks communicate power through speed, motion, force and physical trails. Power Slash has a grounded approach, no magical charge and no duplicate trail. Radiant Blade deliberately combines physical and magical effects. Revive and Greater Revive target KO allies. Ordinary healing includes conscious allies only. Miracle restores eligible HP, including revival, while recipient MP is unchanged.

## Shared playback and effects

- The current combat resolver runs before playback. Both battle surfaces convert its action, impact and state cues to a clock-driven sequence. The active round, costs, result, and recovery continue to come from the engine.
- The choreographies define preparation, approach, contact, pose changes and return in elapsed milliseconds. Motion starts from the current formation slot, aims for actual target silhouettes and returns to the original slot. Dynamic depth ordering uses the moving ground anchor. Shadows follow the actor. Flight remains a sprite offset.
- Shared effects cover sword trails, dust, recoil, magic charge, projectiles, expanding waves, revival columns and floating values. Major hits can use a brief small canvas offset. Reduced motion suppresses that offset, afterimages and sprite foreshortening, while preserving the essential movement and timing cues.
- MP costs appear at the engine’s action snapshot. Damage, healing, KO and changes to HP appear at the planned contact using the corresponding engine snapshot. Multi-target outcomes advance together. Radiant Blade stages the damage first and the already-resolved party healing on Lyra’s return. The engine’s combined result is authoritative and is never recomputed by playback.
- One clock accumulates elapsed time at the selected ordinary speed. Production locks its menus during playback and pauses on scripted dialogue at the matching action snapshot. The sandbox retains its live comparison controls. Music, idle cycles and dialogue have separate timing.
- Radiant Blade’s Chapter 1 awakening uses the approved return-strike choreography at a fixed slower clock for roughly eight seconds, with two separated gold-white pulses and a purification impact. It is free, independent of battle speed, and must be chosen. Reduced Motion uses a shorter treatment. Bright Effects off removes the screen-wide pulses. The ordinary paid use retains its existing animation.
- Common poses retain the approved idle, Defend, hurt, KO and victory assets. The shared renderer adds generic recoil, a short enemy fade, and readable floating values. The current engine generates no miss/evasion outcomes. See [production integration](production-battle-integration.md) for XP, level-up presentation, and the working Chapter 1 status effects. Evasion, additional victory choreography and final status artwork remain separately tracked.

Ordered animation events now feed the [battle audio cue dispatcher](battle-audio.md), which follows the same pause and speed clock.

## Run the preview

Open [the Sandbox Animation Preview URL](https://iramler.github.io/paw-quest/battle-visual/?preview=animation) after Pages deploys this branch, or use **Compare → Animation preview**. For pre-merge review, check out `battle-animation-sandbox`, run `npm run dev` and open [the same path locally](http://127.0.0.1:8080/battle-visual/?preview=animation).

Choose character and ability, party size, enemy formation and recipient condition. **Halo position** switches her lane for Radiant Blade. **Show enemy defeat** demonstrates the finishing transition. Replay, Pause/Resume, Loop and Moves are available on the field, with speed above the battlefield. Exit returns to the exact original encounter and queue. The fixture owns illustrative results, including later moves, and does not write campaign state. Arrow keys, Tab, Enter/Z, Esc/X and standard gamepad navigation share the sandbox’s existing controls. On a controller, move left/right on a focused dropdown, use A to select and B to go back.

| Capture | View |
|---|---|
| [Power Slash impact](../battle-visual/screenshots/animation/power-slash-impact.webp) | Mixed-size enemy formation |
| [Blade Storm on a landscape phone](../battle-visual/screenshots/animation/blade-storm-mobile.webp) | Five heroes and six enemies, Chromium touch emulation |
| [Radiant Blade outer Halo](../battle-visual/screenshots/animation/radiant-outer.webp) · [inner Halo](../battle-visual/screenshots/animation/radiant-inner.webp) | Transfer to Lyra in two arrangements |
| [Radiant restoration](../battle-visual/screenshots/animation/radiant-restoration.webp) | Actual fixture party positions after return |
| [Miracle before revival](../battle-visual/screenshots/animation/miracle-before-revival.webp) · [after revival](../battle-visual/screenshots/animation/miracle-after-revival.webp) | Five-member mixed KO and injured party |

## Physical playtest

1. At 1×, compare Attack’s first and second swings, the grounded Power Slash approach and the exact damage beat. Test a finishing blow at 3× with the log opened and closed mid-action.
2. Compare Holy Light with Radiant Burst, and Heal with Greater Heal. Use Miracle in a five-member fixture and check when KO turns into the conscious pose.
3. Compare Radiant Blade with Halo in both lanes. Check the energy endpoint, the return to formation, and party healing after Lyra returns.
4. Play Whirlwind and Blade Storm on a landscape phone. Check the paper-like spin, foreground readability, overlap with labels, and ease of Replay, Pause and speed changes on touch and controller.

## Verification on the implementation branch

- `npm test`: 114 tests passed. Tests cover all move selections, contact versus result timing, two-swing single-hit Attack, group outcomes, restoration, revival, split Radiant Blade presentation with unchanged engine results, live speed, pause, fallback poses and preview isolation.
- All 60 scenarios from `npm run --silent simulate -- 1000 42 starting-resources` matched the main-branch output byte for byte. The combat engine, combat data and production UI files were preserved.
- Chromium exercised the existing combat flow and the new preview, including controller simulation, touch emulation at 568 × 320, maximum occupancy, live speed, pause, restored queues, and successful play with the optional Power Slash sprites blocked. The original prototypes loaded and drew successfully under their production-relative paths.
- These checks are automated or browser-emulated. Physical-device timing and artwork acceptance remain open.

### December 4 enemy playback pass

Regular enemy strikes use 980 ms with impact at 440 ms. Reckless Charge uses 1,190/560 ms, Wing Buffet 1,160/530 ms and Tangled Vines 1,030/510 ms (duration and contact, at 1×). Windup and recovery distinguish the acting enemy. A gust or vine arc tracks the recipient and resolves at the impact snapshot. These presentation values are provisional. The existing battle outcomes and hero choreography carry forward.


### Angel in Gaunt’s confrontation

A conscious captive with MP rests in Hurt, including at full HP. The chamber uses the same approved Hurt artwork with the existing hover. The forced-heal action cues Angel’s Cast pose through the healing impact and follow-through. When the animation ends, a conscious captive with zero MP uses the Defeated artwork. Brief ordinary damage reactions still display; actual zero HP overrides every pose.

Zero-MP exhaustion is visual only. It leaves HP, target eligibility, HP bar rules, KO sounds and Gaunt’s failure condition governed by existing combat rules. Gaunt’s purification and release restore standard Wibble animations. Normal playable Angel and Halo do not use the captive pose rules. See the [verification report](chapter-1-touch-and-captive-polish.md).
