# Exploration, saving and difficulty

## Approved

- Avoid a conventional extensive equipment/item economy. Town activities should not be limited to equipment shops; an inn is part of the discussion.
- Minor stat-boost consumables are repeatable acquisitions (see character progression).
- Lyra has travel specials.
- Recovery points have difficulty-dependent behavior:
  - Easy: 100% recovery.
  - Normal: 50% recovery; reset after leaving the entire zone, not merely the current screen.
  - Hard: no ordinary recovery points, except in rare situations.
- Difficulty should affect fleeing (see combat).
- Saving is associated with an interactable object in Lyra's house rather than requiring a separate special building. Exact interaction and other save locations are not verified.
- Harder difficulties are expected to require more grinding; no explicit grinding quota is established.

## Chapter 1 map and exploration details

- A bush is part of a quest; after the NPC starts the quest, add a subtle visual indicator to the bush.
- A brook provides future exits: canoe access and crossing to the other side once beavers build a bridge.
- Beavers can clear more trees if expansion is needed (flexibility, not a fixed map specification).
- Provide a recovery point just before Gaunt.

## Saving and defeat — approved v1.0 working defaults

Manual saving anywhere in exploration, including dungeons, but not during battle or cutscenes. Three manual slots plus separate autosave; autosave after boss, quest, recruitment, new map or recovery events. Saving independent of recovery checkpoints; retain the home interactable without assuming it is the only save location. Proposed menu baseline: Party, Specials, Quests, Save, Load, Settings, Title. Bestiary is an approved additional exploration menu entry; discovery and defeat counts persist in saves. See [monster rules](monsters-and-bestiary.md).

Ordinary victory does not restore HP/MP except KO allies revive at 1 HP; level-up fully restores HP/MP and revives. Inns/camps provide free full recovery. Defeat returns to most recent recovery checkpoint with full HP/MP, retaining earned XP, levels, quests and defeated bosses; unsuccessful encounter resets, no additional penalty. These are playtest-adjustable defaults. Difficulty-specific recovery rules above override earlier universal full-recovery proposal; Gaunt's explicit recovery opportunity remains. Other boss recovery opportunities must respect difficulty exceptions.

## Unresolved

Exact maps, movement/input rules, quest triggers, item placement, save import/export and versioning, Normal recovery rounding and HP/MP scope, hard-mode exceptions, and initial checkpoint behavior remain to be specified.
