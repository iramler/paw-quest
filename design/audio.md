# Audio design

## Approved musical aesthetic

Paw Quest uses hybrid woodland fantasy music with memorable melodies inspired by classic JRPGs. Flute, oboe, harp, celesta and strings give the music a woodland and orchestral character. The soundtrack supports the emotion of each scene. Major encounters can use genuinely dark and frightening music, as Gaunt’s fight demonstrates.

## Approved musical structure

**Small Paws, Great Adventures** is the overarching Paw Quest main theme across chapters. **Heroic Adventure** is the signature regular battle composition. Its forest and cave arrangements weave in material from the matching exploration themes. **Wings of Dread** is Gaunt’s encounter-specific theme. An alternate arrangement increases tempo and intensity when the scripted fight becomes frantic.

Each village has a unique exploration theme. Locations of the same environment type share exploration themes. Corrupted music derives from the corresponding original composition and retains its recognizable melody. The intensity follows the severity of the corruption. Cleansing restores the original music. The Willowbrook edition uses corruption music in Gaunt’s room. The redesigned Chapter 1 also introduces regional woodland arrangements before purification.

| Chapter 1 context | Approved track | Recording |
| --- | --- | --- |
| Title and associated pre-game menus | Small Paws, Great Adventures | [`title_small_paws_great_adventures.mp3`](../assets/audio/title_small_paws_great_adventures.mp3) |
| Willowbrook and its cottages | A Place Called Home | [`willowbrook_a_place_called_home.mp3`](../assets/audio/willowbrook_a_place_called_home.mp3) |
| Woodland Trail and Rocky Foothills | Beneath the Canopy | [`forest_beneath_the_canopy.mp3`](../assets/audio/forest_beneath_the_canopy.mp3) |
| Redesigned Deep Woodland before purification | Beneath the Canopy — Light Corruption | [Light MP3](../assets/audio/forest_beneath_the_canopy_corruption_light.mp3) |
| Redesigned Rocky Foothills before purification | Beneath the Canopy — Medium Corruption | [Medium MP3](../assets/audio/forest_beneath_the_canopy_corruption_medium.mp3) |
| Other redesigned woodland regions and woodland after purification | Beneath the Canopy | [Original MP3](../assets/audio/forest_beneath_the_canopy.mp3) |
| Ordinary cave exploration and purified Gaunt’s room | Secrets of the Deep | [`cave_secrets_of_the_deep.mp3`](../assets/audio/cave_secrets_of_the_deep.mp3) |
| Gaunt’s room before purification | Secrets of the Deep — Medium Corruption | [`cave_secrets_of_the_deep_medium.mp3`](../assets/audio/cave_secrets_of_the_deep_medium.mp3) |
| Woodland regular battles and the guarded clearing | Heroic Adventure — Beneath the Canopy | [`battle_forest_arranged.mp3`](../assets/audio/battle/battle_forest_arranged.mp3) |
| Cave regular battles | Heroic Adventure — Secrets of the Deep | [`battle_cave_arranged.mp3`](../assets/audio/battle/battle_cave_arranged.mp3) |
| Gaunt’s main phase | Wings of Dread, 148 BPM | [`gaunt_wings_of_dread_main.mp3`](../assets/audio/battle/gaunt_wings_of_dread_main.mp3) |
| Gaunt’s frantic phase | Wings of Dread — Frantic, 184 BPM | [`gaunt_wings_of_dread_frantic.mp3`](../assets/audio/battle/gaunt_wings_of_dread_frantic.mp3) |

The [battle audio specification](battle-audio.md) records the approved result recordings, battle events, cue architecture and shared settings.

## Playback implementation

- The production title theme loops and continues through settings, save selection and new-game confirmation. The game crossfades to the current map theme on New Game or Continue and restores the title theme on return. When a browser blocks the initial playback request, the audio manager retries on an eligible input. Some browsers require a tap, click or keypress after controller-only navigation.
- The location and encounter manifests in `src/data/music.js` choose music by area and allow named encounter overrides. Regular and guarded fights use the area recording. Chapter 1 has no production practice fights. The forest arrangement is the provisional fallback for an encounter without an area assignment. This pass applies the new tracks to the production game. The standalone sandboxes retain their existing audition or comparison assignments.
- Each fight starts its music from the beginning. The encounter cue still plays and the battle theme loops. The manager retains the exploration playback position at the outgoing crossfade and restores it where appropriate after victory, defeat or escape. Victory, level-up and defeat keep their existing arrangements and sequencing. A checkpoint change uses the destination theme.
- Gaunt starts with the main arrangement. The switch follows the presented frantic dialogue. If captive defeat triggers the terminal enraged Wing Buffet before then, the same switch follows that action. Repeated render updates leave the active track in place. Both recordings have 32 bars. The incoming position follows the outgoing position multiplied by 148/184 at the seek, with a provisional 350 ms crossfade. It remains at its own playback speed and falls back to the start if the browser cannot seek. The frantic arrangement continues through the scripted awakening. Results music takes over at the results screen. After purification, results yield to ordinary Secrets of the Deep during the rescue dialogue and subsequent exploration. A rematch starts the main arrangement from zero.
- The manager keeps at most two music voices and ordinarily crossfades over 1.5 seconds. The redesigned Canopy arrangements align by elapsed time and use a decoded Web Audio loop where supported. The original edition retains its native media path. The ordinary and corrupted cave themes remain aligned by elapsed time. A failed encounter recording falls back to the active environmental music or the prior boss arrangement. Hidden pages pause music and stop sound effects.
- Persistent music and sound-effect settings use independent volume and mute. Their defaults remain 50% and 70%, both unmuted. Provisional playback gain multipliers for the new woodland and cave battles are 0.50 each. Gaunt’s main and frantic tracks use 0.38 and 0.44. The new battle masters measured approximately 11–18 LU louder than the applicable exploration recordings, depending on the pair. Playback gains leave the MP3 bytes and the other track gains intact. Final mix is subject to listening.

