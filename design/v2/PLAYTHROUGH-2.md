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
