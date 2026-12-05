# December 5 Chapter 1 playtest refinements

Implementation record for the physical playtest through Rocky Foothills. See [#63–70](https://github.com/iramler/paw-quest/issues?q=is%3Aissue+%22physical+playtest%22), [#47 for release acceptance](https://github.com/iramler/paw-quest/issues/47), and [#41 for outstanding artwork](https://github.com/iramler/paw-quest/issues/41). “Implemented” records changes ready to playtest. “Verified observation” records evidence already reported or reproduced. Device and audio acceptance remain open.

## Routes, story and recovery

- Spring supersedes summer as the environmental season. Green trees use the existing Mode D palette. Autumn Brambles retain their species artwork, names and mechanics. The Lower Woodland pond and Middle Woodland southern loop have no progression rewards. The northern Middle Woodland treasure remains optional. Road rendering extends exits to the canvas edge independently of logical collision, including cave openings.
- Hazel, her cottage and the bush are southwest. Moss and four flowers are southeast. Velma occupies Hazel’s former location. Dagur, Heather and Velma retain their old internal save keys. Buck starts the appropriate conversation on entry into his approach area while the exit is gated. Only his completed authorized farewell clears the gate.
- Whiskerpaw teaches battle training, knockouts and checkpoint recovery. A requested repeat tutorial needs confirmation and can be canceled. The original Halo healing explanation is preserved. The spring reports the actual resource change for each hero and retains its existing difficulty and checkpoint rules.
- Approaching the guarded chest and pressing Confirm starts the existing no-flee encounter until the boar is defeated. The chest’s +2 MP uses the shared enhancement presentation. Reading the notification and finishing the scene commits the one-time reward. A save may be taken before the scene or after its reward has committed.
- Legacy version 1 saves retain XP, inventory-free enhancements, encounter seed, counts and progress. Missing fractional encounter credit defaults to zero. A saved player tile made solid by a relocated resident or prop moves to an adjacent walkable tile. Follower and NPC identifiers are unchanged. The recent battle log is kept for the active session and clears on load or return to title.

## Battle and controls

- On-field party HP bars supplement the party panels. Status icons have a dedicated row under the name. KO lines enter history on impact. Enemy abilities use a distinct announced treatment. Thorn Whip and Charge have separate visual effects. Only 1× was slowed globally (about 39% longer action playback). Higher speeds, audio playback rate and idle timing retain their own clocks.
- XP fills over 1.8 seconds in ordinary motion mode and waits for player input. Reduced motion shows the end fill immediately and still waits. Individual level-up panels include portraits. The final progression screen has the level, XP awarded and Continue.
- Standard gamepad Y opens or closes the exploration menu. Start is an alternate shortcut. Y keeps its Battle Log action in combat. Holding RB/R1 runs and release walks. Controller walking is 215 ms per tile and running 140 ms. Keyboard and touch use their persistent preference. Held movement input must release before it can steer the battle interface.
- Party shows shared XP and each member’s HP/MP. Journal separates current and completed goals and carries the latest battle log. Text scales are 100%, 133% and 155%. Settings preview the semantic HP/MP colors and the scope of the selected battle theme. High Contrast overrides both themes. Physical display and controller testing remain open.
- The Bestiary unlocks ordinary combat stats at 20 individual defeats of that species. Earlier entries show counts, description and observed abilities. No undocumented boss or captive rules are disclosed. Special-case boss discovery and additional encounter information are still design decisions.

## Audio and developer tools

The title uses the approved Willowbrook theme after an eligible browser gesture. Browser autoplay can still require a key, touch or pointer before a gamepad-only session can play audio. Chapter 1’s introduction waits for player input. Dedicated intro, regular-battle and boss music have empty data slots in `src/data/music.js`; exploration music continues with the current track assignment. The short original synthesized encounter and celebration cues are provisional and can be auditioned separately.

Open `/willowbrook/?dev=1` on the review build. **Playtest tools** is available at title and in the exploration menu. Enter a party level up to the current chapter cap, select **Set level** to refill HP/MP at that level, or choose a named area to travel there. From title, this starts a two-hero, post-Willowbrook development state. Use **Preview encounter cue** and **Preview celebration cue** to audition the short cues independently. Practice with a normal save for the opening. Development preferences and saves use `paw-quest.dev.*`; exports are marked as development and refused by normal import. Remove the query parameter to return to ordinary play.

## Reproducible balance evaluation

`node tools/simulate-cave.mjs 150` compares baseline and candidate direct routes. `node tools/simulate-december-playtest.mjs` uses 250 seeds beginning at 42000, the production maps, randomized counters, battle engine, coordinated action policy, spring rules and checkpoint retries. Regular battle counts exclude both scripted fights. The long optional route takes the Lower pond loop and Middle south loop, then visits the northern boar before continuing through the direct cave. Reports are heuristic samples and retries count against the travel totals.

| 150 Normal direct runs | Before | Current |
|---|---:|---:|
| Mean regular battles, through cave | 29.81 | 26.08 |
| Mean woodland regular battles | 19.82 | 16.12 |
| Mean cave regular battles | 9.99 | 9.96 |
| Runs with a defeat | 5 | 5 |
| Cave entry level 2 / 3 / 4 | 0 / 38 / 112 | 3 / 145 / 2 |
| Median XP at cave entry / Gaunt | 639 / 1,395 | 405 / 1,152 |
| Arrival at Gaunt level 4 / 5 / 6 | 0 / 136 / 14 | 4 / 145 / 1 |
| Median post-spring HP / MP, Lyra | 106 / 14 | 106 / 16 |
| Median post-spring HP / MP, Halo | 88 / 35 | 88 / 35 |

| 250 Normal runs per route | Mean total regulars | Mean woodland regulars | Boar approach at level 2 / 3 / 4 | Gaunt arrival at level 4 / 5 / 6 |
|---|---:|---:|---|---|
| Direct | 26.28 | 16.32 | — | 8 / 240 / 2 |
| Lower pond and boar | 31.09 | 21.11 | 206 / 44 / 0 | 0 / 248 / 2 |
| Middle south loop and boar | 35.74 | 25.76 | 0 / 244 / 6 | 0 / 144 / 106 |
| Both loops and boar | 39.66 | 29.66 | 0 / 214 / 36 | 0 / 74 / 176 |

Lower and Middle use full credit for early training. Upper main-trail tiles add ¼ of a threshold step, and side paths add a full step. The randomized threshold ranges, group weights, cave rate and enemy XP are unchanged. The uniform half-credit candidate gave 22.95 battles but raised Normal defeat runs from 5 to 55 and Hard defeat runs from 19 to 125. The selected profile preserves Normal checkpoint-defeat frequency and cuts roughly four direct woodland battles. It shifts typical cave entry down to level 3. Late-cave level gains usually restore the level-5 boss target.

Hard direct trials fell from 31.88 to 28.29 regular battles, with defeat runs moving from 19 to 20. Median Hard arrival resources remain a concern (Lyra 53 HP / 2 MP, Halo 11 HP / 2 MP). Both-loop route samples are deliberately extensive and often reach level 6. A player turning straight toward the boar may still arrive at level 2. The southern loop offers a level-3 approach at the cost of additional encounters. Physical players should report which route they took before any further changes to training or reward rates.

In the physical level 2 boar victory, Lyra finished with 40 HP / 15 MP from 54 / 15. Halo finished with 38 HP / 19 MP from 41 / 28. These are net figures. From the reported starting state, the baseline boar cleared 234/250 trials in 4.13 rounds on average. Adding a Songbird cleared 190/250 in 6.35 rounds, with victory averages of 30.9/24.1 HP and 15/14.0 MP for Lyra/Halo. At full level 3 resources, both cleared 250/250, in 2.60 versus 3.72 rounds. The production guard remains the solo boar. Upper Woodland still includes regular boars.

A test reducing Halo’s effective ATK by 13% and increasing Holy Light’s multiplier by 18% reduced level 5 full-resource Normal Gaunt wins from 219/250 to 190/250 under the same tactical policy. Halo’s production attack, healing, ability power and costs are retained. The level 3 Halo critical Thorn Whip range was 20–25, including the observed 25. No damage or AI change was made. The 60 result configurations in `npm run --silent simulate -- 1000 42 starting-resources` match the pre-change result payloads.

## Verification and runtime evidence

- Node suite: 161 passing tests. Continuous Chromium production route: 41 encounters across travel both ways, field healing, Gaunt, purification, escort, Radiant Blade, and a persisted conclusion. Separate staged tests covered captive defeat, version 1 save loading and checkpoint recovery. Desktop and emulated 568 × 320 / 667 × 375 landscape checks covered text sizing, touch, simulated standard gamepad, log pause, all four speeds, fullscreen, guarded chest, autosave/export/import, and development-state isolation. Physical devices and actual listening still need review.
- [Willowbrook square and Lower Woodland pond](screenshots/december-5/exploration.webp)
- [Party targeting, combat feedback and Extra Large text](screenshots/december-5/battle-and-accessibility.webp)
- [Party progression, Gaunt and chapter completion](screenshots/december-5/progression.webp)

## Physical regression checklist

1. Start from a new game with the 8BitDo Pro 2 only. Confirm visible focus, Y menu, hold/release RB, and neutral input on encounter entry. Verify initial audio after a supported gesture and audition the two original cues.
2. Verify resized portraits and the chapter introduction on desktop and a narrow landscape phone. Compare text sizes, palettes, themes and High Contrast. Check status labels and focus without relying on color.
3. Speak with Willowbrook residents before and after Whiskerpaw’s request. Recruit Halo, accept or skip the tutorial, cancel a reminder and confirm Buck remains in place until his farewell ends.
4. Compare ordinary walking on the trail with a pond/southern-loop detour. Record level and HP/MP at the boar, Upper spring, cave entrance and before Gaunt. Test whether the guarded chest starts combat before awarding the stone.
5. Check Thorn Whip, Charge, Entangle, Wait, party HP visibility, knockouts and the Journal log. Try the four speeds, field healing, spring reports, and a missed optional treasure after reloading.
6. Complete Gaunt’s encounter, purification, Radiant Blade and Angel’s escort. Confirm cave safety, woodland encounters, residency and chapter completion persist.

## Feedback traceability

| Feedback | Status | Result |
|---|---|---|
| PT-021 | Implemented | Willowbrook’s approved theme starts on a qualifying input; title music selection remains open. |
| PT-022 | Implemented | Named HP/MP palette swatches preview the selected colors in Settings. |
| PT-023 | Implemented | Battle-only theme preview and High Contrast override explanation. |
| PT-024 | Implemented | Hold standard controller RB/R1 to run; release to walk. |
| PT-025 | Implemented | Large 133% and Extra Large 155%; physical readability still open. |
| PT-026 | Partial | Introduction track slot wired. Dedicated recording and approval pending. |
| PT-027 | Implemented | Chapter introduction waits for Confirm or Continue. |
| PT-028 | Implemented | Party HP, MP and shared level-relative XP bars with numerical values. |
| PT-029 | Deferred | Upgrades terminology stays in place pending a later inventory decision. |
| PT-030 | Implemented | Journal separates current and completed quests. |
| PT-031 | Deferred | Later chapter grouping. |
| PT-032 | Superseded | Spring replaces summer; green foliage retained. |
| PT-033 | Deferred | Flowering crabapple proposal. |
| PT-034 | Implemented | Paving covers the whole clipped square, including its lower rows. |
| PT-035 | Deferred | Brook animation and fish proposal. |
| PT-036 | Implemented | Inspectable canoe at the southern brook, with a Lyra thought. |
| PT-037 | Implemented | Hazel, her house and Halo’s bush southwest; Moss southeast and Velma in Hazel’s old spot. |
| PT-038 | Implemented | Buck drawn larger; approaching paths or grass prompts his guarded dialogue. |
| PT-039 | Implemented | Dagur and Heather displayed; identities and No loop preserved. |
| PT-040 | Implemented | Velma displayed with compatible internal ID. |
| PT-041 | Deferred | Final NPC sprites remain tracked in #41. |
| PT-042 | Implemented | Whiskerpaw’s fireplace can be inspected. |
| PT-043 | Implemented | Larger dialogue portraits. |
| PT-044 | Implemented | URL-gated Playtest tools with isolated saves, area travel and party level. |
| PT-045 | Implemented | Thimble shifted east. |
| PT-046 | Implemented | Opening, help, and follow-up conversations use quest and prior interaction state. |
| PT-047 | Deferred | Bush indicator retained pending a visibility decision. |
| PT-048 | Unresolved | Removed audio-caption wording and moved the new cue to the notification. Original faint sound requires listening on the reported device. |
| PT-049 | Partial | A reviewable short cue plays at the recruitment notification. Final mix and approval pending. |
| PT-050 | Implemented | Removed out-of-place village and interior lanterns. |
| PT-051 | Implemented | Chapter 1 environmental season is spring. |
| PT-052 | Partial | One stronger short cue and no technical narration. Shared cue remains provisional. |
| PT-053 | Implemented | Whiskerpaw teaches training and monster knockouts. |
| PT-054 | Deferred | Safe optional Buck practice battle; repeat and termination rules pending. |
| PT-055 | Deferred | Voice acting and its tutorial exception remain design notes. |
| PT-056 | Implemented | Whiskerpaw’s wizard anecdote. |
| PT-057 | Implemented | Spring checkpoint and total-party recovery before the save reminder. |
| PT-058 | Implemented | Cancel a repeated tutorial without bypassing the first story tutorial. |
| PT-059 | Implemented | Separate confirmation before a requested reminder. |
| PT-060 | Implemented | Lyra recounts her adventure before Buck replies and steps aside. |
| PT-061 | Implemented | Lower entrance road runs through the boundary. |
| PT-062 | Implemented | Green spring foliage in Lower Woodland. |
| PT-063 | Implemented | Lower exit road runs through the boundary. |
| PT-064 | Implemented | Optional Lower Woodland pond loop. |
| PT-065 | Implemented | Trail Keeper describes local creatures, danger and home recovery. |
| PT-066 | Implemented | Lookout gives the two-healer readiness hint instead of a level requirement. |
| PT-067 | Partial | Original synthesized encounter cue in production, with an audition control; physical mix review pending. |
| PT-068 | Partial | Regular and boss track override slots wired; approved recording needed. |
| PT-069 | Implemented | 1.8-second standard XP fill. |
| PT-070 | Implemented | XP screens wait for explicit input. |
| PT-071 | Implemented | Final XP screen replaces the redundant end screen. |
| PT-072 | Implemented | Knockout history arrives at the associated impact. |
| PT-073 | Implemented | 1× action playback is approximately 39% longer; exact pacing remains provisional. |
| PT-074 | Implemented | Held exploration inputs do not select battle actions until released. |
| PT-075 | Implemented | Stronger focus outlines and menu highlight. |
| PT-076 | Implemented | In-scene party HP bars with bottom status panels retained. |
| PT-077 | Implemented | Standard gamepad Y opens the exploration menu; 8BitDo hardware check outstanding. |
| PT-078 | Implemented | Upper Woodland main trail earns quarter credit. Early training regions retain full credit. |
| PT-079 | Deferred | Visible regular enemies remain a later proposal. |
| PT-080 | Implemented | Continuous path paint at Chapter 1 transitions; cave openings use corresponding floor mask. |
| PT-081 | Implemented | Spring presentation across woodland regions. |
| PT-082 | Implemented | Middle Woodland recognizable through trail. |
| PT-083 | Implemented | Guard and optional chest on a north spur. |
| PT-084 | Implemented | Southern scenic loop without a mandatory reward. |
| PT-085 | Verified observation | Physical L2 win recorded and used as a simulation resource fixture. |
| PT-086 | Evaluated | Songbird tested with the guard. Kept current encounter pending physical evidence and approval. |
| PT-087 | Implemented | Glowing stone animation and permanent +2 MP. |
| PT-088 | Implemented | Trying the closed chest initiates its non-fleeable guard encounter. |
| PT-089 | Implemented | Lyra and Halo portraits on individual level-up screens. |
| PT-090 | Implemented | Chipmunk identifies the spring farther ahead without moving it. |
| PT-091 | Implemented | Latest battle log in Journal for the current session. |
| PT-092 | Deferred | No conversation archive added. |
| PT-093 | Implemented | Upper entrance and exit paths widened at map edges. |
| PT-094 | Implemented | Upper Woodland uses green spring foliage. |
| PT-095 | Implemented | Lower density on the Upper through trail preserves optional training routes. |
| PT-096 | Implemented | Enemy ability announcements and distinct Thorn Whip and Charge cues. |
| PT-097 | Implemented | Party battlefield HP bars. |
| PT-098 | Implemented | Entangle icon sits in a dedicated status row. Wait and restrictions retained. |
| PT-099 | Implemented | Standard controller Y in exploration; contextual Y opens the battle log. |
| PT-100 | Evaluated | Halo candidate worsened Gaunt outcomes in a seeded comparison; unchanged in production. |
| PT-101 | Verified observation | 25 is within the current 20–25 L3 Halo critical range. Formula retained. |
| PT-102 | Implemented | Regular Upper Woodland boar encounters retained. |
| PT-103 | Implemented | Longer measuring-stick banter. |
| PT-104 | Implemented | Blocked spur identified as north; foothill route east. |
| PT-105 | Implemented | Spring gets an evocative, functional description. |
| PT-106 | Implemented | Shows actual HP and MP restored to each hero, including zero. |
| PT-107 | Deferred | Visible water source; existing used/available art and glow preserved. |
| PT-108 | Verified observation | High Contrast overriding navy/parchment is intentional. |
| PT-109 | Verified observation | Successful text sample kept. |
| PT-110 | Deferred | Separate physical and magic attack stats remain outside Chapter 1 scope. |
| PT-111 | Deferred | Automatic equipment replacement remains a future proposal. |
| PT-112 | Deferred | Consumables and an items menu remain a future proposal. |
