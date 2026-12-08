# Battle audio

**Approved recordings and sound designs, implemented in the standalone battle sandbox and production Chapter 1.** Physical listening and final mix acceptance remain open. The Chapter 1 roadmap still prioritizes the connected playable route.

## Approved sources

The [reference index](../battle-visual/audio-references/index.html) preserves the Cinematic Sound Workshop v5, Battle Events Sound Workshop, Victory Theme Workshop, Results Music Workshop, and original [handoff and SHA-256 manifest](../battle-visual/audio-references/README.md). The battle code uses the v5 synthesis parameters and the non-result Battle Events effects. The original result jingles remain in the historical workshop.

| Event | Approved recording |
|---|---|
| Victory | [Paws of Triumph](../assets/audio/battle/paws_of_triumph.mp3) |
| Shared party level gained | [Rising Paws](../assets/audio/battle/rising_paws.mp3) |
| Defeat | [A Moment to Rest](../assets/audio/battle/a_moment_to_rest.mp3) |

The three MP3 files were copied without re-encoding and verified against the supplied SHA-256 values. [Woodland Champions, The Little Heroes, A Step Forward, Heroes Ascending, Tomorrow We Try Again and The Road Home](../assets/audio/reference/battle/) remain unassigned. Their checksums also match. The workshops and alternates are outside startup and runtime track selection. The [soundtrack specification](audio.md) lists the approved production battle background recordings.

## Ability and event sounds

| Family | Approved treatment |
|---|---|
| Lyra Attack and Sweeping Slash | Physical footsteps, two short sword movements for Attack, wider sweep for Sweeping Slash, and one contact result |
| Power Slash | Progressive ground rush, light steps, rising sword air and weighted physical impact |
| Whirlwind and Blade Storm | Successive physical sweeps. Blade Storm includes the sustained v5 turbulent bed, escalating slashes and final release. Heavy footsteps are reserved for Spruce. |
| Halo Attack, Holy Light and Radiant Burst | Elastic contact for Attack. The two holy abilities retain separate buildup, release and impact intensity. |
| Heal, Greater Heal, Healing Wave and Greater Healing Wave | Healing Waters (Option B), an aperiodic noise texture with focused, enhanced or wider layers. No pitches or choir. |
| Revive, Greater Revive and Miracle | V5 vowel-formant Celestial Choir for revival. Miracle combines it with Healing Waters. |
| Radiant Blade | Rising holy energy, transfer, empowered rush, physical smash and the v5 normalized-noise explosion at contact, then a subtle Waters finish on the restorative beat. |

Live abilities use the animation clock and engine snapshots. All 19 presentations can be auditioned in the animation preview. Later-chapter ability outcomes remain illustrative.

The event palette includes navigation, confirm, unavailable selection, cancel, begin round, Defend, guarded hit, critical, miss, enemy defeat, party KO, Entangle, Sleep, Mute, Paralyze, Attack increase, Defense increase, stat reduction and status removal. Live events use snapshot transitions or explicit hit feedback. The current engine has no miss, Sleep, Mute or Paralyze mechanics. Those sounds can be reviewed individually from the audio preview. A hit into an active Defend stance layers the damped guard cue on contact. Critical adds one attenuated layer per impact group. Duplicate multi-target status and KO cues are grouped per beat. A miss has no successful-impact sound.

## Timing, playback and mixing

The battle timeline emits ordered action, contact, release, restoration and other workshop cue offsets. The audio cursor reads only cues the animation clock has crossed. Playback speed moves the cursor and caps effect tails to the time left in an action, leaving pitches and music playback rate alone. The sandbox cancels obsolete sources with a short release on replay, preview change, encounter reset, modal playback pause and page hide. A suspended Blade Storm bed can resume from its elapsed noise position. Interrupted short sounds do not replay. Menu feedback has a short repeat throttle. The procedural effects use the workshop compressor and the shared manager’s SFX gain. Revival choir buffers are prepared during casting and reused.

The same audio manager handles the three results tracks and existing environmental music. In production, the encounter arrangement temporarily replaces exploration music. A result override takes over after the final action. The independent sandbox retains its environmental background for auditions. The victory loop repeats a 32-beat section at approximately 126 BPM. On the approved MP3, the selected buffer points are **1.90739229–17.14548753 s**. Signal analysis located the bar transition and minimized the stereo sample discontinuity near it. The buffer plays from zero once, then loops from the post-fanfare boundary without re-encoding. Chromium verified the configured loop points and positive-offset resume. The musical join still needs by-ear review on physical hardware. Browsers without Web Audio stream the complete recording once. Failed audio never blocks an encounter.

The result sequencer queues one Rising Paws recording per shared level gained. Each one-shot completes before the next. When the queue finishes, victory resumes at its retained position. The sandbox plays a timed audition. Production starts a level cue on each level celebration, with character panels silent. Voluntary skip advances directly to the summary. [#44](https://github.com/iramler/paw-quest/issues/44) tracks acceptance. A Moment to Rest plays once. Returning from defeat restores environmental music for the current map and then the checkpoint. Purification selects the uncorrupted cave arrangement under the result override. Production releases the override on Continue and lets the active exploration map and purification flags select the next theme.

## Settings and access

**Settings** in production or **Compare → Audio settings** in the sandbox pauses the current battle playback. Use the two volume gauges in 5% steps. Music defaults to 50%, SFX to 70%, both unmuted. Mute keeps the configured level. Restore Defaults resets only the four audio preferences. Battle and production Willowbrook share `paw-quest.settings`. Sandbox speed, theme and battle state retain their own storage behavior. Audio preferences do not write a game save.

Use **Audio preview** for individual cues, the three recordings, victory to level-up and back, defeat to exploration, or a representative sound sequence. Play / replay and Stop control the current audition. **Ability sounds with animations** opens the existing animation preview with all fixtures intact. A browser may require the first tap, click or keypress before a controller can start audio.

Before merge, check out `battle-audio-sandbox` and run `npm run dev`. Open [battle sandbox](http://127.0.0.1:8080/battle-visual/), [audio preview](http://127.0.0.1:8080/battle-visual/?preview=audio), or [ability preview](http://127.0.0.1:8080/battle-visual/?preview=animation). GitHub Pages uses the same paths under `/paw-quest/` once reviewed and published.

## Verification and physical listening

- Run `npm test`, the fixed-seed simulation and `python tools/check-battle-audio.py` with Playwright Chromium. The script exercises responsive settings, simulated controller navigation, recorded and synthesized sources, live victory and defeat, and audio unavailability. `PAW_URL` can point to a local static host under the Pages subpath.
- Compare Power Slash, Blade Storm and Radiant Blade at 1× and 3×. Listen for the storm bed, a single Radiant explosion, the impact timing and any clipping on low-output speakers or headphones.
- Compare ordinary Heal against Revive and Miracle. Listen for the Waters-only waves and the revival choir. Try repeated menu and critical cues in a maximum formation.
- Let Paws of Triumph reach its first loop join. Compare the join on desktop and phone, then try the Rising Paws interruption and verify the resumed position. Try Defeat → exploration and corrupted-cave return.
- Open the log and settings during a long cast. Pause, replay, switch moves and mute each bus independently. Background and reopen the tab on a phone. Verify that only the active encounter or audition is audible.

Automated sound dispatch and browser audio-node tests do not establish subjective mix quality or physical-device acceptance.
