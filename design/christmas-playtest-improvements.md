# Paw Quest V2 — Christmas playtest improvements

Recorded December 27, 2026. Source: project owner's daughter's Christmas Chapter 1 playthrough and subsequent design discussion. Normal difficulty. Sessions 1–2: implementation and acceptance status below.

## Scope and release protection
Target implementation/v2-responsive-navigation. Preserve public Christmas and preview editions, private testing deployment, save compatibility, and existing V2 improvements. No merges or deployments without explicit authorization. Follow main's AGENTS.md and docs/development-workflow.md. Establish rollback checkpoints before implementation batches.

## XMAS-01 — Buck targeting (investigation)
Observed Buck repeatedly attacking Halo every round. Inspect actual targeting logic and reproduce across sparring tiers; distinguish intentional strategy, randomness and defects. Do not assume a cause or prescribe a new AI policy before inspection. Verify both eligible party members can be targeted where intended. Medium priority.

**Owner approved:** use fresh isolated randomness for ordinary private V2 Buck rematches. Keep explicit seeds reproducible, targeting AI and probabilities unchanged, and all tiers XP-free. Genuine streaks remain possible.

## XMAS-02 — Combat navigation (approved)
Remove dedicated Cancel Target button; use a consistent, visually secondary Back control across combat submenus. Back returns to the previous menu without committing actions. Display context-specific instructions and highlight valid targets. Make valid targets easy to tap. Automatically select when only one valid target exists. Queue selected actions immediately; clearly display each character's queued command and target, and permit revision before Resolve Round. Resolve Round remains the explicit execution/confirmation step. Editing must not consume MP or turns. Support touch, mouse and keyboard. Verify existing functionality first; preserve existing visual style. Medium priority.

## XMAS-03 — Audio balance (identified)
Willowbrook music is good; forest music is too quiet by comparison. Use Willowbrook as the reference. Inspect source loudness and runtime gain; balance perceived loudness while preserving atmosphere and avoiding clipping. Check other music, fanfares and effects for obvious mismatches; avoid unrelated asset replacement. Medium priority.

## XMAS-04 — Party profiles (identified)
Accessing character profile pictures is awkward. Inspect current V2 navigation first. Proposed approach: directly selectable character portraits from party overview, avoiding unnecessary intermediate steps. Acceptance: a first-time player can locate and view profiles without assistance. Exact layout pending inspection. Medium priority.

## XMAS-05 — Encounter pacing and progression (approved; highest priority)
Normal encounter frequency is substantially excessive. Halve regular random encounter rate relative to existing baseline and double regular enemy base XP. Preserve scripted encounter frequency and boss rewards; Buck sparring awards zero XP. Verify actual encounter algorithm and avoid accidentally changing unrelated systems.

### Individual XP
Reuse the previously approved individual progression specification; inspect its authoritative repository documentation and implementation before coding. Conversation recap reports 25 percentage-point adjustments per level difference, 10% floor and 200% cap, with rounding up once after applicable modifiers and at least 1 XP for eligible characters. Recap reports Easy KO participation 100%, Normal conscious-round fraction with 50% floor, Hard actual conscious-round fraction, boss/miniboss full participation override. These numerical recap details are not independently verified here: reconcile against the original approved specification before implementation; flag conflicts rather than silently adopting a different formula. Active party only, no reserve XP. Do not double rewards already doubled.

### Let Go and voluntary fleeing
Use highest enemy level in the generated group as reference. Let Go eligibility: exact arithmetic mean of active party levels minus highest enemy level >= 2. Include KO active members and exclude reserves. Let Go resolves encounter peacefully, awards fixed 1 XP per active character (not level-scaled).
Voluntary fleeing uses minimum active party level minus highest enemy level:
- Below 3: 0% flee.
- 3: 25% flee.
- 4 or more: 50% flee (cap; supersedes earlier 75% proposal).
Evaluate once per eligible encounter before entering combat. If fleeing occurs, show an enemy sprite running away from current protagonist in overworld, without battle screen, victory fanfare or XP. Keep movement unblocked; use existing infrastructure where feasible. Apply normal post-encounter grace period. If enemies do not flee, initiate normal combat and offer Let Go if eligible. Entire group must qualify; highest-level enemy comparison enforces this. Bosses, minibosses and scripted encounters exempt from both mechanics. Party fleeing awards zero XP. Support all protagonists, not just Lyra. Animation duration around 0.5–1 second is a proposed tuning starting point, not a fixed requirement. Bestiary treatment remains to be confirmed.

## Implementation sequence
A: targeted Buck investigation, combat navigation, audio and profiles.
B: encounter frequency, base XP and verification/completion of individual progression.
C: Let Go and overworld fleeing.
D: regression tests and owner playtest. Separate checkpoints; no deployment without approval.

## Verification
Targeted tests for navigation/back/revision/one-target behavior, no premature resource consumption, encounter rate and XP changes, eligibility boundaries, mixed-level parties, KO/reserve inclusion rules, mixed enemy groups, flee probabilities and cap, scripted exemptions, zero-XP overworld fleeing and fixed Let Go reward. Run core gameplay regression suite for shared-system changes. Verify save compatibility and edition isolation. Owner acceptance remains open for physical-device controls and presentation, perceived music balance and a full Normal Chapter 1 playthrough through Gaunt. Confirm results with actual resource management, not only fully restored simulation parties.

The owner accepted the literal **2× regular XP** table and the existing Normal route evidence. Before Gaunt, expect Level 4 on the shortest route (occasional 3 acceptable), 4 with occasional 5 on moderate exploration, 5 with occasional 6 with both stones, 6 with extensive grinding and 7 with extreme grinding. Rushing can require more exploration or combat. These expectations replace the direct Level 5 target.

[Session 2: approved rewards, route evidence and activation requirements](v2/XMAS-05-progression.md). Default private V2 activation is authorized subject to the existing progression compatibility gates, which have not cleared. No deployment authorized.