## PT5-001 regular battle recordings

Physical Playthrough 5 listening found unwanted overlap in both blended masters around 0:28–0:36 and 0:57–1:04. The game now uses the creator-uploaded unblended arrangements. The original [Woodland blend](../assets/audio/battle/battle_forest_blended.mp3) and [Cave blend](../assets/audio/battle/battle_cave_blended.mp3) remain archived.

| Arrangement | Loop start | Loop end | Repeated duration | Stereo waveform correlation |
| --- | ---: | ---: | ---: | ---: |
| Woodland | 14.431625 s | 72.613458 s | 58.181833 s | 1.000000 |
| Cave | 14.431625 s | 72.613458 s | 58.181833 s | 0.999985 |

FFmpeg decoded each MP3 to 1,745,454 stereo frames at 24 kHz (72.727250 s). The bar starts and repeating waveform establish 132 BPM and a 16-bar phrase cycle. The loop repeats two complete cycles (128 beats) and joins matching positions within the bar. The cut uses decoded frames 346,359 and 1,742,723, exclusive at the end. Correlation compares the stereo waveform in 100 ms windows centered on the two points. The splice changes the natural sample step by less than 0.00002 full scale in either recording. Each fight plays 99.84% of the master on the first pass and omits only the final 114 ms at the loop. Both recordings are used byte for byte. The same Web Audio path and existing media fallback handle the loop.

Chromium’s OfflineAudioContext rendered the production Web Audio loop at 48 kHz. Each recording used one buffer source through three successive joins at 72.613458, 130.795292, and 188.977125 seconds. Both channels carried a signal on each side of every join. Each join’s sample step stayed within the range of the neighboring waveform.

Live Chromium checks used a Chapter 1 Woodland encounter and a classic Willowbrook cave encounter, where ordinary cave battles are available. Each battle started one copy of its assigned arrangement at the existing gain and disposed it on exit. Exploration resumed at a retained cursor after the Woodland victory and cave escape. A live Chapter 1 Gaunt battle started the main recording and switched once to the frantic recording. All 354 automated tests passed locally and on GitHub Actions.

Physical listening to the replacement arrangements in their entirety is pending. Both Gaunt tracks already passed physical listening and retain their existing recordings and phase transition.

## Reserved recordings and pending audio

The approved Beneath the Canopy — High Corruption recording is registered for future use and has no Chapter 1 assignment. The [woodland corruption manifest](../assets/audio/woodland-corruption-manifest.json) records the supplied masters.

Beyond the Brook remains in the [reference directory](../assets/audio/reference/). The two additional Secrets of the Deep arrangements are assigned to the redesigned cave. The Light master previously had the suffix `_corrupted`. Both masters match the approved recordings byte for byte. Unused title and combat alternatives from the workshop, including Beyond the Familiar, Nimble Courage and Against the Shadows, are reserved for potential future use. They have no assigned chapters or encounters. The approved soundtrack bundle contains the selected five recordings.

Dedicated Chapter 1 introduction music, character motifs, additional exploration effects and expressive wibble sounds remain separate decisions. The first-departure Chapter 1 card continues the environmental track. The existing scripted recruitment, enhancement and encounter cues use the shared effects channel.

## Verification and listening

The title and both Gaunt tracks match the approved ZIP. The two active regular arrangements match the creator’s replacement uploads. [The audio regression tests](../tests/audio-manager.test.js) record their SHA-256 checksums and test title continuity, encounter routing, boss phase timing, retry, returns and asset failure fallback.

Listen to the title and ordinary battle loop joins, the encounter cue against each arrangement, the main-to-frantic change at different musical positions, and the results-to-exploration mix. Repeat on desktop and a physical phone or tablet with backgrounding and resumption. Browser stream startup, seek precision and native MP3 loop joins can vary by device. Any proposed loop-point or recording change requires listening and review.

## Redesigned cave exploration

| Area | Before purification | After purification |
|---|---|---|
| Entrance Cavern, Inner Cavern and Final Approach | [Light](../assets/audio/cave_secrets_of_the_deep_light.mp3) | Original |
| Shrine Alcove | [High](../assets/audio/cave_secrets_of_the_deep_high.mp3) | Light |
| Recovery Spring | Original | Original |
| Gaunt’s Chamber | Medium | Original |

A synchronized Secrets of the Deep group crossfades the four decoded recordings on movement and picks the appropriate zone on reload. The spring retains its Original arrangement. The Gaunt battle and results overrides keep their [established order](battle-audio.md).
