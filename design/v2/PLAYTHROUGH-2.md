# Beginner-first presentation · Chapter 1 and beyond

Design for a child playing their first JRPG. Never require knowledge of genre conventions to understand an action, consequence or next step.

- Routine actions can be brisk. Give meaningful changes a distinct beat: show the action, its target and its effect before moving on. Don't stack competing important messages.
- Allow time to read and connect the result to the decision. Let players advance routine messages early, but require explicit acknowledgment for critical information at every speed.
- Give in-world directions to important optional content a newcomer could easily miss. Make it an invitation, never a progression requirement.
- Presentation pace is a preference, independent of difficulty. A change of speed must never alter mechanics, rewards, action order or story outcomes.

Apply this standard to future chapters and their playtests. Verify input with a fresh tap or confirm press, and check that critical text fits both phone orientations.

## Christmas playtest · Session 2

Private V2 only. Retain the existing isolated progression switch and saves (see [progression](XMAS-05-progression.md) and [Playthrough 1](PLAYTHROUGH-1.md)). Supersede the previous half-rate, double-XP trial for new random encounters: target three encounters per four original intervals, both before and after purification, with 85% of original regular XP before individual adjustments. Keep in-progress travel counters, boss and guard rewards, and zero XP for sparring. Descriptions require a defeat, independent of the existing statistics threshold. End either purified shrine scene with Halo’s concerned suggestion to revisit Gaunt unless his optional reflection is complete.

Deferred: Chapter 1 completion illustration fang, battle history log, noncombat pacing audit, Chapter 2 and unrelated artwork/environment work.

## Normal progression check

Run `node tools/simulate-xmas.mjs 64 session2`. Compare `old` (original) and `double` (previous) on the same routes. The simulator reports stalls separately after 100 unsuccessful attempts at the same formation. All arrival statistics are conditional on reaching the cave. “After” assumes a boss win, not a successful fight or an entire trip home.

| Route | Arrivals | Mean random groups | Pre-boss levels | After assumed victory |
|---|---:|---:|---|---|
| Direct | 58/64 | 9.97 | 3 except one Lyra at 4 | 5 |
| Moderate | 64/64 | 15.06 | mostly 4, some 3 | 5 |
| Thorough | 64/64 | 27.97 | 5 | 6 |
| Extreme | 64/64 | 52.23 | 6 | 7 |

All six direct stalls occurred in Deep Woodland. The routes trend below the requested arrival and completion targets. Do not infer an actual player's failure rate or adjust other parameters from this run.

## Private V2 battle presentation contract · Session 2B

Keep this policy for every chapter. A first-time player needs to connect the
command, who acted, whom it affected, and what changed. Do not rely on a
flashing number, the combat log, vibration or an optional preview. Do not
change the resolver to make an animation easier to schedule.

- The private V2 entry point sets `readable` on production battles and passes
  it through the session. Other editions keep their existing presentation.
  This is independent of the progression playtest flag and difficulty.
- Resolve a round exactly once. Send the existing action, impact, state and
  dialogue snapshots through `src/ui/battle-animation.js`. A blocked action may
  carry a reason; never reroll it or infer the result by reapplying a skill.
  `src/ui/battle-presentation.js` turns adjacent snapshots into ordered
  messages. Add new status or consequence rules there, not to the renderer.
  Each result uses its own impact snapshot, not the resolved round. The
  animation clock holds just before the next launch, including its sounds.
- **Always require a fresh confirmation:** a hero falls or comes back, a
  disabling effect lands, an action is blocked or interrupted, escape fails,
  a story page or phase changes, or a results page needs review. Set
  `critical:true` for a new required notice. Scripted pages remain manual.
  Each page owns its input. Ignore held confirm, avoid clicking through
  hidden buttons, and never forward the same event to a new command.
- **Routine:** hits, misses, ordinary healing, enemy defeats, defenses,
  expired effects and recoveries can time out. Use Next or the same confirm
  key to finish sooner. Off disables optional ability previews only.
  Continue advances mandatory notices. Enemy retreat before combat stays
  a field effect with a text explanation; it is not a defeated species.
- For a captive KO, show the fallen captive and Gaunt's reaction, then his
  existing frantic portrait, then the phase notification. The visible
  notification cues the track before the forced response. For failed healing,
  retain the original line and music cue, then show the phase notice instead
  of a duplicate ability preview. An already-frantic boss can still react to
  loss without another phase announcement or music restart. The existing
  response cue remains a fallback. No combat or story flag is set by playback.
- Keep suspension at command boundaries. Do not serialize the clock, portrait
  decode state or partial notices. Resuming an existing frantic fight restores
  the track without replaying the scene. A background tab or open modal does
  not consume a notice's reading time.

### Initial timing (milliseconds)

| Battle speed | Motion multiplier | Routine minimum | Per character over 26 |
|---|---:|---:|---:|
| Slow (default) | 0.72 | 1750 | 42 |
| Normal | 1.5 | 1150 | 30 |
| Fast | 3 | 620 | 17 |

Tune the presentation module, never the battle formulas. The existing numeric
preference key stores 1, 1.5 and 3. Legacy 2 remains selected as Fast, retaining
2× motion and the Fast text budget. Existing reduced-motion and scripted combo
overrides still apply. The separate ability-preview preference is unchanged.
No timer can retire a critical notice. On-device playtesting with a beginner,
not an automated deadline test, determines whether these values feel right.
