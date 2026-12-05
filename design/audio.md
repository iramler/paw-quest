# Audio design

## Approved musical aesthetic

Paw Quest uses hybrid woodland fantasy music with memorable melodies inspired by classic JRPGs. Flute, oboe, harp, celesta and strings give the music a woodland and orchestral character. Music supports the emotion of each scene and the narrative identity of the game.

## Approved musical structure

Each village has a unique theme. Exploration themes are shared across locations of the same environment type, including forests and caves. Corrupted music derives from the corresponding original composition and retains its recognizable melody. The intensity follows the severity of the corruption. Cleansing restores the original music. Gaunt’s room is the only location in Chapter 1 that uses musical corruption.

| Chapter 1 location | Approved track | Recording |
| --- | --- | --- |
| Willowbrook and its cottages | A Place Called Home | [MP3](../assets/audio/willowbrook_a_place_called_home.mp3) |
| Woodland Trail and Rocky Foothills | Beneath the Canopy | [MP3](../assets/audio/forest_beneath_the_canopy.mp3) |
| Ordinary cave exploration and cleansed Gaunt’s room | Secrets of the Deep | [MP3](../assets/audio/cave_secrets_of_the_deep.mp3) |
| Gaunt’s room before purification | Secrets of the Deep — Medium Corruption | [MP3](../assets/audio/cave_secrets_of_the_deep_medium.mp3) |

## Reserved recordings

These recordings are stored in [the reference directory](../assets/audio/reference/) and are excluded from the gameplay manifest.

| Track | Provisional use |
| --- | --- |
| Beyond the Brook | Candidate for a future canoe or river adventure |
| Secrets of the Deep — Light Corruption | Reference for less severe corruption |
| Secrets of the Deep — High Corruption | Reference for more severe corruption |

## Playback implementation

The location selector in `src/data/music.js` resolves a track by map or environment. Willowbrook’s cottages share one track and the trail maps share another. The [connected cave route](gaunt-cave-route.md) uses one cave theme across its ordinary maps and regular battles. Gaunt’s chamber uses the medium-corruption mix, and backtracking restores the ordinary mix. A map can declare `musicRegion: 'cave'` or `musicRegion: 'gaunt_room'`. The latter selects the original arrangement once the existing `radiantUnlocked` state is true. The battle UI reads that flag from the completed playback state when it becomes visible. Finishing a purified boss encounter carries the flag into exploration state and saves, so leaving and reentering the room retains the uncorrupted arrangement.

The audio manager streams the original MP3s, keeps at most two music voices, and crossfades over 1.5 seconds. The cave variants share a timing group and seek to the outgoing arrangement’s elapsed position when metadata is available. Browser seeking and MP3 padding may affect alignment or the loop join. The recordings are unmodified. Any gap identified by listening can be addressed by discussing loop points or a separately approved loop-ready derivative.

Music continues through ordinary dialogue, menus and encounters. Temporary overrides return to the current exploration assignment, using the saved playback position when available. Hidden pages pause music and stop sound effects. The music and sound-effect channels have separate volume and mute controls, with defaults of 50% and 70%, both unmuted. Browser autoplay policy can require a keyboard, pointer or touch gesture if a controller action alone does not unlock audio.

## Pending audio development

Dedicated regular battle music, boss battle music, title-screen music, character motifs, exploration sound effects and Halo’s expressive wibble sounds await approval. The [battle audio specification](battle-audio.md) records the approved result recordings, battle events, cue architecture and shared settings. The existing scripted recruitment and enhancement cues use the shared effects channel.

## Consolidation audit

The four approved gameplay MP3s and the three reserved MP3s matched the mounted source recordings by SHA-256. This confirms file integrity. Device behavior and audible transitions still require listening. Willowbrook and Woodland are connected in the playable route. The cave route connects ordinary and corrupted exploration playback. Restoration following the live boss purification remains future integration work.

The audio workshop identified Heroic Adventure, Nimble Courage and Against the Shadows as battle music candidates. The candidate recordings were outside the mounted project assets, and approval evidence for a final recording was unavailable. Keep them Proposed. Dedicated battle and boss music remain open. The approved battle audio package superseded the earlier results jingles and resolved battle sound selection. Existing synthesized scene cues remain implementation-specific.

## December 5 audio playback

The title uses Willowbrook’s approved theme after a qualifying input. Dedicated introduction and battle track assignments remain empty pending approval. The original synthesized transition and short celebration cues are provisional; reviewers can audition them in Playtest tools. Approved victory, level-up and defeat audio keep their production assignments. See [audio controls and auditions](december-5-playtest.md#audio-and-developer-tools).
