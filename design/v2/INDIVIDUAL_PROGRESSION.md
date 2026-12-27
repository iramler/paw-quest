# V2 individual character progression — approved specification

Approved by the project owner, December 2026. This is the canonical V2 progression specification; it supersedes the shared-progression portions of [Combat and progression](../combat-and-progression.md) and the original Chapter 1 encounter XP rules **for V2 only, when enabled**. Classic and existing published builds are not changed. These are approved requirements, not a claim that every phase is implemented.

## Thirteen approved decisions

1. **Independent XP.** Only active battle participants earn XP; no reserves and no division by party size. Each character keeps their own cumulative XP and level. Preserve the curve XP(L) = 100 × L × (L − 1) / 2, with configurable coefficient 100. A positive eligible reward rounds upward once after all scaling and participation; minimum 1 XP if positive, zero if ineligible or zero participation.
2. **KO participation.** Regular victories: Easy 100%, Normal actual conscious-round fraction with a 50% floor, Hard actual fraction without a floor. Revival resumes credit. Bosses and minibosses give 100% participation even to KO characters, but still apply level scaling. Levels should not be forced to synchronize.
3. **Fixed recruitment.** Lyra, Halo and Angel start at level 1, XP 0, independently; do not copy another member's progression. Angel is a temporary Chapter 1 post-purification character, not a permanent Chapter 2 member. Halo and Angel share Flying Wibble class stats, growth and standard abilities; their XP, permanent upgrades and individual identity remain separate. Narrative abilities may differ. Initial levels for Tibbons and Gargle are not yet specified.
4. **Persistent character records.** Retain progression, upgrades, abilities, HP and MP for every playable character, including temporarily absent characters. Rejoining restores the same record; recovery is an explicit gameplay or narrative action, never an automatic consequence of party membership.
5. **Enemy-specific catch-up and ceiling.** Every enemy has base XP and an authored XP target level. Compare each hero's level at the start of battle to each enemy target separately. Sum the scaled contributions, apply participation once, then ceil once. The same scale applies to all difficulties. Do not scale enemy stats to the player.

| Hero level minus enemy target | XP |
| --- | ---: |
| −4 or lower | 200% |
| −3 | 175% |
| −2 | 150% |
| −1 | 125% |
| 0 | 100% |
| +1 | 75% |
| +2 | 50% |
| +3 | 25% |
| +4 or higher | 10% |

6. **Scripted protagonist and party switching.** Maintain independent persistent playable-party rosters, leadership, location/checkpoint and exploration progress. Scripted switching only; Lyra leads whenever present. The future alternate protagonist choice is separate. Chapter 2 convergence must not reset, duplicate, heal, or synchronize character records. Preserve the consequences of each party's adventures. Do not implement Chapter 2 content now.
7. **Individual victory presentation.** Display each active character's earned XP, progress bar and actual level increases; retain existing celebrations, stat comparison and ability cards, only for the characters who earned them. Contextual catch-up and KO participation labels should be understandable, without showing complex formulas.
8. **Balance targets.** For Normal Chapter 1, the [owner-approved XMAS-05 route expectations](XMAS-05-progression.md) supersede the former encounter-count and completion targets. The shortest route usually reaches Gaunt at level 4, not 5. Tibbons' Chapter 2 Part 1 target is around level 6.
9. **V2 saves.** Session 2 requires preserving existing V2 saves and progression, superseding the earlier restart allowance. Keep experimental slots separate. Reject incompatible saves gracefully, retain ordinary manual slots/autosave, JSON import/export and battle continuation in the new schema. Restore the exact XP participation state and never award XP twice after resuming. Classic, production and preview saves and namespaces must not change.
10. **Global level cap.** Configurable global cap 30; no chapter-specific ceiling or XP bank beyond the cap. Raising the cap later should not require a redesign.
11. **Level-up recovery.** Preserve existing rules: Easy full HP/MP; Normal full HP and add ceil(50% of each new max MP) at every level, capped at maximum; Hard add the increase in maximum HP/MP, with at least 1 HP. Existing 1 HP recovery after victory for KO actors without a level increase is unchanged.
12. **Class-level standard abilities.** Automatically unlock existing standard abilities at each actor's own level; narrative unlocks and combos remain separate. No new ability trees or combat-stat changes.
13. **Encounter reward policy.** Victory in regular, boss and miniboss encounters awards XP; defeat and successful escape never do. Every Buck sparring tier, present and future, is XP-free. Explicitly XP-free encounters never receive a minimum reward. Scripted encounters support an explicit eligibility flag and full-participation override.

