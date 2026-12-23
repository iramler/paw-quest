# Game and characters

## Approved / established

- Paw Quest 1 is a family-oriented JRPG, drawing inspiration from Dragon Quest and Final Fantasy rather than cloning either.
- Lyra is the central character. Halo is a companion. Tibbons is a treasure hunter introduced in Chapter 2. Silkena and Tibbons acquire a combo during Chapter 3. Spruce joins after being defeated as a corrupted forest guardian in Chapter 4.
- Halo, Angel and all other Wibbles are genderless and nonverbal. Use names or gender-neutral pronouns in dialogue, narration and descriptive text. Halo and Angel are healer-class Flying Wibbles. Their halos identify their class. Angel stays playable throughout Chapter 1. Departure and residence near the well are deferred to the Chapter 2 return.
- Silkena is introduced in Chapter 3, initially its sole playable character, daughter of at least one former adventuring companion of Whiskerpaw. Her innocent preteen Aang–Katara-inspired chemistry with Tibbons motivates Silken Ambush. Whether both parents were companions remains open.
- Leah is a dog, slightly older than Lyra, and a cameo in Chapter 3 foreshadowing her hero role in Paw Quest 2.
- Gaunt is a corrupted mortal vampire bat, not a guardian; Spruce is the forest guardian. See [mythology](mythology.md) for spoiler-bearing backstory.
- Gargle is the current name of the antagonist formerly called Bargle.
- The true nature of the corruption (the Dark Lord in Paw Quest 2) is not revealed in Paw Quest 1; the immediate objective is stopping it.

## Alice — established relationship, open role

Alice is Flora's younger sister. The user intends eventual quest incorporation. Her chapter, gameplay function, personality and exact story role remain open; no playable-character slot is established. See [artwork](artwork-and-interface.md).

## Character progression

All party members share a level and XP total. Chapter 2 introduces a separate Tibbons-only playable prologue with leveling before the perspective switches to Lyra. Chapter 3 likewise opens with Silkena as the sole playable character. Preferred Chapter 3 working concept: rescued Flying Wibbles temporarily join Silkena's playable party until escorted to a destination, potentially the meeting point with Lyra. Temporary members do not establish new permanent hero slots. Their stats, abilities, XP and departure behavior remain open. How separate progression states reconcile at recruitment remains open for both prologues; do not change the shared-party rule or discard earned progress by assumption. Gargle as a temporary non-playable escort companion is proposed, not a sixth permanent playable hero. Keep character-specific stats, unlocks and upgrades. See [Combat and progression](combat-and-progression.md#progression--approved-working-coefficients) and the [shared XP presentation](battle-interface.md#victory-level-up-and-return).

- Each character has three types of permanent stat boosts: HP, MP, and that character's primary stat; minor, regular and major tiers. Automatically applied on acquisition, cumulative, no inventory. See [Chapter 1 rewards](chapter-1.md#rewards-and-progression).
- Multiple copies of these items can be obtained, analogous to seeds in Dragon Quest.
- Lyra's travel abilities are specials, not a separate conventional spell system.
- Halo's Heal animation should match Lyra's Heal animation; verify the actual special roster before finalizing animation mappings.

## Approved character ratings

| Character | HP | MP | ATK | DEF | SPD | Role |
|---|---:|---:|---:|---:|---:|---|
|Lyra|7|7|8|7|8|Versatile offensive leader; approved working revision 2026-11-28|
|Halo|6|10|5|5|9|Fast healer and revival|
|Tibbons|5|6|10|4|10|Single-target damage and offensive buffs|
|Silkena|5|9|8|4|8|AoE and debuffs|
|Spruce|10|4|8|10|4|Tank and defensive support|

Spruce receives 1.5× maximum HP. Five playable characters; automatic growth and unlocks, no skill trees or manual allocation. Permanent stat-boost items remain approved; Primary-stat assignments approved 2026-11-28: Lyra ATK, Halo SPD, Tibbons ATK, Silkena ATK, Spruce DEF. Reward distribution may favor character-specific needs (e.g., additional MP items for Halo). Boost amounts approved below. See [combat and progression](combat-and-progression.md) for formulas and all 37 combat specials.

## Planning targets (flexible, not quotas)

Main story 8–12 hours; completionist 12–15 hours; opening vertical slice 30–60 minutes; 5–7 settlements, 7–9 dungeons, 8–10 major bosses, 30–40 enemy varieties, 8–12 optional quests. Chapter recruitment chronology takes precedence over earlier generic pacing suggestions.

## Permanent upgrade magnitudes — approved working defaults (2026-11-28)

| Stat | Minor | Regular | Major |
|---|---:|---:|---:|
| HP | +5 | +10 | +20 |
| MP | +2 | +4 | +8 |
| ATK | +2 | +4 | +8 |
| DEF | +4 | +8 | +16 |
| SPD | +2 | +4 | +8 |

Fixed additive cumulative bonuses stored separately from level-derived stats, applied after intrinsic growth modifiers (including Spruce's 1.5× HP). Acquisition increases current HP/MP by the corresponding maximum increase, capped at maximum. Persist through defeat, level-ups and chapter transitions. Automatically applied, no inventory. Primary stats: Lyra/Tibbons/Silkena ATK, Halo SPD, Spruce DEF. Values subject to playtesting.

### Historical level-up recovery — Normal MP rule Superseded

Use the [current recovery rules](combat-and-progression.md#current-chapter-1-playtest-recovery--2026-11-30). Normal restores full HP and adds 50% of the new maximum MP rounded upward per level, capped at the new maximum. The following records the earlier working rule.
Approved: Easy fully restores HP/MP; Normal fully restores HP and adds only the increase in maximum MP; Hard adds only the increases in maximum HP/MP. Apply total growth across multiple levels, capped at new maxima. KO heroes leveling up revive under the same rules (Hard minimum 1 HP); KO heroes not leveling up revive at 1 HP after victory. Permanent upgrades unchanged; explicit story recovery remains independent. Supersedes universal full restoration. Manual Gaunt baseline: L6 +5 HP defeat round 14 (122 boss HP); L7 +5 HP victory round 14; L6 no upgrade victory round 16 and level 7. All four Angel heals used each time; Angel unharmed. No boss balance changes. Simulation and browser verification pending.

## Wibbles

**Approved.** Wibbles are a genderless, nonverbal species. Flying Wibbles include Halo and Angel. A halo identifies healer-class Flying Wibbles, and Angel’s halo is the source of its name. Keep existing artwork, identities and ability sets during the terminology migration. Ordinary enemy slimes are separate.

**Proposed exploration.** Chapter 3 can explore elemental Flying Wibbles among Silkena’s temporary companions. Fire, Frost, Storm, Earth and Wind are illustrative directions. Body shape, class silhouettes, adornments, abilities, roster size and links to shrines or purification remain open. No production redesign is approved. See [#80](https://github.com/iramler/paw-quest/issues/80).

## Design principle — Respect the player's time (2026-12-08)

Approved for the family edition and any future commercial release: allow short play sessions and safe stopping/resumption without sacrificing strategic depth. Preserve accessible but meaningful combat, cozy presentation with genuine stakes, character cooperation and progression without unnecessary busywork. Save anywhere during exploration and single-use battle suspension are core design goals; see [saving and interruption recovery](exploration-and-saving.md#battle-suspension-and-interruption-recovery--2026-12-08).