## Phase 1 implementation and integration contract

- Engine opt-in: `data.balance.individualXp === true`. Configure private V2 only. Chapter 1 playtest support includes independent results, recruitment and participation validation. The owner approved the 2× regular table and authorized default private activation once Phase 2/3 compatibility is verified. [Current gate and evidence](XMAS-05-progression.md#activation-and-acceptance). Do not change the shared default or published builds.
- Current enemy `level` is the provisional target, unless an explicit `xpTargetLevel` override is authored. Existing base XP remains untouched (including Gaunt 600, captive Angel 0). Stumpcrusher guard and Beetle Nest are explicitly classified as miniboss encounters; Gaunt is classified as a boss independently of his story flag. Random appearances of the same enemy remain ordinary. Existing Buck opponent definitions have zero base XP and ineligible policy; the practice entry point explicitly disables rewards for all tiers.
- `startPartyBattle` accepts `encounterKind` (regular, scripted, boss, miniboss), `xpEligible` (boolean) and `xpParticipation` (rounds or full). `beginEncounter` forwards the authored encounter's `kind`, `xpEligible`, `xpParticipation`. Boss/miniboss full participation takes precedence; eligibility false takes precedence over all awards. A story-scripted fight is not automatically a boss. Victory applies per-actor awards and existing resource recovery; each actor's prebattle level is snapshotted in the tracking state and used for scaling.
- Count each **resolved round at its start**, before any actions, for each conscious active actor. Count a failed flee as a round; a successful flee, rejected command, menu action, cinematic or replay is not a round. KO during round two earns round two credit; revival during a round counts from the next round. A six-round battle with two credited rounds therefore gives Hard 2/6, Normal 1/2 and Easy 1; bosses give 1. Regular zero-round synthetic victories use the difficulty floor (Easy 100%, Normal 50%, Hard 0%); normal gameplay victories require a resolved round. The counters live in the cloned authoritative battle state, not playback or UI state. Sum integer hundredths of XP and use an integer ratio for one final ceiling.
- Global-only cap applies when opted in; shared legacy award calculation continues honoring its chapter cap. Later phases must reconcile party meters, developer level-setting, save validation and result UI with the V2 global cap.
- Existing battle continuation envelope already carries the complete battle state but the current validator and legacy saves are not an opt-in migration contract. Before enabling, validate the new policy, starting levels, and round counters on resume, reject incompatible saves/suspensions, and test exactly-once victory. Existing continuation and saves remain unchanged by default.

## Implementation phases and acceptance

- **Phase 1 — XP engine:** rules, encounter policy, preliminary targets, counters, cap and focused tests. Gated; no player-facing redesign or deployment.
- **Phase 2 — identity and persistence:** shared class definitions, fixed recruit levels, registry, party rosters, scripted leader and party switching/convergence primitives, V2-only save schema and continuation validation. No actual Chapter 2 story required.
- **Phase 3 — presentation:** independent results, ability/level-up celebrations, meters and cap consumers. Enable in the isolated V2 development edition only when Phase 2/3 compatibility tests are green and the owner authorizes activation.
- **Phase 4 — calibration:** run representative route and encounter simulations, adjust XP targets/base XP to the Chapter 1 and later convergence goals; owner playtests. Only promote to public builds with explicit release approval.

No graphical overhaul, new chapter content, environmental sandbox or changes to published release pins are part of Phase 1.
